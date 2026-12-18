
import { randomUUID } from "crypto";
import db from "../database/db";

import {
  Instructor,
  InstructorInput,
} from "../types/instructor";

interface InstructorRow {
  id: string;
  name: string;
  email: string;
  street_address: string;
  city: string;
  state: string;
  zip_code: string;
}

interface SubjectRow {
  instructor_id: string;
  subject: string;
}

interface GradeBandRow {
  instructor_id: string;
  min_grade: number;
  max_grade: number;
}

interface AvailabilityRow {
  instructor_id: string;
  day_of_week: number;
  start_time: number;
  end_time: number;
}

// Convert HH:mm into minutes since midnight
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

// Convert minutes since midnight into HH:mm
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    remainder
  ).padStart(2, "0")}`;
}

// Retrieve all instructors and their related records
export function getInstructors(): Instructor[] {
const instructors = db.prepare(`
  SELECT * FROM instructors
  ORDER BY id ASC
`).all() as InstructorRow[];

  const subjects = db.prepare(`
    SELECT * FROM instructor_subjects
    ORDER BY subject
  `).all() as SubjectRow[];

  const gradeBands = db.prepare(`
    SELECT * FROM instructor_grade_bands
    ORDER BY min_grade
  `).all() as GradeBandRow[];

  const availability = db.prepare(`
    SELECT * FROM instructor_availability
    ORDER BY day_of_week, start_time
  `).all() as AvailabilityRow[];

  return instructors.map((instructor) => ({
    id: instructor.id,
    name: instructor.name,
    email: instructor.email,
    streetAddress: instructor.street_address,
    city: instructor.city,
    state: instructor.state,
    zipCode: instructor.zip_code,

    subjects: subjects
      .filter(
        (row) => row.instructor_id === instructor.id
      )
      .map((row) => row.subject),

    gradeBands: gradeBands
      .filter(
        (row) => row.instructor_id === instructor.id
      )
      .map((row) => ({
        minGrade: row.min_grade,
        maxGrade: row.max_grade,
      })),

    availability: availability
      .filter(
        (row) => row.instructor_id === instructor.id
      )
      .map((row) => ({
        dayOfWeek: row.day_of_week,
        startTime: minutesToTime(row.start_time),
        endTime: minutesToTime(row.end_time),
      })),
  }));
}

// Retrieve an individual instructor
export function getInstructorById(
  id: string
): Instructor | undefined {
  return getInstructors().find(
    (instructor) => instructor.id === id
  );
}

// Reusable function to save related records
function saveRelations(
  instructorId: string,
  data: InstructorInput
): void {
  const insertSubject = db.prepare(`
    INSERT INTO instructor_subjects (
      instructor_id, subject
    )
    VALUES (?, ?)
  `);

  const insertGradeBand = db.prepare(`
    INSERT INTO instructor_grade_bands (
      instructor_id, min_grade, max_grade
    )
    VALUES (?, ?, ?)
  `);

  const insertAvailability = db.prepare(`
    INSERT INTO instructor_availability (
      instructor_id,
      day_of_week,
      start_time,
      end_time
    )
    VALUES (?, ?, ?, ?)
  `);

  for (const subject of data.subjects) {
    insertSubject.run(instructorId, subject);
  }

  for (const gradeBand of data.gradeBands) {
    insertGradeBand.run(
      instructorId,
      gradeBand.minGrade,
      gradeBand.maxGrade
    );
  }

  for (const slot of data.availability) {
    insertAvailability.run(
      instructorId,
      slot.dayOfWeek,
      timeToMinutes(slot.startTime),
      timeToMinutes(slot.endTime)
    );
  }
}

// Create instructor
export function createInstructor(
  data: InstructorInput
): Instructor {
  const id = `INS-${randomUUID().toUpperCase()}`;

  const transaction = db.transaction(() => {
    db.prepare(`
      INSERT INTO instructors (
        id,
        name,
        email,
        street_address,
        city,
        state,
        zip_code
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.name,
      data.email,
      data.streetAddress,
      data.city,
      data.state,
      data.zipCode
    );

    saveRelations(id, data);
  });

  transaction();

  return getInstructorById(id)!;
}

// Update instructor
export function updateInstructor(
  id: string,
  data: InstructorInput
): Instructor | undefined {
  const transaction = db.transaction(() => {
    const result = db.prepare(`
      UPDATE instructors
      SET
        name = ?,
        email = ?,
        street_address = ?,
        city = ?,
        state = ?,
        zip_code = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      data.name,
      data.email,
      data.streetAddress,
      data.city,
      data.state,
      data.zipCode,
      id
    );

    if (result.changes === 0) {
      return false;
    }

    // Remove existing related records
    db.prepare(`
      DELETE FROM instructor_subjects
      WHERE instructor_id = ?
    `).run(id);

    db.prepare(`
      DELETE FROM instructor_grade_bands
      WHERE instructor_id = ?
    `).run(id);

    db.prepare(`
      DELETE FROM instructor_availability
      WHERE instructor_id = ?
    `).run(id);

    // Save the updated related records
    saveRelations(id, data);

    return true;
  });

  const updated = transaction();

  return updated
    ? getInstructorById(id)
    : undefined;
}

// Delete instructor
export function deleteInstructor(id: string): boolean {
  const result = db.prepare(`
    DELETE FROM instructors WHERE id = ?
  `).run(id);

  return result.changes > 0;
}
