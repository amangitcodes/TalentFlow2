// src/data/db.js
import Dexie from "dexie";
import { seedIfNeeded } from "./seedData"; // ✅ import your seeding function

const db = new Dexie("talentflowDB");

// Increment version if you've changed structure (important for Dexie migrations)
db.version(3).stores({
  // Job schema
  jobs: "++id, title, company, location, jobType, status, order, tags",

  // Candidate schema: added timeline array for candidate lifecycle
  candidates: "++id, name, email, contact, jobId, stage, experience, timeline",

  // Assessments keyed by jobId
  assessments: "jobId",

  // Submissions and timeline unchanged
  submissions: "++id, jobId, submittedAt",
  timeline: "++id, candidateId, timestamp",
});

/**
 * ✅ Automatically seed the database once it's ready.
 * Dexie’s `ready` event ensures all tables are initialized before seeding.
 */
db.on("ready", async () => {
  try {
    await seedIfNeeded();
    console.log("✅ Database ready and seeded (if empty)");
  } catch (err) {
    console.error("❌ Error seeding database:", err);
  }
});

export default db;
