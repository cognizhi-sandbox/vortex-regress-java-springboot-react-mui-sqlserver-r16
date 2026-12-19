# Time entries (stack regression)

_PRD v5 · approved 2026-12-19 · by regress-stack-greenfield-179769283281435-lead@example.test. Published from the Design Workbench — edit it there, not here._

## Summary

Time entries is a new application in which signed-in people record the hours they worked on a date with a short note, and review those entries in a sortable table and a per-day hours chart marked with public holidays. An Admin can also review everyone's entries and lock a week. Success means a save answers within one second and a notification is sent for every saved entry.

## Context

A new product with no earlier system and no data to migrate. People sign in with Microsoft Entra ID (roles Admin and Reader from the roles claim). The product talks to two outside systems only: the Notification service (`notification.v1`, Notification) and the Holidays service (`holidays.v3`, Holidays). It is built and tested in GitHub Actions, shipped as one Docker image, verified in a preview with the mock sign-in provider and then in staging with Microsoft Entra ID.

## Goals

- A signed-in user records hours worked on a date with a note; the browser and the server both check that hours are more than 0 and at most 24 and that the date is not in the future.
- The database tidies the note as it is stored (spaces trimmed, runs of spaces made one), so every way of saving stores it the same way.
- Every saved entry notifies the Notification service (`notification.v1`, POST /v1/notifications); if that call fails the entry stays saved and the failure is logged.
- Saving answers within one second; the application reports health, exposes a saved-entries counter in Prometheus format and writes one log line per save.
- A user sees their own entries newest first in a sortable table and a chart of total hours per day, with totals read from a database view.
- The chart marks public holidays of one configured default country, read from the Holidays service (`holidays.v3`, GET /api/v3/PublicHolidays/{year}/{countryCode}); if the service is unavailable the chart still shows without marks and the failure is logged.
- An Admin can switch the table to everyone's entries with a control labelled Everyone's entries; a Reader is not offered it and the server refuses a Reader's request.
- An Admin can lock a week through a stored procedure the application calls; no entry dated in a locked week can be added or changed.
- Every endpoint requires a signed-in user with the Admin or Reader role, and the server enforces every rule regardless of the browser.

## Non-goals

- Editing or deleting entries outside the week lock rules.
- Approvals, exports and payroll.
- User and role management; roles come from the sign-in provider.
- Any outside system other than the Notification and Holidays services.
- Data migration.

## Users

- Reader: records, views and sorts their own entries and sees their own per-day chart. Never offered Everyone's entries and cannot lock a week.
- Admin: everything a Reader can do, plus switching the table to everyone's entries and locking a week.

## User journeys

1. Record an entry (Reader or Admin): Landing page, Record entry form (Date, Hours, Note, Save), confirmation of the saved entry.
2. Review own entries (Reader or Admin): Landing page, Review entries page with the table and the per-day chart.
3. Review everyone's entries (Admin): Landing page, Review entries page, Everyone's entries control, table of all users' entries.
4. Lock a week (Admin): Landing page, Review entries page, week lock control, confirmation that the week is locked.

## Capability map

- site-shell: landing page, global navigation, shared layout and state frames.
- record-time-entry: the Date, Hours, Note form with browser and server checks, database-tidied note, Notification on save, save within one second, health, saved-entries metric and a log line per save.
- review-entries: own entries table, per-day chart from a database view, public holidays, Admin's Everyone's entries control and Admin week lock.

## Screens

- Landing page, linking to every primary area.
- Record entry form with fields Date, Hours and Note and a Save button.
- Review entries page with a sortable table, a per-day hours chart with holiday marks, the Everyone's entries control (Admin only) and the week lock control (Admin only).
- Shared empty frame and shared error frame with a retry.

## Constraints and assumptions

- Stack: Spring Boot backend, React and MUI frontend, SQL Server 2022, Microsoft Entra ID sign-in.
- Entries (owner, date, hours, note, created time) and locked weeks (week start, locked by, locked at) live in SQL Server; a view gives total hours per day per user and a stored procedure locks a week.
- A user may record several entries for one date.
- Assumption A-1: the user's country for public holidays is one configured default country, since the sources do not say where a user's country is stored.
- Assumption A-2: if the Notification or Holidays service is unavailable, the entry still saves and the chart still shows, with the failure logged.

## Open questions

- The manifest lists record-time-entry and review-entries under `openspec/changes/sx-*`, while the change directories on this branch are named `cgnz93-i-000N-*`; the capabilities match by slug, and the PRD cites the directories that exist.
- Answer 6 says the country may come from a profile setting or sign-in claim; the specification fixes one configured default (A-1). Which is wanted?
