
export interface Availability {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface GradeBand {
  minGrade: number;
  maxGrade: number;
}

export interface Instructor {
  id: string;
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

export interface SearchRequirements {
  subject: string;
  grade: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate: string;
  city: string;
  zipCode: string;
}

export interface InstructorMatch extends Instructor {
  locationMatch: "same_zip" | "same_city" | "other_city";
  matchedAvailability: Availability[];
}

export interface SearchResponse {
  matches: InstructorMatch[];
}

export type InstructorInput = Omit<Instructor, "id">;