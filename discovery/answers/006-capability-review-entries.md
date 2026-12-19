# Answer 6: Review entries

**Question.** Review entries: is this right? The user sees their own entries newest first in a sortable table and a chart of total hours per day, read from a database view. The chart marks public holidays of the user's country from the Holidays service (GET /api/v3/PublicHolidays/{year}/{countryCode}). An Admin sees an Everyone's entries control that switches the table to all entries; a Reader is not offered it. An Admin can lock a week through a stored procedure the application calls, after which no entry dated in that week can be added or changed.

**Answer.** Yes, as described. The user's country comes from a setting on their profile or sign-in claim, defaulting to one configured country. If the Holidays service is unavailable, the chart still shows without holiday marks.

**Answered by.** the autopilot policy (no person read it)

## Facts

- review.table.order: newest first, sortable
- review.chart: total hours per day from a database view
- review.holidays: Holidays service holidays.v3 for the user's country
- review.admin.everyone: Everyone's entries control, Admin only
- review.lock: Admin locks a week via stored procedure
- review.country.source: configured default country

## Statements it records

- The user sees their own entries, newest first, in a table they can sort.
- The user sees a chart of total hours per day, and the totals come from a database view.
- The chart marks the public holidays of the user's country, read from the Holidays service through its published contract.
- An Admin can switch the table to everyone's entries with a control labelled Everyone's entries; a Reader is not offered it.
- An Admin can lock a week by a stored procedure the application calls; no entry dated in a locked week can then be added or changed.
- A Reader cannot lock a week.
