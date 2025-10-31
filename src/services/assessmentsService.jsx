// src/services/assessmentsService.js
import { v4 as uuidv4 } from "uuid";
import db from "../data/db";

// Simulate latency & random failure to mimic API
const simulateLatency = (min = 200, max = 1000) =>
  new Promise((res) => setTimeout(res, Math.floor(Math.random() * (max - min)) + min));

const simulateFailure = (chance = 7) => Math.random() * 100 < chance;

// ✅ Normalize structure for consistency
function normalizeAssessment(jobId, assessment) {
  const base = assessment?.data || assessment; // supports older records
  return {
    jobId,
    title: base?.title || `Assessment for ${jobId}`,
    description: base?.description || "",
    sections: Array.isArray(base?.sections) ? base.sections : [],
    version: (base?.version || 0) + 1,
    updatedAt: new Date().toISOString(),
  };
}

// 🧩 Get one assessment by jobId
export async function getAssessment(jobId) {
  await simulateLatency();
  const record = await db.assessments.get(jobId);

  if (!record) return null;

  // ✅ Normalize on load
  if (record.data) {
    return normalizeAssessment(jobId, record.data);
  } else {
    return normalizeAssessment(jobId, record);
  }
}

// 💾 Save / update assessment
export async function saveAssessment(jobId, assessment) {
  await simulateLatency();
  if (simulateFailure()) throw new Error("Simulated save error");

  const normalized = normalizeAssessment(jobId, assessment);
  await db.assessments.put(normalized);
  return normalized;
}

// 📄 List all assessments
export async function listAssessments() {
  await simulateLatency();
  const all = await db.assessments.toArray();
  // ✅ Flatten if any old format exists
  return all.map((a) => normalizeAssessment(a.jobId, a));
}

// 🧠 Submit a candidate’s response
export async function submitAssessment(jobId, submission) {
  await simulateLatency();
  if (simulateFailure()) throw new Error("Simulated submission failure");

  const record = {
    id: submission.id || uuidv4(),
    jobId,
    submittedAt: new Date().toISOString(),
    answers: submission.answers || {},
  };
  await db.submissions.add(record);
  return record;
}

// 📦 Get all submissions for a given job
export async function listSubmissions(jobId) {
  await simulateLatency();
  return await db.submissions.where("jobId").equals(jobId).toArray();
}

// 🌱 Seed default assessments (if empty)
export async function seedAssessments(seedData = []) {
  const existing = await db.assessments.count();
  if (existing === 0) {
    await db.assessments.bulkAdd(seedData);
  }
  return true;
}

// 🧹 For dev / reset
export async function clearAssessments() {
  await db.assessments.clear();
  await db.submissions.clear();
  return true;
}

export default {
  getAssessment,
  saveAssessment,
  listAssessments,
  submitAssessment,
  listSubmissions,
  seedAssessments,
  clearAssessments,
};
