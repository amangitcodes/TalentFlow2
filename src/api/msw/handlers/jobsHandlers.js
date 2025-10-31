// src/api/msw/handlers/jobsHandlers.js
import { rest } from "msw";
import db from "../../../data/db";
import { withLatency } from "../../../utils/mockUtils";

const PAGE_SIZE_DEFAULT = 10;

async function getJobs(req, res, ctx) {
  const url = new URL(req.url);
  const search = url.searchParams.get("search") || "";
  const status = url.searchParams.get("status") || "";
  const page = Number(url.searchParams.get("page") || "1");
  const pageSize = Number(url.searchParams.get("pageSize") || PAGE_SIZE_DEFAULT);

  let collection = await db.jobs.toArray();

  if (search) {
    const s = search.toLowerCase();
    collection = collection.filter(
      (j) =>
        j.title.toLowerCase().includes(s) ||
        j.company.toLowerCase().includes(s) ||
        j.location.toLowerCase().includes(s) ||
        (j.tags || []).some((t) => t.toLowerCase().includes(s))
    );
  }

  if (status) {
    collection = collection.filter((j) => j.status === status);
  }

  collection.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const total = collection.length;
  const start = (page - 1) * pageSize;
  const pageItems = collection.slice(start, start + pageSize);

  return res(
    ctx.status(200),
    ctx.json({
      data: pageItems,
      meta: { total, page, pageSize },
    })
  );
}

async function createJob(req, res, ctx) {
  const body = await req.json();
  if (!body.title) {
    return res(ctx.status(400), ctx.json({ message: "Title is required" }));
  }

  const maxOrder = (await db.jobs.orderBy("order").last())?.order ?? 0;
  const newJob = {
    title: body.title,
    company: body.company || "",
    description: body.description || "",
    location: body.location || "",
    jobType: body.jobType || "Full-time",
    status: body.status || "active",
    tags: body.tags || [],
    order: maxOrder + 1,
    createdAt: new Date().toISOString(),
  };

  const id = await db.jobs.add(newJob);
  const created = await db.jobs.get(id);
  return res(ctx.status(201), ctx.json(created));
}

async function patchJob(req, res, ctx) {
  const { id } = req.params;
  const body = await req.json();
  const jobId = Number(id);
  await db.jobs.update(jobId, body);
  const updated = await db.jobs.get(jobId);
  return res(ctx.status(200), ctx.json(updated));
}

export const jobsHandlers = [
  rest.get("/jobs", withLatency(getJobs)),
  rest.post("/jobs", withLatency(createJob)),
  rest.patch("/jobs/:id", withLatency(patchJob)),
];
