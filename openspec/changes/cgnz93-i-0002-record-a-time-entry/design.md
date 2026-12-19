## Components

- Backend (`backend/`, package `com.example.app.timeentry`): `TimeEntryController` (`POST /api/time-entries`) takes a `@Valid` request record and calls `TimeEntryService`, which checks the locked week, saves through `TimeEntryRepository` (Spring Data JPA) and answers a `TimeEntryView` record, never the entity.
- Input validation: the request record declares Jakarta Bean Validation constraints (`date` `@NotNull @PastOrPresent`; `hours` `@NotNull`, greater than 0 and at most 24 with `@DecimalMin(exclusive)` and `@DecimalMax`; `note` `@Size(max = 500)`). The controller validates with `@Valid` before `TimeEntryService` runs, and a violation answers a 400 problem details response. A request filter refuses a body over 16 KB with a 413 problem details response before it is read.
- Idempotency: the endpoint requires an `Idempotency-Key` header (a UUID). The key is stored with the entry in a column with a unique index on (owner, key). A repeated key returns the stored `TimeEntryView` and creates no second entry; a concurrent duplicate that hits the unique index is answered the same way. The entity change is committed with the regenerated `db/schema.sql`.
- Atomicity: `TimeEntryService.create` runs in one transaction that takes a pessimistic write lock on the `locked_week` row for the entry's week, checks that the week is not locked, then inserts the entry and an outbox row together. If any step fails the whole transaction rolls back, so no entry exists without its outbox row and no entry is saved into a week locked meanwhile.
- Data store limits: the SQL Server connection pool (HikariCP) sets `connectionTimeout` to 5 s, and every statement has a 5 s time limit through `jakarta.persistence.query.timeout` and the JDBC `queryTimeout`. Both are at most 10 s.
- Authorisation: every endpoint requires `hasAnyRole('Admin','Reader')`; the owner is the token subject, never a request field.
- Notification outbox: the outbox row (entry id, status `PENDING`, `attempts`, `next_attempt_at`) is written in the entry's transaction. No call to the outside system is made inside a database transaction. A sender in the backend polls for `PENDING` rows whose `next_attempt_at` has passed, claims one with a conditional status update so that two instances never send the same row, and calls `NotificationClient` after that claim commits.
- `NotificationClient` (`integration/`): Spring `RestClient`, address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`. Its connect timeout is 2 s and its read timeout 5 s, and its timeout, retry rule and error mapping are set only here. It calls `POST /v1/notifications`. A notification repeated after a lost answer is harmless, so a connect failure, a timeout or a 5xx answer counts as a failed attempt and may be retried; a 4xx answer is not retried.
- Retry bound: each failed attempt adds 1 to the row's `attempts`. A row is tried at most 3 times in total. After a failed attempt `next_attempt_at` is set to now plus 30 s doubled for each earlier attempt, plus a random 0 to 10 s. At the third failure the row is marked `FAILED` and the failure is logged once with the entry id and the error. The entry stays saved whatever the outcome.
- Frontend (`frontend/`): a MUI form page with fields labelled Date, Hours, Note and a Save button, in React Hook Form with a Zod schema (hours > 0 and <= 24, date not in the future, note at most 500 characters), wrapped in `RequireSignIn`, calling the API through `apiFetch()` and TanStack Query. The page makes one `Idempotency-Key` for each form submission and reuses it when the user retries the same submission.

## Data

- Entity `TimeEntry`: owner, entry date, hours (decimal), note, created at, and a client-generated entry id (UUID, sent by the client in the create request). The entry id is unique per owner (unique key on owner and entry id). Several entries per date are allowed (no unique key on owner and date). A create request that repeats an entry id for the same owner changes nothing and returns the entry already stored, so the request can be repeated safely with the same key.
- Entity `LockedWeek`: week start, locked by, locked at; read here to refuse saves dated in a locked week (created by the review capability's lock procedure).
- Note tidying is a business rule held in `TimeEntryService`, not in the database and not in the controller: it trims both ends and collapses runs of spaces before the entry is saved. Every write path goes through the service, so every write path stores the same note, and a plain JUnit test covers the rule without a running server. No trigger in `db/objects.sql` tidies the note.
- Structure changes are versioned in the repository: `db/schema.sql` is regenerated with `regenerate-schema` and committed with the entity change (the entry id column and its unique key included). A release step in the pipeline applies `db/schema.sql` and `db/objects.sql` to the data store before the new code serves; nobody applies them by hand and the serving code does not migrate (`ddl-auto` stays `validate`).

## Interfaces

- Provided: `POST /api/time-entries`. It accepts an `Idempotency-Key` header, stores the key with the result, and returns the stored result when the key is repeated, so a repeated request creates no second entry. Every rejection is an RFC 9457 problem details body naming the rule (hours range, future date, locked week). Each problem-details body has a `requestId` member equal to the request id in the log lines of that request. No stack trace or internal name appears in it.
- Consumed: notification.v1 `POST /v1/notifications`. The timeout, retry rule and error mapping for this call are set once, in `NotificationClient`. Every call carries the request id in an `X-Request-Id` header.
- Request identifier: the first filter in the chain assigns every request an id (it keeps a valid `X-Request-Id` sent by the caller, otherwise it generates one), puts it in the logging context (MDC), sends it on `NotificationClient` calls, includes it in problem details, and returns it in the `X-Request-Id` response header.
- Observability: Actuator health; Micrometer `Counter` `time_entries_saved` increments per save (visible at `/actuator/prometheus`); one structured SLF4J log line per save, carrying the request id from the MDC.
- Performance: the Notification call has a short timeout so a save answers within one second.

## Rules this capability touches

- ACC-001/ACC-002: all endpoints need sign-in; roles are checked on the server.
- ACC-003, SEC-112: every insert, update and delete on the time entry table writes one row to an append-only `time_entry_audit` table with the user, the action (INSERT, UPDATE or DELETE), the changed values (old and new) and the time. The row is written by a database trigger on the time entry table, so no code path in the application can skip it. Hand-over of the user: at the start of each transaction the service sets SQL Server `SESSION_CONTEXT` key `audit_user` to the token subject; the trigger reads it and rolls back the write with an error when it is not set. The application's database account has INSERT and SELECT only on `time_entry_audit` (no UPDATE, DELETE or TRUNCATE, and no right to alter or disable the trigger), so it cannot alter or delete the trail; the schema is changed by a separate release-step account. The service also writes one structured log line per change (user subject, action, entry id, no personal data) to standard output, the log stream of the hosting platform. The table and trigger live in `db/objects.sql` and are versioned with the code.
- API-103: one problem-details error shape. API-106/ARC-105/AVL-002: timeout and error mapping set once in `NotificationClient`. `NotificationClient` makes no retry: POST /v1/notifications is not safe to repeat without an idempotency key, so a failure or timeout is mapped to one error and logged once, and the time entry save is not rolled back. The call is made after the save transaction commits, never inside it. The timeout is 5 s for connect and read, within the 10 s maximum.
- AVL-004/OBS: health and Prometheus metrics via Actuator. DATA-102: schema and objects versioned in the repository.

## Target design

### Components

- Backend (`backend/`, package `com.example.app.timeentry`): `TimeEntryController` (`POST /api/time-entries`) calls `TimeEntryService`, which validates hours (more than 0, at most 24) and date (not in the future), refuses a date in a locked week, saves through `TimeEntryRepository` and answers a `TimeEntryView` record.
- Every endpoint requires `hasAnyRole('Admin','Reader')`; the owner is the token subject.
- `NotificationClient` (Spring `RestClient`, address `VORTEX_INTERFACE_URL_NOTIFICATION_V1`, short timeout) calls the Notification service after each save; a failure is logged and the entry stays saved.
- Observability: Actuator health, a Micrometer `Counter` of saved entries at `/actuator/prometheus`, one Logback log line per save.
- Frontend (`frontend/`): a MUI form with fields Date, Hours, Note and a Save button, React Hook Form with a Zod schema checking the same rules before sending, inside `RequireSignIn`, calling the API through `apiFetch()` and TanStack Query.

### Data

- `TimeEntry`: owner, date, hours, note, created time, in SQL Server 2022; no unique key on owner and date, so several entries per date are stored.
- `LockedWeek` (week start, locked by, locked at) is read to refuse saves in a locked week.
- A database trigger in `db/objects.sql` trims the note and collapses runs of spaces on every write; `db/schema.sql` is regenerated with the entities.

### Interfaces

- Provided: `POST /api/time-entries`; rejections are RFC 9457 problem details naming the rule (hours, date, locked week).
- Consumed: `notification.v1` (Notification), `POST /v1/notifications`, once per saved entry.
- Sign-in: Microsoft Entra ID, roles Admin and Reader from the `roles` claim; 401 without a token, 403 without either role.

### Stack choices

- Spring Boot 4.2.0, Spring Security 7.2.0 resource server, Spring Data JPA 4.2.0 with Hibernate ORM 7.4.15.Final, Jakarta Bean Validation, SQL Server 2022 with the Microsoft JDBC driver 13.6.2.jre11.
- Spring RestClient 7.1.0 for the Notification client; WireMock 3.13.2 for its tests.
- Spring Boot Actuator 4.2.0, Micrometer 1.18.0 with the Prometheus registry, Logback 1.6.6.
- React 19.3.1, MUI 9.6.0, React Hook Form 7.93.0, Zod 4.6.7, TanStack Query 5.108.7.
