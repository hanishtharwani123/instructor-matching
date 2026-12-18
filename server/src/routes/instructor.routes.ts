
import { Router } from "express";

import {
  getInstructors,
  getInstructorById,
  createInstructor,
  updateInstructor,
  deleteInstructor,
} from "../services/instructor.service";

import {
  searchInstructors,
} from "../services/matching.service";

import {
  instructorSchema,
  searchSchema,
} from "../validators/instructor.validator";

const router = Router();

// ============================================
// SEARCH INSTRUCTORS
// POST /api/instructors/search
// ============================================

router.post("/search", (req, res) => {
  const validation = searchSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message:
        validation.error.issues[0]?.message ||
        "Invalid search requirements.",
      errors: validation.error.issues,
    });

    return;
  }

  const matches = searchInstructors(validation.data);

  res.status(200).json({
    success: true,
    count: matches.length,
    matches,
  });
});

// ============================================
// GET ALL INSTRUCTORS
// GET /api/instructors
// ============================================

router.get("/", (_req, res) => {
  const instructors = getInstructors();

  res.status(200).json({
    success: true,
    count: instructors.length,
    instructors,
  });
});

// ============================================
// GET INSTRUCTOR BY ID
// GET /api/instructors/:id
// ============================================

router.get("/:id", (req, res) => {
  const instructor = getInstructorById(req.params.id);

  if (!instructor) {
    res.status(404).json({
      success: false,
      message: "Instructor not found.",
    });

    return;
  }

  res.status(200).json({
    success: true,
    instructor,
  });
});

// ============================================
// CREATE INSTRUCTOR
// POST /api/instructors
// ============================================

router.post("/", (req, res) => {
  const validation = instructorSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message:
        validation.error.issues[0]?.message ||
        "Invalid instructor information.",
      errors: validation.error.issues,
    });

    return;
  }

  const instructor = createInstructor(validation.data);

  res.status(201).json({
    success: true,
    message: "Instructor created successfully.",
    instructor,
  });
});

// ============================================
// UPDATE INSTRUCTOR
// PUT /api/instructors/:id
// ============================================

router.put("/:id", (req, res) => {
  const validation = instructorSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message:
        validation.error.issues[0]?.message ||
        "Invalid instructor information.",
      errors: validation.error.issues,
    });

    return;
  }

  const instructor = updateInstructor(
    req.params.id,
    validation.data
  );

  if (!instructor) {
    res.status(404).json({
      success: false,
      message: "Instructor not found.",
    });

    return;
  }

  res.status(200).json({
    success: true,
    message: "Instructor updated successfully.",
    instructor,
  });
});

// ============================================
// DELETE INSTRUCTOR
// DELETE /api/instructors/:id
// ============================================

router.delete("/:id", (req, res) => {
  const deleted = deleteInstructor(req.params.id);

  if (!deleted) {
    res.status(404).json({
      success: false,
      message: "Instructor not found.",
    });

    return;
  }

  res.status(200).json({
    success: true,
    message: "Instructor deleted successfully.",
  });
});

export default router;
