// src/services/jobsService.js

/**
 * Handles all Job-related API calls.
 * These endpoints are mocked by MSW in development mode.
 */

const BASE_URL = "/jobs";

/**
 * Fetch jobs with full filter support
 * @param {Object} params
 * Example:
 * { page: 1, pageSize: 10, search: 'dev', status: 'active', company: 'Google', jobType: 'Full-time', location: 'Bangalore' }
 */
export async function fetchJobs(params = {}) {
  const query = new URLSearchParams();

  if (params.page) query.set("page", params.page);
  if (params.pageSize) query.set("pageSize", params.pageSize);
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.company) query.set("company", params.company);
  if (params.jobType) query.set("jobType", params.jobType);
  if (params.location) query.set("location", params.location);

  const res = await fetch(`${BASE_URL}?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch jobs");
  return res.json(); // expected: { data: [...], meta: {...} }
}

/**
 * Create a new job
 */
export async function createJob(payload) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const txt = await res.json().catch(() => ({}));
    throw new Error(txt.message || "Failed to create job");
  }

  return res.json();
}

/**
 * Update a job (PATCH)
 */
export async function patchJob(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const txt = await res.json().catch(() => ({}));
    throw new Error(txt.message || "Failed to update job");
  }

  return res.json();
}

/**
 * Reorder jobs (PATCH /jobs/:id/reorder)
 */
export async function reorderJob(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}/reorder`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const txt = await res.json().catch(() => ({}));
    throw new Error(txt.message || "Failed to reorder job");
  }

  return res.json();
}
