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
