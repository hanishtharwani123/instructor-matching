
import db from "./db";

const instructors = [
  {
    id: "INS-001",
    name: "Ava Martinez",
    email: "ava.martinez@example.com",
    subjects: ["Robotics", "Engineering"],
    grades: [[3, 5], [6, 8]],
    city: "Sacramento",
    street: "4827 Willow Creek Avenue",
    zip: "95814",
  },
  {
    id: "INS-002",
    name: "Noah Chen",
    email: "noah.chen@example.com",
    subjects: ["Coding", "Engineering"],
    grades: [[6, 8], [9, 12]],
    city: "San Francisco",
    street: "1936 Pacific Heights Boulevard",
    zip: "94103",
  },
  {
    id: "INS-003",
    name: "Mia Johnson",
    email: "mia.johnson@example.com",
    subjects: ["Robotics", "Coding", "Game Development"],
    grades: [[3, 5], [6, 8]],
    city: "Oakland",
    street: "7254 Redwood Terrace Drive",
    zip: "94612",
  },
  {
    id: "INS-004",
    name: "Ethan Patel",
    email: "ethan.patel@example.com",
    subjects: ["AI", "Media Art", "Coding"],
    grades: [[6, 8], [9, 12]],
    city: "San Jose",
    street: "3189 Silver Oak Lane",
    zip: "95113",
  },
  {
    id: "INS-005",
    name: "Sophia Williams",
    email: "sophia.williams@example.com",
    subjects: ["Engineering", "Robotics"],
    grades: [[0, 2], [3, 5]],
    city: "Fresno",
    street: "5642 Golden Valley Road",
    zip: "93721",
  },
  {
    id: "INS-006",
    name: "Liam Garcia",
    email: "liam.garcia@example.com",
    subjects: ["Game Development", "Media Art", "Coding"],
    grades: [[3, 5], [6, 8], [9, 12]],
    city: "Los Angeles",
    street: "2871 Sunset Ridge Avenue",
    zip: "90012",
  },
  {
    id: "INS-007",
    name: "Isabella Brown",
    email: "isabella.brown@example.com",
    subjects: ["Entrepreneurship", "Media Art"],
    grades: [[6, 8], [9, 12]],
    city: "San Diego",
    street: "4395 Ocean Breeze Street",
    zip: "92101",
  },
  {
    id: "INS-008",
    name: "Lucas Kim",
    email: "lucas.kim@example.com",
    subjects: ["Coding", "Robotics", "AI"],
    grades: [[3, 5], [6, 8]],
    city: "Sacramento",
    street: "8126 Riverstone Boulevard",
    zip: "95816",
  },
  {
    id: "INS-009",
    name: "Amelia Davis",
    email: "amelia.davis@example.com",
    subjects: ["Engineering", "AI"],
    grades: [[6, 8], [9, 12]],
    city: "Riverside",
    street: "1568 Magnolia Creek Drive",
    zip: "92501",
  },
  {
    id: "INS-010",
    name: "James Wilson",
    email: "james.wilson@example.com",
    subjects: ["Coding", "Game Development"],
    grades: [[6, 8], [9, 12]],
    city: "San Francisco",
    street: "6249 Mission Valley Road",
    zip: "94107",
  },
  {
    id: "INS-011",
    name: "Charlotte Nguyen",
    email: "charlotte.nguyen@example.com",
    subjects: ["Robotics", "Engineering", "Media Art"],
    grades: [[0, 2], [3, 5]],
    city: "Irvine",
    street: "3752 Cypress Grove Lane",
    zip: "92612",
  },
  {
    id: "INS-012",
    name: "Benjamin Thompson",
    email: "benjamin.thompson@example.com",
    subjects: ["Entrepreneurship", "Coding"],
    grades: [[3, 5], [6, 8], [9, 12]],
    city: "Long Beach",
    street: "9184 Harbor View Avenue",
    zip: "90802",
  },
];

