import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAssessments } from "../../hooks/useAssessments";
import Loader from "../../components/common/Loader";

export default function AssessmentPreviewPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const {
    currentAssessment,
    loadAssessment,
    handleSubmitAssessment,
    clearCurrentAssessment,
    isLoading,
  } = useAssessments();

  const [responses, setResponses] = useState({});

  useEffect(() => {
    if (jobId) loadAssessment(jobId);
    return () => clearCurrentAssessment();
  }, [jobId, loadAssessment, clearCurrentAssessment]);

  const handleResponseChange = (questionId, value) => {
    setResponses((prev) => ({ ...prev, [questionId]: value }));
  };

  const validateForm = () => {
    if (!currentAssessment) return true;
    for (const section of currentAssessment.sections || []) {
      for (const q of section.questions || []) {
        const value = responses[q.id];
        if (q.required && (value === undefined || value === "")) return false;
        if (q.validation) {
          if (q.validation.minLength && value?.length < q.validation.minLength)
            return false;
          if (q.validation.maxLength && value?.length > q.validation.maxLength)
            return false;
          if (q.validation.min && Number(value) < q.validation.min) return false;
          if (q.validation.max && Number(value) > q.validation.max) return false;
        }
      }
    }
    return true;
  };

  const handleSaveDraft = async () => {
    localStorage.setItem(
      `assessment-draft-${jobId}`,
      JSON.stringify(responses)
    );
    alert("Draft saved locally!");
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      alert("Please fill all required fields correctly.");
      return;
    }
    await handleSubmitAssessment(jobId, responses);
    navigate("/assessments");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader />
      </div>
    );
  }

  if (!currentAssessment) {
    return (
      <div className="p-10 text-center text-gray-500">
        No assessment found for this job.
      </div>
    );
  }

  const { title, description, jobTitle, location, jobType, sections = [] } =
    currentAssessment;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#006E58]">
          {title || `Assessment for job-${jobId}`}
        </h1>
        <p className="text-sm text-gray-600">
          {jobTitle && `${jobTitle} • `}
          {location && `${location} • `}
          {jobType}
        </p>
        {description && (
          <p className="mt-2 text-gray-700 text-sm leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Sections */}
      {sections.map((section, sectionIndex) => (
        <div
          key={section.id}
          className="bg-white rounded-xl shadow-sm border border-[#B2DFDB] p-6"
        >
          <h2 className="text-xl font-semibold text-[#006E58] mb-4">
            {sectionIndex + 1}. {section.title}
          </h2>

          <div className="space-y-6">
            {section.questions?.map((q, qIndex) => (
              <div
                key={q.id}
                className="border-b border-[#E6F4F4] pb-4 last:border-b-0"
              >
                {/* Question Text */}
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  {qIndex + 1}.{" "}
                  {q.text || q.question || "(Untitled question)"}
                  {q.required && <span className="text-red-500 ml-1">*</span>}
                  {q.important && (
                    <span
                      className="ml-2 text-yellow-500"
                      title="Marked as important"
                    >
                      ★
                    </span>
                  )}
                </label>

                {/* Question Types */}
                {q.type === "single-choice" && q.options && (
                  <div className="space-y-2">
                    {q.options.map((opt, i) => (
                      <label key={i} className="flex items-center">
                        <input
                          type="radio"
                          name={q.id}
                          value={opt}
                          checked={responses[q.id] === opt}
                          onChange={(e) =>
                            handleResponseChange(q.id, e.target.value)
                          }
                          className="mr-2 accent-[#00A884]"
                        />
                        <span className="text-gray-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === "multi-choice" && q.options && (
                  <div className="space-y-2">
                    {q.options.map((opt, i) => (
                      <label key={i} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={
                            Array.isArray(responses[q.id]) &&
                            responses[q.id].includes(opt)
                          }
                          onChange={(e) => {
                            const prev = responses[q.id] || [];
                            const updated = e.target.checked
                              ? [...prev, opt]
                              : prev.filter((x) => x !== opt);
                            handleResponseChange(q.id, updated);
                          }}
                          className="mr-2 accent-[#00A884]"
                        />
                        <span className="text-gray-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === "short-text" && (
                  <input
                    type="text"
                    value={responses[q.id] || ""}
                    onChange={(e) =>
                      handleResponseChange(q.id, e.target.value)
                    }
                    className="w-full border border-[#B2DFDB] rounded-md px-3 py-2 focus:ring-2 focus:ring-[#00A884] outline-none"
                    placeholder="Enter your answer..."
                  />
                )}

                {q.type === "long-text" && (
                  <textarea
                    rows={4}
                    value={responses[q.id] || ""}
                    onChange={(e) =>
                      handleResponseChange(q.id, e.target.value)
                    }
                    className="w-full border border-[#B2DFDB] rounded-md px-3 py-2 focus:ring-2 focus:ring-[#00A884] outline-none"
                    placeholder="Enter your answer..."
                  />
                )}

                {q.type === "numeric" && (
                  <input
                    type="number"
                    value={responses[q.id] || ""}
                    min={q.validation?.min}
                    max={q.validation?.max}
                    onChange={(e) =>
                      handleResponseChange(q.id, e.target.value)
                    }
                    className="w-full border border-[#B2DFDB] rounded-md px-3 py-2 focus:ring-2 focus:ring-[#00A884] outline-none"
                    placeholder="Enter a number..."
                  />
                )}

                {q.type === "file-upload" && (
                  <div className="border-2 border-dashed border-[#B2DFDB] rounded-md p-6 text-center text-sm text-[#006E58] bg-[#E6F4F4]">
                    <p>📎 Click to upload or drag & drop a file (placeholder)</p>
                  </div>
                )}

                {/* Validation Info */}
                {q.validation && (
                  <p className="text-xs text-gray-500 mt-1">
                    {q.validation.minLength &&
                      `Min Length: ${q.validation.minLength} `}
                    {q.validation.maxLength &&
                      `Max Length: ${q.validation.maxLength} `}
                    {q.validation.min && `Min Value: ${q.validation.min} `}
                    {q.validation.max && `Max Value: ${q.validation.max}`}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Footer */}
      <div className="flex justify-between items-center border-t border-[#B2DFDB] pt-6">
        <p className="text-sm text-gray-500">
          All required questions must be answered before submission.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleSaveDraft}
            className="px-4 py-2 bg-[#E6F4F4] text-[#006E58] border border-[#B2DFDB] rounded-md hover:bg-[#D2EFEB] transition"
          >
            Save Draft
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-[#00A884] text-white rounded-md hover:bg-[#00936F] transition"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
