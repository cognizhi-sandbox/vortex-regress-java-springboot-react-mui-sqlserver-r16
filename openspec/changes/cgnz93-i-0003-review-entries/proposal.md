## Why

People who record time entries need to look back at them. A user sees their own entries, newest first, in a sortable table and a chart of total hours per day. The chart marks public holidays of the user's country. An Admin can also review everyone's entries and lock a week so that no entry dated in it can be added or changed.

## What Changes

- A sortable table of the signed-in user's entries, newest first.
- A chart of total hours per day, read from a database view.
- Public holiday marks on the chart, read from the Holidays service (holidays.v3) for one configured default country. If the service is down the chart shows without marks and the failure is logged.
- An Everyone's entries control for Admins only; the server refuses a Reader's request for everyone's entries.
- A week lock, done by a SQL Server stored procedure the application calls, stored with week start, who locked it and when. Admin only.

## Impact

Backend: entries read endpoints, daily totals view, locked week entity, procedure call, Holidays client. Frontend: review page with table, chart and Admin controls. Database: view, stored procedure and locked week table.
