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
- ACC-003: locking a week writes an audit record (locked_by, locked_at).
- API-104: entry list is paged with a maximum page size.
- API-106, AVL-002, ARC-105: Holidays timeout and error mapping set once in `HolidaysClient`.
- DATA-102: view and procedure are committed in `db/objects.sql`.
