// src/api/msw/handlers/candidatesHandlers.js
import { rest } from "msw";
import db from "../../../data/db";
import { withLatency } from "../../../utils/mockUtils";

const PAGE_SIZE_DEFAULT = 1000;

// Utility to ensure dates are parsed safely
const parseDate = (d) => (d ? new Date(d).getTime() : 0);

// ---------- GET /candidates ----------
// ---------- GET /candidates ----------
async function getCandidates(req, res, ctx) {
  const url = new URL(req.url);
  const search = (url.searchParams.get("search") || "").toLowerCase();
  const stage = url.searchParams.get("stage") || "";
  const page = Number(url.searchParams.get("page") || "1");
  const pageSize = Number(url.searchParams.get("pageSize") || 20);

  const all = await db.candidates.toArray();
  console.log("🧭 getCandidates DB count:", all.length);

  let collection = all;

  if (stage) {
    collection = collection.filter((c) => c.stage === stage);
  }

  if (search) {
    collection = collection.filter(
      (c) =>
        c.name.toLowerCase().includes(search) ||
        c.email.toLowerCase().includes(search)
    );
  }

  const total = collection.length;
  const start = (page - 1) * pageSize;
  const items = collection.slice(start, start + pageSize);

  console.log("🧭 Filtered total:", total, "page:", page, "pageSize:", pageSize);

  return res(
    ctx.status(200),
    ctx.json({
      data: items,
      meta: {
        total,
        page,
        pageSize,
      },
    })
  );
}


// ---------- GET /candidates/:id ----------
async function getCandidateById(req, res, ctx) {
  const { id } = req.params;
  const candidateId = Number(id);

  const candidate = await db.candidates.get(candidateId);
  if (!candidate) {
    return res(ctx.status(404), ctx.json({ message: "Candidate not found" }));
  }

  const job = candidate.jobId ? await db.jobs.get(candidate.jobId) : null;
  return res(ctx.status(200), ctx.json({ data: { ...candidate, job } }));
}

// ---------- GET /candidates/:id/timeline ----------
async function getCandidateTimeline(req, res, ctx) {
  const { id } = req.params;
  const candidateId = Number(id);
  const candidate = await db.candidates.get(candidateId);

  if (!candidate) {
    return res(ctx.status(404), ctx.json({ message: "Candidate not found" }));
  }

  const timeline = candidate.timeline || [];
  return res(ctx.status(200), ctx.json({ data: timeline }));
}

// ---------- POST /candidates ----------
async function createCandidate(req, res, ctx) {
  // if (randomFail(0.08)) {
  //   return res(ctx.status(500), ctx.json({ message: "Failed to create candidate (simulated error)" }));
  // }

  const body = await req.json();
  if (!body.name || !body.email) {
    return res(
      ctx.status(400),
      ctx.json({ message: "Name and email are required" })
    );
  }

  const now = new Date().toISOString();
  const candidate = {
    name: body.name,
    email: body.email,
    jobId: body.jobId || null,
    stage: body.stage || "applied",
    notes: body.notes || [],
    timeline: [
      {
        stage: body.stage || "applied",
        at: now,
        note: "Candidate created",
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  try {
    const id = await db.candidates.add(candidate);
    const created = await db.candidates.get(id);
    return res(ctx.status(201), ctx.json({ data: created }));
  } catch (e) {
    return res(ctx.status(500), ctx.json({ message: "DB error creating candidate" }));
  }
}

// ---------- PATCH /candidates/:id ----------
async function updateCandidate(req, res, ctx) {
  // if (randomFail(0.1)) {
  //   return res(ctx.status(500), ctx.json({ message: "Update failed (simulated error)" }));
  // }

  const { id } = req.params;
  const body = await req.json();
  const candidateId = Number(id);

  const existing = await db.candidates.get(candidateId);
  if (!existing) {
    return res(ctx.status(404), ctx.json({ message: "Candidate not found" }));
  }

  let updated = { ...existing, ...body, updatedAt: new Date().toISOString() };

  // ✅ Append timeline if stage changed
  if (body.stage && existing.stage !== body.stage) {
    const timeline = existing.timeline || [];
    timeline.push({
      stage: body.stage,
      at: new Date().toISOString(),
      note: body.note || "Stage updated",
    });
    updated = { ...updated, timeline };
  }

  try {
    await db.candidates.put(updated);
    return res(ctx.status(200), ctx.json({ data: updated }));
  } catch (e) {
    return res(ctx.status(500), ctx.json({ message: "DB error updating candidate" }));
  }
}

// ---------- DELETE /candidates/:id ----------
async function deleteCandidate(req, res, ctx) {
  // if (randomFail(0.05)) {
  //   return res(ctx.status(500), ctx.json({ message: "Delete failed (simulated error)" }));
  // }

  const { id } = req.params;
  const candidateId = Number(id);
  try {
    await db.candidates.delete(candidateId);
    return res(ctx.status(204));
  } catch (e) {
    return res(ctx.status(500), ctx.json({ message: "DB error deleting candidate" }));
  }
}

// ---------- Export handlers ----------
export const candidatesHandlers = [
  rest.get("/candidates", withLatency(getCandidates)),
  rest.get("/candidates/:id", withLatency(getCandidateById)),
  rest.get("/candidates/:id/timeline", withLatency(getCandidateTimeline)),
  rest.post("/candidates", withLatency(createCandidate)),
  rest.patch("/candidates/:id", withLatency(updateCandidate)),
  rest.delete("/candidates/:id", withLatency(deleteCandidate)),
];
