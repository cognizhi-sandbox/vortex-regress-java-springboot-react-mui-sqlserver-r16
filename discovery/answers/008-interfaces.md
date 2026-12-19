# Answer 8: Other systems

**Question.** Which other systems does Time entries send data to or read data from? Is this right: it sends a notification to the Notification service on every saved entry, and reads public holidays from the Holidays service; nothing else?

**Answer.** Yes: the Notification service (POST /v1/notifications) and the Holidays service (GET /api/v3/PublicHolidays/{year}/{countryCode}), and no other system.

**Answered by.** the autopilot policy (no person read it)

## Facts

- system.notification: Notification service
- system.holidays: Holidays service
