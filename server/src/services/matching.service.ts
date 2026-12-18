
import {
  Availability,
  Instructor,
  InstructorMatch,
  LocationMatch,
  SearchRequirements,
} from "../types/instructor";

import {
  getInstructors,
  timeToMinutes,
} from "./instructor.service";

// Location priority for ranking eligible instructors
const locationPriority: Record<LocationMatch, number> = {
  same_zip: 3,
  same_city: 2,
  other_city: 1,
};

// Normalize location values for comparison
function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

// Check subject eligibility
function matchesSubject(
  instructor: Instructor,
  requirements: SearchRequirements
): boolean {
  return instructor.subjects.some(
    (subject) =>
      normalize(subject) === normalize(requirements.subject)
  );
}

// Check grade eligibility
function matchesGrade(
  instructor: Instructor,
  requirements: SearchRequirements
): boolean {
  return instructor.gradeBands.some(
    (band) =>
      requirements.grade >= band.minGrade &&
      requirements.grade <= band.maxGrade
  );
}

// Determine location match category
function getLocationMatch(
  instructor: Instructor,
  requirements: SearchRequirements
): LocationMatch {
  if (instructor.zipCode === requirements.zipCode) {
    return "same_zip";
  }

  if (
    normalize(instructor.city) === normalize(requirements.city)
  ) {
    return "same_city";
  }

  return "other_city";
}

// Find availability covering the entire class duration
function getMatchingAvailability(
  instructor: Instructor,
  requirements: SearchRequirements
): Availability[] {
  const requestedStart = timeToMinutes(
    requirements.startTime
  );

  const requestedEnd = timeToMinutes(
    requirements.endTime
  );

  // Only consider availability on the requested weekday
  const availableSlots = instructor.availability
    .filter(
      (slot) =>
        slot.dayOfWeek === requirements.dayOfWeek
    )
    .sort(
      (a, b) =>
        a.startTime.localeCompare(b.startTime)
    );

  let coveredUntil = requestedStart;

  const matchedSlots: Availability[] = [];

  for (const slot of availableSlots) {
    const slotStart = timeToMinutes(slot.startTime);
    const slotEnd = timeToMinutes(slot.endTime);

    // Ignore windows that end before the required coverage
    if (slotEnd <= coveredUntil) {
      continue;
    }

    // A gap exists in availability
    if (slotStart > coveredUntil) {
      break;
    }

    matchedSlots.push(slot);

    coveredUntil = Math.max(
      coveredUntil,
      slotEnd
    );

    // Entire requested class duration is covered
    if (coveredUntil >= requestedEnd) {
      return matchedSlots;
    }
  }

  // No continuous availability for the entire class
  return [];
}

// Pure matching function
export function matchInstructors(
  instructors: Instructor[],
  requirements: SearchRequirements
): InstructorMatch[] {
  const matches: InstructorMatch[] = [];

  for (const instructor of instructors) {
    // 1. Subject expertise
    if (!matchesSubject(instructor, requirements)) {
      continue;
    }

    // 2. Grade eligibility
    if (!matchesGrade(instructor, requirements)) {
      continue;
    }

    // 3. Weekly schedule availability
    const matchedAvailability =
      getMatchingAvailability(
        instructor,
        requirements
      );

    if (!matchedAvailability.length) {
      continue;
    }

    // 4. Location ranking
    const locationMatch = getLocationMatch(
      instructor,
      requirements
    );

    matches.push({
      ...instructor,
      locationMatch,
      matchedAvailability,
    });
  }

  // Higher-priority locations appear first.
  // Equal-priority results are sorted alphabetically.
  return matches.sort(
    (a, b) =>
      locationPriority[b.locationMatch] -
        locationPriority[a.locationMatch] ||
      a.name.localeCompare(b.name)
  );
}

// Retrieve current database records and perform matching
export function searchInstructors(
  requirements: SearchRequirements
): InstructorMatch[] {
  const instructors = getInstructors();

  return matchInstructors(
    instructors,
    requirements
  );
}
