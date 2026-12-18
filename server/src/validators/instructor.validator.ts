
import { z } from "zod";

const SUBJECTS = [
  "Robotics",
  "Engineering",
  "Coding",
  "Game Development",
  "AI",
  "Media Art",
  "Entrepreneurship",
] as const;

const timeSchema = z.string().regex(
  /^([01]\d|2[0-3]):[0-5]\d$/,
  "Invalid time format."
);

const gradeBandSchema = z.object({
  minGrade: z.number().int().min(0).max(12),
  maxGrade: z.number().int().min(0).max(12),
}).refine(
  (band) =>
    [[0, 2], [3, 5], [6, 8], [9, 12]].some(
      ([min, max]) =>
        min === band.minGrade && max === band.maxGrade
    ),
  {
    message: "Invalid grade band.",
  }
);

const availabilitySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: timeSchema,
  endTime: timeSchema,
}).refine(
  (slot) => slot.startTime < slot.endTime,
  {
    message: "End time must be after start time.",
  }
);

export const instructorSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().toLowerCase(),
  subjects: z.array(z.enum(SUBJECTS)).min(1),
  gradeBands: z.array(gradeBandSchema).min(1),
  streetAddress: z.string().trim().min(1).max(200),
  city: z.string().trim().min(1).max(100),
  state: z.literal("CA"),
  zipCode: z.string().regex(
    /^\d{5}$/,
    "ZIP code must contain exactly 5 digits."
  ),
  availability: z.array(availabilitySchema),
}).superRefine((data, ctx) => {
  if (new Set(data.subjects).size !== data.subjects.length) {
    ctx.addIssue({
      code: "custom",
      path: ["subjects"],
      message: "Duplicate subjects are not allowed.",
    });
  }

  const gradeKeys = data.gradeBands.map(
    (band) => `${band.minGrade}-${band.maxGrade}`
  );

  if (new Set(gradeKeys).size !== gradeKeys.length) {
    ctx.addIssue({
      code: "custom",
      path: ["gradeBands"],
      message: "Duplicate grade bands are not allowed.",
    });
  }

  for (let i = 0; i < data.availability.length; i++) {
    for (let j = i + 1; j < data.availability.length; j++) {
      const a = data.availability[i];
      const b = data.availability[j];

      if (
        a.dayOfWeek === b.dayOfWeek &&
        a.startTime < b.endTime &&
        b.startTime < a.endTime
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["availability"],
          message: "Availability windows cannot overlap.",
        });

        return;
      }
    }
  }
});



const dateSchema = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}, "Invalid date.");

export const searchSchema = z.object({
  subject: z.enum(SUBJECTS),

  grade: z.number().int().min(0).max(12),

  dayOfWeek: z.number().int().min(0).max(6),

  startTime: timeSchema,

  endTime: timeSchema,

  startDate: dateSchema,

  endDate: dateSchema,

  city: z.string().trim().min(1).max(100),

  zipCode: z.string().regex(
    /^\d{5}$/,
    "ZIP code must contain exactly 5 digits."
  ),
}).superRefine((data, ctx) => {
  if (data.startTime >= data.endTime) {
    ctx.addIssue({
      code: "custom",
      path: ["endTime"],
      message: "Class end time must be after start time.",
    });
  }

  if (data.startDate > data.endDate) {
    ctx.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "Class end date cannot precede start date.",
    });

    return;
  }

  const start = new Date(
    `${data.startDate}T00:00:00Z`
  );

  const end = new Date(
    `${data.endDate}T00:00:00Z`
  );

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return;
  }

  const offset =
    (data.dayOfWeek - start.getUTCDay() + 7) % 7;

  const firstClass = new Date(start);

  firstClass.setUTCDate(
    firstClass.getUTCDate() + offset
  );

  if (firstClass > end) {
    ctx.addIssue({
      code: "custom",
      path: ["dayOfWeek"],
      message:
        "Selected weekday does not occur within the class date range.",
    });
  }
});
