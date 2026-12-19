# Answer 2: Users and roles

**Question.** Who uses Time entries, and what may each role do? Is this right: a Reader records and reviews their own entries only; an Admin does the same and also reviews everyone's entries and locks a week?

**Answer.** Two roles, taken from the sign-in provider's roles claim. Reader: record, view and sort their own entries and see their own per-day chart. Admin: everything a Reader can, plus switch the table to everyone's entries (Everyone's entries control) and lock a week. A Reader is never offered the Everyone's entries control and cannot lock a week.

**Answered by.** the autopilot policy (no person read it)

## Facts

- roles: Admin, Reader
- role.reader.scope: own entries only
- role.admin.scope: own entries, everyone's entries, lock a week
- role.reader.everyone_view: not offered

## Statements it records

- A Reader can record, view and sort only their own entries.
- An Admin can record and view their own entries and can switch the table to everyone's entries.
- Only an Admin can lock a week.
- A Reader is not offered the Everyone's entries control and the server refuses a Reader's request for other users' entries.
