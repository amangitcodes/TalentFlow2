import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAssessments } from "../../hooks/useAssessments";
import { Plus } from "lucide-react";
import Loader from "../../components/common/Loader";

export default function AssessmentsPage() {
  const navigate = useNavigate();
  const { assessments, loadAllAssessments, isLoading } = useAssessments();

  useEffect(() => {
    loadAllAssessments();
  }, [loadAllAssessments]);

  const handleDelete = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this assessment?")) return;
    try {
      const dbModule = await import("../../data/db");
      const db = dbModule.default;
      await db.assessments.where("jobId").equals(jobId).delete();
      await loadAllAssessments();
    } catch (err) {
      console.error("Failed to delete assessment:", err);
      alert("Error deleting assessment");
    }
  };

  if (isLoading) return <Loader />;

return (
  <div className="p-6 max-w-6xl mx-auto">
    {/* Header */}
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-3xl font-bold text-[#006E58]">Assessments</h2>
      <button
        onClick={() => navigate("/assessments/builder/new")}
        className="bg-[#00A884] text-white flex items-center gap-2 px-4 py-2 rounded-md hover:bg-[#00936F] transition-colors shadow-md"
      >
        <Plus size={18} /> New Assessment
      </button>
    </div>

    {/* Assessment List */}
    <div className="space-y-4">
      {assessments && assessments.length > 0 ? (
        assessments.map((a) => (
          <div
            key={a.jobId}
            className="border border-gray-200 rounded-lg p-5 bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
              {/* Left Section */}
              <div>
                <h2 className="text-lg font-semibold text-black mb-1">
                  {a.title || `Assessment for job-${a.jobId}`}
                </h2>
                <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                  {a.company && <span>{a.company}</span>}
                  {a.location && <span>• {a.location}</span>}
                  {a.jobType && <span>• {a.jobType}</span>}
                </div>

                {a.description && (
                  <p className="mt-2 text-sm text-gray-500 max-w-2xl">
                    {a.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  {a.sections?.length > 0 && (
                    <span className="bg-[#E6F4F4] text-[#006E58] px-2 py-0.5 rounded-full font-medium border border-[#B2DFDB]">
                      {a.sections.length} Sections
                    </span>
                  )}
                  {a.sections && (
                    <span className="text-gray-600">
                      Total Questions:{" "}
                      {a.sections.reduce(
                        (sum, s) => sum + (s.questions?.length || 0),
                        0
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Section (Buttons) */}
              <div className="flex items-center gap-2 sm:ml-4">
                <button
                  onClick={() => navigate(`/assessments/preview/${a.jobId}`)}
                  className="border border-[#00A884] text-[#006E58] px-3 py-1.5 rounded-md hover:bg-[#E6F4F4] text-sm font-medium transition"
                >
                  Preview
                </button>
                <button
                  onClick={() => navigate(`/assessments/builder/${a.jobId}`)}
                  className="border border-gray-400 text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-50 text-sm font-medium transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(a.jobId)}
                  className="border border-red-400 text-red-600 px-3 py-1.5 rounded-md hover:bg-red-50 text-sm font-medium transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="p-8 text-center text-gray-500 border border-gray-200 bg-white rounded-md">
          No assessments found.
        </div>
      )}
    </div>
  </div>
);

}
