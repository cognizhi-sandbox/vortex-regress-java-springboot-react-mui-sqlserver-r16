## Components

- Backend (`backend/`, package `com.example.app.timeentry`): `TimeEntryController` (`POST /api/time-entries`) calls `TimeEntryService`, which validates, checks the locked week, saves through `TimeEntryRepository` (Spring Data JPA) and answers a `TimeEntryView` record, never the entity.
- Authorisation: every endpoint requires `hasAnyRole('Admin','Reader')`; the owner is the token subject, never a request field.
- `NotificationClient` (`integration/`): Spring `RestClient`, address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`, with a timeout. It calls `POST /v1/notifications` after the save commits. A failure is caught and logged; the entry stays saved.
- Frontend (`frontend/`): a MUI form page with fields labelled Date, Hours, Note and a Save button, in React Hook Form with a Zod schema (hours > 0 and <= 24, date not in the future), wrapped in `RequireSignIn`, calling the API through `apiFetch()` and TanStack Query.

## Data

- Entity `TimeEntry`: owner, entry date, hours (decimal), note, created at. Several entries per date are allowed (no unique key on owner and date).
- Entity `LockedWeek`: week start, locked by, locked at; read here to refuse saves dated in a locked week (created by the review capability's lock procedure).
- Note tidying is done by the database: an `INSTEAD OF`/`AFTER INSERT, UPDATE` trigger in `db/objects.sql` trims both ends and collapses runs of spaces, so every write path stores the same note.
- `db/schema.sql` regenerated with `regenerate-schema` and committed.

## Interfaces

- Provided: `POST /api/time-entries`; rejections are RFC 9457 problem details naming the rule (hours range, future date, locked week).
- Consumed: notification.v1 `POST /v1/notifications`.
- Observability: Actuator health; Micrometer `Counter` `time_entries_saved` increments per save (visible at `/actuator/prometheus`); one SLF4J log line per save.
- Performance: the Notification call has a short timeout so a save answers within one second.

## Rules this capability touches

- ACC-001/ACC-002: all endpoints need sign-in; roles are checked on the server.
- ACC-003: a save writes an audit record (who, what, when), in the entry's owner and created time plus the log line.
- API-103: one problem-details error shape. API-106/ARC-105/AVL-002: timeout and error mapping set once in `NotificationClient`.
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
