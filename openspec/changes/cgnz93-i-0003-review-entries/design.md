## Components

- Backend `entry` package: `EntryController` with `GET /api/entries?scope=mine|all&page&size&sort` (default sort date descending; `scope=all` requires `hasRole('Admin')`, otherwise 403), `GET /api/entries/daily-totals` (own totals), `GET /api/holidays?year=` (backend proxy to holidays.v3), `POST /api/weeks/{weekStart}/lock` (`hasRole('Admin')`).
- `DailyTotalRepository` reads a read-only entity mapped to the view `daily_totals`.
- `WeekLockService` calls the stored procedure `lock_week` through a JPA `@NamedStoredProcedureQuery`.
- `HolidaysClient` in `integration/`, Spring `RestClient`, address from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`, with a timeout under 10 s. On any failure it logs a warning and returns an empty list.
- Setting `app.holidays.default-country` supplies the country code for every user.
- Frontend: `ReviewPage` wrapped in `RequireSignIn`; MUI X Data Grid (sortable, newest first), MUI X Charts bar chart with holiday marks, an Everyone's entries switch shown only when the token carries the Admin role, a lock-week action for Admins. All calls go through `apiFetch()` with Zod schemas and TanStack Query.

## Data

- `locked_week` (week_start date primary key, locked_by, locked_at) as a JPA entity; `db/schema.sql` regenerated.
- View `daily_totals` (user, entry_date, total_hours) in `db/objects.sql`, names qualified with `{schema}`.
- Stored procedure `lock_week(@week_start, @locked_by)` in `db/objects.sql`; it inserts the row and is idempotent for an already locked week.
- Edits to entries in a locked week are refused by the entry write path (owned by record-time-entry) checking `locked_week`.

## Interfaces

- holidays.v3: `GET /api/v3/PublicHolidays/{year}/{countryCode}`, consumed only.
- Roles come from the `roles` claim: Admin, Reader.
- Errors use RFC 9457 problem details; the list endpoint takes a page size with a maximum.

## Rules this capability touches

- ACC-002: role checks on the server with `@PreAuthorize`.
- ACC-003, SEC-112: locking a week writes an audit record (locked_by, locked_at, week, action) to an append-only `lock_audit` table, one new row for every lock and unlock action. The record is written in the same transaction as the lock change, by the service method that performs it, so no code path can lock a week without it. The application's database account has INSERT and SELECT only on `lock_audit`, with no UPDATE or DELETE, and a trigger in `db/objects.sql` rejects any update or delete. The `locked_week` row is current state only and is not the audit trail. Each audit record is also written to the log stream of the platform (standard output, JSON lines) as an identifier-only entry.
- API-104: entry list is paged with a maximum page size.
- API-106, AVL-002, ARC-105: Holidays timeout and error mapping set once in `HolidaysClient`.
- DATA-102: view, procedure, and the `lock_audit` table and its trigger are committed in `db/objects.sql` and the regenerated schema.

## Target design

### Components

- Backend `entry` package: `EntryController` serves `GET /api/entries` (scope mine or all, paged with a maximum page size, newest first by default; scope all requires `hasRole('Admin')`, else 403), `GET /api/entries/daily-totals`, `GET /api/holidays` and `POST /api/weeks/{weekStart}/lock` (`hasRole('Admin')`).
- `DailyTotalRepository` reads a read-only entity mapped to the database view of total hours per day per user.
- `WeekLockService` calls the lock stored procedure through a JPA named stored procedure query.
- `HolidaysClient` (Spring `RestClient`, address `VORTEX_INTERFACE_URL_HOLIDAYS_V3`, timeout under 10 s) returns an empty list and logs a warning on any failure; the country is the one configured setting `app.holidays.default-country`.
- Frontend: `ReviewPage` inside `RequireSignIn`, with a MUI X Data Grid (sortable, newest first), a MUI X Charts bar chart of hours per day with holiday marks, an Everyone's entries control shown only to an Admin, and a lock-week action for Admins; calls go through `apiFetch()` with Zod schemas and TanStack Query.

### Data

- `locked_week` (week start primary key, locked by, locked at) as a JPA entity.
- View `daily_totals` (user, entry date, total hours) and stored procedure `lock_week` in `db/objects.sql`, names qualified with `{schema}`; `db/schema.sql` regenerated.
- The entry write path refuses a date in a locked week by reading `locked_week`.

### Interfaces

- Consumed: `holidays.v3` (Holidays), `GET /api/v3/PublicHolidays/{year}/{countryCode}`.
- Provided: the endpoints above; errors are RFC 9457 problem details.
- Roles Admin and Reader come from the `roles` claim and are enforced on the server with `@PreAuthorize`.

### Stack choices

- Spring Boot 4.2.0, Spring Security 7.2.0, Spring Data JPA 4.2.0 with Hibernate ORM 7.4.15.Final, SQL Server 2022 (view and stored procedure), Spring RestClient 7.1.0, WireMock 3.13.2.
- React 19.3.1, MUI 9.6.0, MUI X Data Grid 9.19.0, MUI X Charts 9.19.0, TanStack Query 5.108.7, Zod 4.6.7.
