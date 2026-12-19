## Why

People need to record the hours they worked on a date, with a short note. A Reader records and sees their own entries; an Admin also reviews everyone's entries and locks a week. Saving must be quick (within one second), tell the outside Notification service, and be observable (health, a saved-entries counter, one log line per save).

## What changes

- A form (Date, Hours, Note, Save) checked in the browser and on the server: Hours more than 0 and at most 24, Date not in the future.
- Entries stored with owner, date, hours, note and created time in SQL Server 2022; the database tidies the note on every write.
- Saves into a locked week are refused with a clear message.
- Every save notifies the Notification service (POST /v1/notifications, notification.v1); a failed call is logged and the entry stays saved.
- Every endpoint needs a signed-in Admin or Reader (Microsoft Entra ID roles claim).
- Actuator health, a Prometheus saved-entries counter, one log line per save.
