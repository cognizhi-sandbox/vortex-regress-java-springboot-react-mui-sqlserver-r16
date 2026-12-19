# Answer 5: Record a time entry

**Question.** Record a time entry: is this right? A signed-in user fills a form with Date, Hours and Note and presses Save. The browser and the server both check that hours are more than 0 and at most 24 and that the date is not in the future. The database trims the note and collapses runs of spaces as it stores it. On save the application tells the Notification service (POST /v1/notifications), answers within one second, writes one log line, and counts the entry in a Prometheus metric. Health is reported. A date in a locked week is refused.

**Answer.** Yes, as described. A date in a locked week is rejected with a clear message. If the Notification call fails, the entry stays saved and the failure is logged.

**Answered by.** the autopilot policy (no person read it)

## Facts

- entry.fields: Date, Hours, Note
- entry.hours.rule: more than 0 and at most 24
- entry.date.rule: not in the future
- entry.note.tidy: database trims and collapses spaces
- entry.save.latency: within 1 second
- entry.notify: Notification service notification.v1 on every save
- entry.save.locked_week: refused

## Statements it records

- The form has fields labelled Date, Hours and Note and a Save button.
- The browser and the server both reject hours that are 0 or less or more than 24, and a date in the future.
- The database stores the note with spaces trimmed at both ends and runs of spaces made one, for every way an entry is saved.
- When an entry is saved, the application sends a notification through the Notification service's published contract (POST /v1/notifications).
- Saving an entry answers within one second.
- The application reports its health, exposes a counter of saved entries that Prometheus can read, and writes one log line per save.
- An entry dated in a locked week cannot be saved.
