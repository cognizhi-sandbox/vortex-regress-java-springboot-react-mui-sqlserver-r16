# Answer 7: Data and integrations

**Question.** What data does Time entries keep? Is this right: each entry has an owner (the signed-in user), a date, hours, a tidied note and a created time; locked weeks are stored with who locked them and when; per-day totals come from a database view; and the week lock is a stored procedure the application calls?

**Answer.** Yes. Entries (owner, date, hours, note, created at) and locked weeks (week start, locked by, locked at) live in SQL Server 2022. A view gives total hours per day per user. A stored procedure locks a week. The database trims the note on every write.

**Answered by.** the autopilot policy (no person read it)

## Facts

- data.store: SQL Server 2022
- data.entities: time entry, locked week
- data.daily_totals: database view
- data.week_lock: stored procedure
- data.note.tidy: database trims and collapses spaces on every write

## Statements it records

- Time entries and locked weeks are stored in the SQL Server database.
- Total hours per day per user come from a database view.
- Locking a week is done by a stored procedure the application calls.
