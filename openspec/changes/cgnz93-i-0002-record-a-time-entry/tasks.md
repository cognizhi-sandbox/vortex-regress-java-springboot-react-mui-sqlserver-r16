## 1. Data model

- [ ] 1.1 Define the TimeEntry entity (owner, date, hours, note, created at) and repository
- [ ] 1.2 Define the LockedWeek entity read-only here; regenerate db/schema.sql
- [ ] 1.3 Add the note-tidying trigger to db/objects.sql

## 2. Backend

- [ ] 2.1 Add POST /api/time-entries with server validation and problem-details messages
- [ ] 2.2 Refuse saves dated in a locked week
- [ ] 2.3 Require Admin or Reader on every endpoint; add per-role sign-in tests
- [ ] 2.4 Add NotificationClient for POST /v1/notifications; log failures and keep the entry
- [ ] 2.5 Add the saved-entries counter, per-save log line and health reporting

## 3. Frontend

- [ ] 3.1 Build the Date, Hours, Note form with Save and browser-side validation
