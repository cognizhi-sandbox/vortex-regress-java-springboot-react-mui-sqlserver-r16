# Answer 10: Rules and policies

**Question.** Which rules decide whether an entry is accepted? Is this right: hours more than 0 and at most 24; date not in the future; no entry dated in a locked week can be added or changed; a Reader sees only their own entries; only an Admin may lock a week or see everyone's entries; the server enforces all of these?

**Answer.** Yes. The server enforces every rule regardless of the browser. A rejected save returns a clear message naming the rule. There is no limit on entries per day, so a user may record several entries for one date.

**Answered by.** the autopilot policy (no person read it)

## Facts

- rule.hours: more than 0 and at most 24
- rule.date: not in the future
- rule.locked_week: no add or change for entries dated in a locked week
- rule.enforcement: server enforces all rules
- rule.entries_per_day: no limit

## Statements it records

- The server rejects hours that are 0 or less, or more than 24.
- The server rejects a date in the future.
- The server rejects adding or changing an entry dated in a locked week.
- Only an Admin can lock a week or view everyone's entries; a Reader sees only their own entries.
