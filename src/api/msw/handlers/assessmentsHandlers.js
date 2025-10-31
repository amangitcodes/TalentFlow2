// src/api/msw/handlers/assessmentsHandlers.js
import { http, HttpResponse, delay } from "msw";
import {
  getAssessment,
  saveAssessment,
  listAssessments,
  submitAssessment,
  listSubmissions,
} from "../../../services/assessmentsService";
import db from "../../../data/db"; // ✅ Import Dexie to create missing assessments

// Simulate random latency (200–1000ms)
const randomDelay = async () => {
  const ms = Math.floor(Math.random() * 800) + 200;
  await delay(ms);
};

// Simulate a random failure (e.g., 5% chance)
const randomFailure = (percent = 5) => Math.random() * 100 < percent;

const BASE = "/api/assessments";

/**
 * ✅ Helper: ensure a valid assessment exists for the given jobId
 */
async function ensureAssessment(jobId) {
  let existing = await getAssessment(jobId);
  if (!existing) {
    const placeholder = {
      jobId,
      title: `Assessment for Job ${jobId}`,
      description: "Auto-generated placeholder assessment",
      sections: [],
      createdAt: new Date().toISOString(),
    };
    await saveAssessment(jobId, placeholder);
    existing = placeholder;
    console.log(`🆕 Created placeholder assessment for jobId=${jobId}`);
  }
  return existing;
}

export const assessmentsHandlers = [
  // 📋 Get all assessments
  http.get(BASE, async () => {
    await randomDelay();
    try {
      const data = await listAssessments();
      return HttpResponse.json({ success: true, data });
    } catch (err) {
      return HttpResponse.json(
        { success: false, message: err.message },
        { status: 500 }
      );
    }
  }),

  // 🧠 Get assessment by jobId
  http.get(`${BASE}/:jobId`, async ({ params }) => {
    const { jobId } = params;
    await randomDelay();

    try {
      const assessment = await ensureAssessment(jobId); // ✅ Always ensures existence
      return HttpResponse.json({ success: true, data: assessment });
    } catch (err) {
      console.error("❌ Error fetching assessment:", err);
      return HttpResponse.json(
        { success: false, message: err.message },
        { status: 500 }
      );
    }
  }),

  // 💾 Save or update assessment
  http.post(`${BASE}/:jobId`, async ({ params, request }) => {
    const { jobId } = params;
    await randomDelay();

    try {
      const body = await request.json();

      // Optional: simulate random write failure
      if (randomFailure()) {
        return HttpResponse.json(
          { success: false, message: "Simulated network failure" },
          { status: 500 }
        );
      }

      const saved = await saveAssessment(jobId, body);
      return HttpResponse.json({ success: true, data: saved });
    } catch (err) {
      console.error("❌ Error saving assessment:", err);
      return HttpResponse.json(
        { success: false, message: err.message },
        { status: 500 }
      );
    }
  }),

  // 🧾 Submit assessment response
  http.post(`${BASE}/:jobId/submit`, async ({ params, request }) => {
    const { jobId } = params;
    await randomDelay();

    try {
      const body = await request.json();

      if (randomFailure()) {
        return HttpResponse.json(
          { success: false, message: "Simulated submission failure" },
          { status: 500 }
        );
      }

      const result = await submitAssessment(jobId, body);
      return HttpResponse.json({ success: true, data: result });
    } catch (err) {
      console.error("❌ Error submitting assessment:", err);
      return HttpResponse.json(
        { success: false, message: err.message },
        { status: 500 }
      );
    }
  }),

  // 📦 Get submissions for a given job
  http.get(`${BASE}/:jobId/submissions`, async ({ params }) => {
    const { jobId } = params;
    await randomDelay();

    try {
      const data = await listSubmissions(jobId);
      return HttpResponse.json({ success: true, data });
    } catch (err) {
      console.error("❌ Error listing submissions:", err);
      return HttpResponse.json(
        { success: false, message: err.message },
        { status: 500 }
      );
    }
  }),
];

export default assessmentsHandlers;
