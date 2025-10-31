// src/services/candidatesService.js
const BASE_URL = "/candidates";

/* ---------------- Utility Helpers ---------------- */
async function safeJson(res) {
  try {
    const data = await res.json();
    return data;
  } catch {
    return {};
  }
}

async function handleResponse(res, defaultErrorMsg) {
  const json = await safeJson(res);
  if (!res.ok) {
    throw new Error(json.message || defaultErrorMsg);
  }
  // unwrap data for convenience
  return json.data !== undefined ? json.data : json;
}

/* ----------------------------- GET: List ----------------------------- */
/**
 * Fetch paginated candidates list.
 * @param {Object} params - { search, stage, page, pageSize }
 */
export async function fetchCandidates(params = {}, signal) {
  const { page = 1, pageSize = 50, search = "", stage = "" } = params;

  // ✅ Append query params properly
  const query = new URLSearchParams({
    search,
    stage,
    page: String(page),
    pageSize: String(pageSize),
  });

  const url = `${BASE_URL}?${query.toString()}`;
  const res = await fetch(url, { signal });
  const responseJson = await safeJson(res);

  if (!res.ok) {
    throw new Error(responseJson.message || "Failed to fetch candidates");
  }

  // ✅ Expect { data, meta } from MSW
  const data = responseJson.data || [];
  const total =
    responseJson.meta?.total ??
    responseJson.total ??
    data.length;

  return { data, total };
}

/* ----------------------------- GET: Single ----------------------------- */
export async function fetchCandidateById(id, signal) {
  const res = await fetch(`${BASE_URL}/${id}`, { signal });
  return handleResponse(res, "Failed to fetch candidate");
}

/* ----------------------------- GET: Timeline ----------------------------- */
export async function fetchCandidateTimeline(id, signal) {
  const res = await fetch(`${BASE_URL}/${id}/timeline`, { signal });
  return handleResponse(res, "Failed to fetch candidate timeline");
}

/* ----------------------------- POST: Create ----------------------------- */
export async function createCandidate(payload) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res, "Failed to create candidate");
}

/* ----------------------------- PATCH: Update ----------------------------- */
export async function patchCandidate(id, payload) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res, "Failed to update candidate");
}

/* ----------------------------- DELETE ----------------------------- */
export async function deleteCandidate(id) {
  const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const json = await safeJson(res);
    throw new Error(json.message || "Failed to delete candidate");
  }
  return true;
}

/* ----------------------------- POST: Add Note ----------------------------- */
export async function addCandidateNote(id, note) {
  const res = await fetch(`${BASE_URL}/${id}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note }),
  });
  return handleResponse(res, "Failed to add note");
}

/* ----------------------------- IndexedDB Fallback ----------------------------- */
import db from "../data/db";

export async function getCachedCandidates() {
  try {
    const all = await db.candidates.toArray();
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (e) {
    console.warn("IndexedDB unavailable", e);
    return [];
  }
}
