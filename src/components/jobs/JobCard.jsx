import React from "react";
import { Link } from "react-router-dom";

export default function JobCard({ job, onEdit, onToggleClose }) {
return (
  <div className="p-4 bg-white border border-gray-200 rounded-md flex items-start justify-between hover:shadow-md transition">
    <div>
      {/* Job title and meta */}
      <div className="font-semibold text-black text-lg">{job.title}</div>

      {job.company && (
        <div className="text-sm text-gray-700">{job.company}</div>
      )}

      {(job.location || job.jobType || job.status) && (
        <div className="text-xs text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
          <span>{job.location}</span>
          {job.location && job.jobType && <span>•</span>}
          <span>{job.jobType}</span>
          {job.jobType && (
            <>
              <span>•</span>
              <span
                className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                  job.status === "active"
                    ? "bg-[#E6F4F4] text-[#006E58] border-[#B2DFDB]"
                    : "bg-red-50 text-red-600 border-red-200"
                }`}
              >
                {job.status === "active" ? "Active" : "Closed"}
              </span>
            </>
          )}
        </div>
      )}

      {/* Requirements */}
      {job.requirements && job.requirements.length > 0 && (
        <div className="mt-2 text-sm font-medium text-gray-700">
          Requirements:
        </div>
      )}

      <div className="mt-1 flex flex-wrap gap-1">
        {(job.requirements || job.tags || []).map((tag) => (
          <span
            key={tag}
            className="text-xs bg-[#E6F4F4] text-[#006E58] px-2 py-0.5 rounded-full border border-[#B2DFDB]"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>

    {/* Action buttons */}
    <div className="flex items-center gap-2 self-start">
      <Link
        to={`/jobs/${job.id}`}
        className="text-sm px-3 py-1 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition"
      >
        View
      </Link>
      <button
        className="text-sm px-3 py-1 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition"
        onClick={() => onEdit(job)}
      >
        Edit
      </button>
      <button
        className={`text-sm px-3 py-1 border rounded-md transition ${
          job.status === "active"
            ? "border-red-300 text-red-600 bg-red-50 hover:bg-red-100"
            : "border-[#B2DFDB] text-[#006E58] bg-[#E6F4F4] hover:bg-[#D8F0EC]"
        }`}
        onClick={() => onToggleClose(job)}
      >
        {job.status === "active" ? "Close" : "Open"}
      </button>
    </div>
  </div>
);

}
