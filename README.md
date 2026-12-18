
# InstructorMatch

InstructorMatch is a full-stack web application that
allows administrators to find suitable instructors
based on a school's academic, scheduling, and location
requirements.

## Features

- Instructor search and location-based ranking
- Persistent instructor database
- Instructor creation, editing, and deletion
- Multiple subject and grade band selections
- Multiple recurring weekly availability windows
- Frontend and backend input validation
- Responsive user interface
- REST API error handling

## Technology Stack

### Frontend

- React
- TypeScript
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- TypeScript
- Zod

### Database

- SQLite
- Better SQLite3

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/hanishtharwani123/instructor-matching.git
cd instructor-matching
```

### Backend Setup

```bash
cd server
npm ci
cp .env.example .env
npm run seed
npm run dev
```

The backend runs at:

http://localhost:5001

### Frontend Setup

Open another terminal from the project root:

```bash
cd client
npm ci
npm start
```

The frontend runs at:

http://localhost:3000

## Database Structure

The database uses a normalized relational schema
consisting of four tables.

| Table | Purpose |
|---|---|
| instructors | Personal information and location |
| instructor_subjects | Multiple subjects per instructor |
| instructor_grade_bands | Eligible grade ranges |
| instructor_availability | Recurring weekly availability |

Foreign keys maintain relationships between tables.
Cascade deletion removes associated records when an
instructor is deleted.

Database transactions ensure that instructor details
and related records are updated atomically.

Prepared statements, unique constraints, and indexes
support safe and consistent database operations.

## Instructor Matching Approach

The matching engine evaluates instructors using four
criteria:

1. Subject expertise

   The instructor must be qualified to teach the
   requested subject.

2. Grade eligibility

   The requested grade must fall within one of the
   instructor's eligible grade bands.

3. Weekly availability

   The instructor must be available for the entire
   requested class duration on the selected weekday.

   Adjacent continuous availability windows are also
   supported.

4. Location ranking

   Eligible instructors are prioritized as follows:

   - Same ZIP code
   - Same city
   - Different California city

Instructors who fail subject, grade, or schedule
requirements are excluded.

Every search retrieves current database records,
ensuring that instructor updates are reflected in
subsequent searches.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server and database status |
| GET | /api/instructors | Retrieve instructors |
| GET | /api/instructors/:id | Retrieve one instructor |
| POST | /api/instructors | Create instructor |
| PUT | /api/instructors/:id | Update instructor |
| DELETE | /api/instructors/:id | Delete instructor |
| POST | /api/instructors/search | Search instructors |

## Assumptions

- All instructor and school locations are in California.
- Availability is recurring weekly.
- All class times use California local time.
- Kindergarten is represented internally as grade 0.
- Times are stored as minutes since midnight.
- Location matching uses ZIP codes and city names,
  rather than actual geographical distance.
- The supplied instructor profiles do not include
  weekly availability records. Availability can be
  configured through the instructor management page.
- Isabella Brown's dedicated ZIP code column (92101)
  is used because the address contains a conflicting ZIP.

## Limitations

- Authentication is outside the assignment scope.
- External geolocation services are not integrated.
- Date-specific availability exceptions and existing
  booking conflicts are not tracked.
- The application is intended for a small instructor
  database and assignment demonstration.

## AI-Assisted Development

AI-assisted development was used to accelerate
implementation, component development, database design,
validation, and matching logic.

The application was developed and reviewed incrementally.

## Author

Hanish Tharwani
