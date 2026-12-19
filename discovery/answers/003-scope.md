# Answer 3: Scope: in and out

**Question.** Is this the full scope: two features after the site shell, in this order, each kept whole: (1) Record a time entry, (2) Review entries (table, per-day chart with public holidays, Admin's everyone's view, week lock)? And is everything else out of scope, such as editing or deleting entries, approvals, exports, payroll, and managing users or roles?

**Answer.** Yes. In scope: (1) Record a time entry: Date, Hours, Note form with browser and server checks, note tidied by the database, Notification on save, save under 1 second, health, saved-entries metric and a log line per save. (2) Review entries: own entries newest first in a sortable table, per-day hours chart from a database view, public holidays from the Holidays service, Admin's Everyone's entries control, Admin week lock via stored procedure. Out of scope: editing or deleting entries outside the week lock rules, approvals, exports, payroll, user and role management (roles come from the sign-in provider).

**Answered by.** the autopilot policy (no person read it)

## Facts

- scope.features: record a time entry; review entries
- scope.feature_count: 2
- scope.out: editing or deleting entries, approvals, exports, payroll, user and role management

## Statements it records

- The product delivers exactly two features after the site shell, in this order: Record a time entry, then Review entries.
- Each feature is delivered whole and is not split into smaller features.
- Editing or deleting entries, approvals, exports, payroll, and user or role management are out of scope.
