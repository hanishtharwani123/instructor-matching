import path from "path";
import express, {
  Request,
  Response,
  NextFunction,
} from "express";

import cors from "cors";
import dotenv from "dotenv";
import db from "./database/db";
import instructorRoutes from "./routes/instructor.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json({ limit: "1mb" }));

// Health endpoint
app.get("/api/health", (_req, res) => {
  const instructorCount = db.prepare(`
    SELECT COUNT(*) AS count FROM instructors
  `).get() as { count: number };

  res.status(200).json({
    success: true,
    message: "InstructorMatch API is running",
    database: "Connected",
    totalInstructors: instructorCount.count,
  });
});

// Instructor API routes
app.use("/api/instructors", instructorRoutes);

// Serve the production frontend
const clientBuildPath = path.resolve(
  __dirname,
  "../../client/build"
);

app.use(express.static(clientBuildPath));

// Support React Router page navigation
app.use((req, res, next) => {
  if (
    req.method === "GET" &&
    req.path !== "/api" &&
    !req.path.startsWith("/api/")
  ) {
    res.sendFile(
      path.join(clientBuildPath, "index.html")
    );
    return;
  }

  next();
});

// Unknown route handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// Global error handler
app.use(
  (
    error: Error & {
      code?: string;
      status?: number;
    },
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      res.status(409).json({
        success: false,
        message: "An instructor with this email already exists.",
      });

      return;
    }

    if (error.status === 400) {
      res.status(400).json({
        success: false,
        message: "Invalid request body.",
      });

      return;
    }

    console.error("Server error:", error);

    res.status(500).json({
      success: false,
      message: "An internal server error occurred.",
    });
  }
);

app.listen(PORT, () => {
  console.log(
    `InstructorMatch API running on http://localhost:${PORT}`
  );
});
