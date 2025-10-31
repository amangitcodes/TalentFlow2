import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import db from "../../data/db";
import Loader from "../../components/common/Loader";

export default function JobDetails() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        await db.open();
        const id = Number(jobId);
        if (!id || isNaN(id)) {
          setJob(null);
          setLoading(false);
          return;
        }
        const jobData = await db.jobs.get(id);
        setJob(jobData || null);
      } catch (err) {
        console.error("Dexie load error:", err);
        setJob(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [jobId]);

if (loading) return <Loader />;

if (!job)
  return (
    <div className="text-center mt-10">
      <p className="text-lg text-gray-500 mb-3">Job not found</p>
      <Link
        to="/jobs"
        className="inline-block px-4 py-2 bg-[#00A884] text-white rounded-md shadow-md hover:bg-[#00936F] transition"
      >
        ← Back to Jobs
      </Link>
    </div>
  );

return (
  <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg border border-gray-200">
    <h2 className="text-3xl font-semibold text-gray-800 mb-2">
      {job.title}
    </h2>
    <div className="text-lg font-medium text-gray-700">
      {job.company}
    </div>
    <div className="text-sm text-gray-500 mt-1">
      {job.location} • {job.jobType}
    </div>

    <div className="mt-5 text-gray-700 leading-relaxed whitespace-pre-line">
      {job.description}
    </div>

    {job.tags && job.tags.length > 0 && (
      <div className="mt-6">
        <strong className="text-gray-800">Requirements:</strong>
        <div className="mt-3 flex flex-wrap gap-2">
          {job.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs bg-[#E6F4F4] text-[#006E58] px-3 py-1 rounded-full border border-[#B2DFDB]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    )}

    <div className="mt-6 text-sm text-gray-500">
      <div>Status: {job.status}</div>
      <div>Created: {new Date(job.createdAt).toLocaleString()}</div>
    </div>

    <Link
      to="/jobs"
      className="inline-block mt-8 px-5 py-2 bg-[#00A884] text-white rounded-md shadow-md hover:bg-[#00936F] transition"
    >
      ← Back to Jobs
    </Link>
  </div>
);
}
