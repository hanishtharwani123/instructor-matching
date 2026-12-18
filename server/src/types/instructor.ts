
export interface Availability {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface GradeBand {
  minGrade: number;
  maxGrade: number;
}

export interface InstructorInput {
  name: string;
  email: string;
  subjects: string[];
  gradeBands: GradeBand[];
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  availability: Availability[];
}

export interface Instructor extends InstructorInput {
  id: string;
}

export interface SearchRequirements {
  subject: string;
  grade: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate: string;
  city: string;
  zipCode: string;
}

export type LocationMatch =
  | "same_zip"
  | "same_city"
  | "other_city";

export interface InstructorMatch extends Instructor {
  locationMatch: LocationMatch;
  matchedAvailability: Availability[];
}
