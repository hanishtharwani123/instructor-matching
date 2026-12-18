
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dataDirectory = path.resolve(__dirname, "../../data");

fs.mkdirSync(dataDirectory, { recursive: true });

const db = new Database(
  path.join(dataDirectory, "instructors.db")
);

// Enable database performance and relational integrity
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS instructors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    street_address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'CA',
    zip_code TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS instructor_subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    instructor_id TEXT NOT NULL,
    subject TEXT NOT NULL COLLATE NOCASE,

    UNIQUE(instructor_id, subject),

    FOREIGN KEY (instructor_id)
      REFERENCES instructors(id)
      ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS instructor_grade_bands (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    instructor_id TEXT NOT NULL,
    min_grade INTEGER NOT NULL,
    max_grade INTEGER NOT NULL,

    CHECK(min_grade >= 0),
    CHECK(max_grade <= 12),
    CHECK(min_grade <= max_grade),

    UNIQUE(instructor_id, min_grade, max_grade),

    FOREIGN KEY (instructor_id)
      REFERENCES instructors(id)
      ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS instructor_availability (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    instructor_id TEXT NOT NULL,
    day_of_week INTEGER NOT NULL,
    start_time INTEGER NOT NULL,
    end_time INTEGER NOT NULL,

    CHECK(day_of_week BETWEEN 0 AND 6),
    CHECK(start_time BETWEEN 0 AND 1439),
    CHECK(end_time BETWEEN 1 AND 1439),
    CHECK(start_time < end_time),

    UNIQUE(instructor_id, day_of_week, start_time, end_time),

    FOREIGN KEY (instructor_id)
      REFERENCES instructors(id)
      ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_subjects
    ON instructor_subjects(subject, instructor_id);

  CREATE INDEX IF NOT EXISTS idx_grade_bands
    ON instructor_grade_bands(instructor_id, min_grade, max_grade);

  CREATE INDEX IF NOT EXISTS idx_availability
    ON instructor_availability(instructor_id, day_of_week);

  CREATE INDEX IF NOT EXISTS idx_location
    ON instructors(city, zip_code);
`);

console.log("SQLite database initialized successfully.");

export default db;
