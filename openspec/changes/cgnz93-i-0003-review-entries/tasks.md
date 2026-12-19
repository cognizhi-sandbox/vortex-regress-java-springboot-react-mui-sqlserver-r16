## 1. Data model

- [ ] 1.1 Add the locked week entity and regenerate schema.sql
- [ ] 1.2 Add the daily_totals view and the lock_week stored procedure to objects.sql

## 2. Backend

- [ ] 2.1 Entries list endpoint, newest first, sortable, own scope by default
- [ ] 2.2 Everyone's entries scope restricted to Admin, 403 for Reader
- [ ] 2.3 Daily totals endpoint reading the view
- [ ] 2.4 Holidays client with configured default country, timeout and logged fallback
- [ ] 2.5 Lock week endpoint calling the stored procedure, Admin only

## 3. Frontend

- [ ] 3.1 Review page with sortable table and Everyone's entries control for Admins
- [ ] 3.2 Chart of total hours per day with holiday marks
- [ ] 3.3 Admin lock-week action

## 4. Tests

- [ ] 4.1 Admin and Reader sign-in tests, repository tests for the view and procedure, WireMock test for Holidays