// ============================================
// DEMONSTRATION AVAILABILITY
// ============================================
// The supplied instructor profiles do not contain weekly
// availability records. These synthetic schedules are
// included for demonstration and testing purposes.
//
// Weekdays follow JavaScript conventions:
// Sunday = 0, Monday = 1, ..., Saturday = 6
//
// Time values represent minutes since midnight.
// Each tuple: [dayOfWeek, startTime, endTime]

type AvailabilityWindow = [number, number, number];

const demoAvailability: Record<
  string,
  AvailabilityWindow[]
> = {
  "INS-001": [
    [1, 780, 1080],  // Monday: 1 PM - 6 PM
    [3, 900, 1080],  // Wednesday: 3 PM - 6 PM
  ],
  "INS-002": [
    [2, 540, 900],
    [4, 600, 960],
  ],
  "INS-003": [
    [1, 780, 1020],
    [3, 840, 1080],
  ],
  "INS-004": [
    [2, 600, 960],
    [5, 540, 840],
  ],
  "INS-005": [
    [1, 540, 780],
    [4, 780, 1020],
  ],
  "INS-006": [
    [2, 780, 1080],
    [4, 780, 1080],
  ],
  "INS-007": [
    [3, 540, 900],
    [5, 600, 960],
  ],
  "INS-008": [
    [1, 720, 1020],  // Monday: 12 PM - 5 PM
    [3, 780, 1080],
  ],
  "INS-009": [
    [2, 540, 900],
    [4, 780, 1020],
  ],
  "INS-010": [
    [1, 600, 960],
    [5, 540, 900],
  ],
  "INS-011": [
    [2, 540, 780],
    [4, 780, 1020],
  ],
  "INS-012": [
    [3, 600, 960],
    [5, 780, 1020],
  ],
};

// ============================================
// PREPARED SQL STATEMENTS
// ============================================

const insertInstructor = db.prepare(`
  INSERT INTO instructors (
    id,
    name,
    email,
    street_address,
    city,
    state,
    zip_code
  )
  VALUES (?, ?, ?, ?, ?, 'CA', ?)
  ON CONFLICT(id) DO NOTHING
`);

const insertSubject = db.prepare(`
  INSERT INTO instructor_subjects (
    instructor_id,
    subject
  )
  VALUES (?, ?)
`);

const insertGradeBand = db.prepare(`
  INSERT INTO instructor_grade_bands (
    instructor_id,
    min_grade,
    max_grade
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

// ============================================
// SEED DATABASE TRANSACTION
// ============================================

const seedDatabase = db.transaction(() => {
  let added = 0;
  let skipped = 0;
  let availabilityAdded = 0;

  for (const instructor of instructors) {
    const result = insertInstructor.run(
      instructor.id,
      instructor.name,
      instructor.email,
      instructor.street,
      instructor.city,
      instructor.zip
    );

    // Preserve existing instructor records and user updates
    if (result.changes === 0) {
      skipped++;
      continue;
    }

    // Insert subjects
    for (const subject of instructor.subjects) {
      insertSubject.run(
        instructor.id,
        subject
      );
    }

    // Insert grade bands
    for (const [minGrade, maxGrade] of instructor.grades) {
      insertGradeBand.run(
        instructor.id,
        minGrade,
        maxGrade
      );
    }

    // Insert demonstration weekly availability
    const slots = demoAvailability[instructor.id] || [];

    for (const [day, start, end] of slots) {
      insertAvailability.run(
        instructor.id,
        day,
        start,
        end
      );

      availabilityAdded++;
    }

    added++;
  }

  return {
    added,
    skipped,
    availabilityAdded,
  };
});

// ============================================
// EXECUTE SEED
// ============================================

try {
  const result = seedDatabase();

  console.log("Database seeding completed.");
  console.log(`Instructors added: ${result.added}`);
  console.log(`Instructors skipped: ${result.skipped}`);
  console.log(
    `Availability windows added: ${result.availabilityAdded}`
  );
} catch (error) {
  console.error("Database seeding failed:", error);

  process.exitCode = 1;
} finally {
  db.close();
}
