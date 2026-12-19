## ADDED Requirements

### Requirement: Everyone's entries control
ID: CGNZ93-R-0007
Recovered from: IV-ffec1e1d-3affe2cd-002
An Admin SHALL be offered a control labelled Everyone's entries that switches the table to all users' entries; a Reader SHALL NOT be offered it, and the server SHALL refuse a Reader's request for everyone's entries.

#### Scenario: Admin switches to everyone's entries
ID: CGNZ93-R-0007.01
- **GIVEN** a signed-in Admin viewing the table
- **WHEN** the Admin uses Everyone's entries
- **THEN** the table shows all users' entries

#### Scenario: Reader is not offered the control
ID: CGNZ93-R-0007.02
- **GIVEN** a signed-in Reader
- **WHEN** the review page is displayed
- **THEN** no Everyone's entries control is shown

#### Scenario: Server refuses a Reader
ID: CGNZ93-R-0007.03
- **GIVEN** a signed-in Reader
- **WHEN** the Reader requests everyone's entries from the API
- **THEN** the server answers 403

### Requirement: Own entries table
ID: CGNZ93-R-0008
Recovered from: IV-ffec1e1d-6f4e277f-001
The application SHALL show a signed-in user their own entries, newest first, in a table the user can sort.

#### Scenario: Default order
ID: CGNZ93-R-0008.01
- **GIVEN** a user with entries on several dates
- **WHEN** the review page is displayed
- **THEN** only the user's entries are shown, newest first

#### Scenario: Sorting
ID: CGNZ93-R-0008.02
- **GIVEN** the table is displayed
- **WHEN** the user sorts by Hours
- **THEN** the rows are reordered by hours

### Requirement: Daily hours chart
ID: CGNZ93-R-0009
Recovered from: IV-ffec1e1d-6f4e277f-002
The application SHALL show a chart of total hours per day, whose totals are read from a database view giving total hours per day per user, not computed in the page.

#### Scenario: Totals per day
ID: CGNZ93-R-0009.01
- **GIVEN** a user with two entries of 3 and 4 hours on one date
- **WHEN** the chart is displayed
- **THEN** the chart shows 7 hours for that date, as returned by the view

### Requirement: Public holidays on the chart
ID: CGNZ93-R-0010
Recovered from: IV-ffec1e1d-6f4e277f-003
The chart SHALL mark the public holidays of the user's country, read from the Holidays service through GET /api/v3/PublicHolidays/{year}/{countryCode} (holidays.v3).

#### Scenario: Holiday marked
ID: CGNZ93-R-0010.01
- **GIVEN** the Holidays service lists a holiday on a displayed date
- **WHEN** the chart is displayed
- **THEN** that date is marked as a public holiday

### Requirement: Default country for holidays
ID: CGNZ93-R-0011
Recovered from: IV-ffec1e1d-6f4e277f-004
The user's country for public holidays SHALL be one configured default country.

#### Scenario: Configured country used
ID: CGNZ93-R-0011.01
- **GIVEN** the default country is configured as a code
- **WHEN** holidays are requested for any user
- **THEN** the request to the Holidays service uses that country code

### Requirement: Holidays service unavailable
ID: CGNZ93-R-0012
Recovered from: IV-ffec1e1d-6f4e277f-005
If the Holidays service is unavailable, the chart SHALL still show without holiday marks and the failure SHALL be logged.

#### Scenario: Service down
ID: CGNZ93-R-0012.01
- **GIVEN** the Holidays service fails or times out
- **WHEN** the chart is displayed
- **THEN** the chart shows the daily totals with no holiday marks and a log line records the failure

### Requirement: Admin locks a week
ID: CGNZ93-R-0013
Recovered from: IV-ffec1e1d-6f4e277f-006
An Admin SHALL be able to lock a week, after which no entry dated in that week can be added or changed; a Reader SHALL NOT be able to lock a week.

#### Scenario: Entry in a locked week
ID: CGNZ93-R-0013.01
- **GIVEN** an Admin has locked a week
- **WHEN** any user adds or changes an entry dated in that week
- **THEN** the change is refused

#### Scenario: Reader cannot lock
ID: CGNZ93-R-0013.02
- **GIVEN** a signed-in Reader
- **WHEN** the Reader requests a week lock
- **THEN** the server answers 403 and nothing is locked

### Requirement: Week lock by stored procedure
ID: CGNZ93-R-0016
Recovered from: IV-ffec1e1d-75fd261e-003
The week lock SHALL be done by a stored procedure in SQL Server that the application calls, and the system SHALL store each locked week with its week start, who locked it and when.

#### Scenario: Lock stored
ID: CGNZ93-R-0016.01
- **GIVEN** an Admin locks the week starting on a given date
- **WHEN** the application calls the stored procedure
- **THEN** a locked week row holds the week start, the Admin and the lock time
