## ADDED Requirements

### Requirement: Signed-in access
ID: CGNZ93-R-0001
Recovered from: IV-ffec1e1d-24c59fee-001
Every endpoint SHALL require a signed-in user holding the Admin or Reader role, read from the roles claim of Microsoft Entra ID (tenant 01db967d-fdb3-4a44-a78f-f39d17a86045).

#### Scenario: Request without a token
ID: CGNZ93-R-0001.01
- **GIVEN** a request with no token
- **WHEN** it is sent to any endpoint
- **THEN** the answer is 401

#### Scenario: Role not Admin or Reader
ID: CGNZ93-R-0001.02
- **GIVEN** a signed-in user holding neither role
- **WHEN** the user calls an endpoint
- **THEN** the answer is 403

### Requirement: Save latency
ID: CGNZ93-R-0002
Recovered from: IV-ffec1e1d-32370829-001
Saving an entry SHALL answer within one second.

#### Scenario: Save answers in time
ID: CGNZ93-R-0002.01
- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** the answer arrives within one second

### Requirement: Health reporting
ID: CGNZ93-R-0003
Recovered from: IV-ffec1e1d-32370829-002
The application SHALL report its health through Spring Boot Actuator.

#### Scenario: Health is read
ID: CGNZ93-R-0003.01
- **GIVEN** the running application
- **WHEN** the Actuator health endpoint is requested
- **THEN** it reports the application's health

### Requirement: Saved-entries counter
ID: CGNZ93-R-0004
Recovered from: IV-ffec1e1d-32370829-003
The application SHALL expose a saved-entries counter in Prometheus format that increases for each saved entry.

#### Scenario: Counter increases
ID: CGNZ93-R-0004.01
- **GIVEN** the counter reads N
- **WHEN** an entry is saved
- **THEN** the Prometheus output shows N+1

### Requirement: Log line per save
ID: CGNZ93-R-0005
Recovered from: IV-ffec1e1d-32370829-004
The application SHALL write one log line for each save.

#### Scenario: One line per save
ID: CGNZ93-R-0005.01
- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** exactly one log line is written for that save

### Requirement: Role-scoped access
ID: CGNZ93-R-0006
Recovered from: IV-ffec1e1d-3affe2cd-001
A Reader SHALL record, view and sort only their own entries; an Admin SHALL do the same and additionally view everyone's entries and lock a week, and the server SHALL enforce this.

#### Scenario: Reader asks for everyone's entries
ID: CGNZ93-R-0006.01
- **GIVEN** a signed-in Reader
- **WHEN** the Reader requests everyone's entries or a week lock
- **THEN** the server refuses with 403

#### Scenario: Admin views everyone's entries
ID: CGNZ93-R-0006.02
- **GIVEN** a signed-in Admin
- **WHEN** the Admin requests everyone's entries
- **THEN** all users' entries are returned

### Requirement: Note tidied by the database
ID: CGNZ93-R-0014
Recovered from: IV-ffec1e1d-75fd261e-001
The database SHALL trim spaces at both ends of the note and collapse runs of spaces into one on every write, so every way of saving an entry stores the note the same way.

#### Scenario: Spaces tidied
ID: CGNZ93-R-0014.01
- **GIVEN** a note "  worked   on  report "
- **WHEN** the entry is written by any path
- **THEN** the stored note is "worked on report"

### Requirement: Entry storage
ID: CGNZ93-R-0015
Recovered from: IV-ffec1e1d-75fd261e-002
The system SHALL store each time entry with its owner (the signed-in user), date, hours, note and created time in SQL Server 2022.

#### Scenario: Entry stored with owner
ID: CGNZ93-R-0015.01
- **GIVEN** a signed-in user saving a valid entry
- **WHEN** the save completes
- **THEN** a row holds the owner, date, hours, note and created time

### Requirement: Server-side rule check
ID: CGNZ93-R-0017
Recovered from: IV-ffec1e1d-7c4a925c-001
The server SHALL reject a save whose Hours is not more than 0 and at most 24, or whose Date is in the future, regardless of the browser, and the rejection SHALL return a clear message naming the rule.

#### Scenario: Hours out of range
ID: CGNZ93-R-0017.01
- **GIVEN** a save with Hours 0 or 25
- **WHEN** it reaches the server
- **THEN** it is rejected with a message naming the hours rule

#### Scenario: Future date
ID: CGNZ93-R-0017.02
- **GIVEN** a save dated tomorrow
- **WHEN** it reaches the server
- **THEN** it is rejected with a message naming the date rule

### Requirement: Several entries per day
ID: CGNZ93-R-0018
Recovered from: IV-ffec1e1d-7c4a925c-002
The server SHALL allow a user to record several entries for the same date, with no limit on entries per day.

#### Scenario: Second entry same date
ID: CGNZ93-R-0018.01
- **GIVEN** a user with an entry on a date
- **WHEN** the user saves another for that date
- **THEN** both entries are stored

### Requirement: Entry form
ID: CGNZ93-R-0019
Recovered from: IV-ffec1e1d-f773ea4f-001
The application SHALL provide a form with fields labelled Date, Hours and Note and a Save button, with which a signed-in user records the hours worked on a date with a short note.

#### Scenario: Form shown
ID: CGNZ93-R-0019.01
- **GIVEN** a signed-in user
- **WHEN** the form page is opened
- **THEN** fields Date, Hours and Note and a Save button are shown

### Requirement: Browser-side check
ID: CGNZ93-R-0020
Recovered from: IV-ffec1e1d-f773ea4f-002
The form SHALL check in the browser, before sending, that Hours is more than 0 and at most 24 and that Date is not in the future.

#### Scenario: Invalid form not sent
ID: CGNZ93-R-0020.01
- **GIVEN** Hours 30 in the form
- **WHEN** Save is pressed
- **THEN** an error is shown and no request is sent

### Requirement: Locked week refused
ID: CGNZ93-R-0021
Recovered from: IV-ffec1e1d-f773ea4f-003
The application SHALL refuse to save an entry dated in a locked week and SHALL reject it with a clear message.

#### Scenario: Save into locked week
ID: CGNZ93-R-0021.01
- **GIVEN** a locked week
- **WHEN** an entry dated in it is saved
- **THEN** it is rejected with a message saying the week is locked and nothing is stored

### Requirement: Notification failure tolerated
ID: CGNZ93-R-0022
Recovered from: IV-ffec1e1d-f773ea4f-004
If the Notification call fails, the entry SHALL stay saved and the failure SHALL be logged.

#### Scenario: Notification service down
ID: CGNZ93-R-0022.01
- **GIVEN** the Notification call fails
- **WHEN** a valid entry is saved
- **THEN** the entry stays saved and the failure is logged

### Requirement: Notify on save
ID: CGNZ93-R-0023
Recovered from: IV-ffec1e1d-ff347aec-001
On every saved entry the application SHALL send a notification to the Notification service through POST /v1/notifications (notification.v1).

#### Scenario: Notification sent
ID: CGNZ93-R-0023.01
- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** POST /v1/notifications is called once
