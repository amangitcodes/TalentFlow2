import React, { memo } from "react";
import { format } from "date-fns";
import { Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCandidatesDispatch } from "../../context/CandidatesContext";

const stageColors = {
  applied: "bg-blue-100 text-blue-700",
  screen: "bg-yellow-100 text-yellow-700",
  tech: "bg-purple-100 text-purple-700",
  Interview: "bg-green-100 text-green-700",
  hired: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

const CandidateCard = memo(function CandidateCard({ candidate, onDelete }) {
  const navigate = useNavigate();
  const dispatch = useCandidatesDispatch();

  const {
    id,
    name,
    email,
    appliedRole,
    company,
    createdAt,
    skills = [],
    bio,
    stage = "applied", // default stage
  } = candidate;

  const appliedDate = createdAt
    ? format(new Date(createdAt), "MM/dd/yyyy")
    : "Unknown";

  const handleView = (e) => {
    e.stopPropagation();
    navigate(`/candidates/${id}`);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(candidate);
  };

  // ✅ Click on stage badge → filters candidates by that stage
  const handleStageClick = (e) => {
    e.stopPropagation();
    dispatch({ type: "SET_FILTERS", payload: { stage } });
  };

  return (
    <div className="border border-gray-300 rounded-lg bg-white p-4 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between min-h-[220px]">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-gray-900 font-semibold text-base">{name}</h3>
          <p className="text-sm text-gray-600 truncate">{email}</p>

          {/* Role + Company */}
          <p className="text-sm text-blue-700 font-medium mt-1">
            {appliedRole}{" "}
            {company && (
              <span className="text-gray-600 font-normal">@ {company}</span>
            )}
          </p>

          {/* Applied date */}
          <p className="text-xs text-gray-500 mt-0.5">Applied: {appliedDate}</p>
        </div>

        {/* ✅ Clickable Stage Badge */}
        <button
          onClick={handleStageClick}
          className={`text-xs font-medium px-3 py-1 rounded-full capitalize cursor-pointer border border-transparent hover:border-gray-300 ${stageColors[stage] || "bg-gray-100 text-gray-600"}`}
          title={`Filter by ${stage}`}
        >
          {stage}
        </button>
      </div>

      {/* Skills */}
      {skills?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {skills.slice(0, 2).map((skill) => (
            <span
              key={skill}
              className="text-xs bg-gray-100 border border-gray-200 px-2 py-1 rounded-md text-gray-700"
            >
              {skill}
            </span>
          ))}
          {skills.length > 2 && (
            <span className="text-xs text-gray-500">
              +{skills.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Bio / Summary */}
      {bio && (
        <p className="text-sm text-gray-500 mt-2 line-clamp-2">{bio}</p>
      )}

      {/* Actions */}
      <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-100">
        <button
          onClick={handleView}
          className="flex items-center gap-1 text-green-700 border border-green-500 rounded-md px-3 py-1 text-sm hover:bg-green-50"
        >
          <Eye size={14} />
          View
        </button>
      </div>
    </div>
  );
});

export default CandidateCard;
