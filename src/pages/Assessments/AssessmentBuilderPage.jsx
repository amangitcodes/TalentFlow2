import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAssessments } from "../../hooks/useAssessments";
import { useDropzone } from "react-dropzone";
import Loader from "../../components/common/Loader";

export default function AssessmentBuilderPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const {
    currentAssessment,
    loadAssessment,
    handleSaveAssessment,
    clearCurrentAssessment,
    isLoading,
  } = useAssessments();

  const [assessment, setAssessment] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [activeTab, setActiveTab] = useState("builder");

  // ✅ Top-level dropzone hook
  const { getRootProps, getInputProps } = useDropzone({
    onDrop: () => {},
    multiple: false,
    noClick: false,
  });

  const renderFileUploadPlaceholder = () => (
    <div
      {...getRootProps()}
      className="border-2 border-dashed border-[#B2DFDB] rounded-lg p-6 text-center text-[#006E58] bg-[#E6F4F4] cursor-pointer hover:bg-[#D2EFEB] transition"
    >
      <input {...getInputProps()} />
      <p className="text-sm font-medium">📎 Click to upload or drag & drop</p>
      <p className="text-xs text-gray-500 mt-1">PNG, JPG, PDF up to 10MB</p>
    </div>
  );

  useEffect(() => {
    const fetchData = async () => {
      if (jobId && jobId !== "new") await loadAssessment(jobId);
      else
        setAssessment({
          jobId: crypto.randomUUID(),
          title: "New Assessment",
          description: "",
          sections: [],
        });
    };
    fetchData();
    return () => clearCurrentAssessment();
  }, [jobId, loadAssessment, clearCurrentAssessment]);

  useEffect(() => {
    if (currentAssessment) setAssessment(currentAssessment);
  }, [currentAssessment]);

  const handleAddSection = () => {
    const newSection = {
      id: `section-${Date.now()}`,
      title: `Section ${assessment.sections.length + 1}`,
      questions: [],
    };
    setAssessment({
      ...assessment,
      sections: [...assessment.sections, newSection],
    });
    setSelectedSection(newSection.id);
  };

  const handleDeleteSection = (id) => {
    setAssessment({
      ...assessment,
      sections: assessment.sections.filter((s) => s.id !== id),
    });
    setSelectedSection(null);
  };

  const handleAddQuestion = (sectionId, type) => {
    const newQuestion = {
      id: `q-${Date.now()}`,
      type,
      text: "",
      required: false,
      options:
        type === "single-choice" || type === "multi-choice"
          ? ["Option 1", "Option 2"]
          : [],
      validation:
        type === "numeric"
          ? { min: 0, max: 100 }
          : type === "short-text" || type === "long-text"
          ? { minLength: 0, maxLength: 200 }
          : null,
      condition: null, // ✅ conditional logic field
    };
    setAssessment({
      ...assessment,
      sections: assessment.sections.map((s) =>
        s.id === sectionId
          ? { ...s, questions: [...s.questions, newQuestion] }
          : s
      ),
    });
  };

  const handleSave = async () => {
    if (!assessment) return;
    await handleSaveAssessment(jobId || assessment.jobId, assessment);
    navigate("/assessments");
  };

  if (isLoading && !assessment) return <Loader />;
  if (!assessment)
    return (
      <div className="text-center py-10 text-gray-600">
        Loading assessment...
      </div>
    );

  // 🔽 RENDER
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#006E58]">
          {jobId === "new" ? "Create Assessment" : "Edit Assessment"}
        </h2>
        <button
          onClick={() => navigate("/assessments")}
          className="bg-[#E6F4F4] text-[#006E58] border border-[#B2DFDB] px-4 py-2 rounded-md hover:bg-[#D2EFEB] transition"
        >
          Back
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-[#B2DFDB] pb-2">
        <button
          className={`pb-1 px-3 font-medium transition ${
            activeTab === "builder"
              ? "border-b-2 border-[#00A884] text-[#006E58]"
              : "text-gray-500 hover:text-[#006E58]"
          }`}
          onClick={() => setActiveTab("builder")}
        >
          Builder
        </button>
        <button
          className={`pb-1 px-3 font-medium transition ${
            activeTab === "preview"
              ? "border-b-2 border-[#00A884] text-[#006E58]"
              : "text-gray-500 hover:text-[#006E58]"
          }`}
          onClick={() => setActiveTab("preview")}
        >
          Live Preview
        </button>
      </div>

      {activeTab === "builder" ? (
        <>
          {/* Title */}
          <div className="bg-white shadow-sm rounded-lg p-5 border border-[#B2DFDB]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              value={assessment.title}
              onChange={(e) =>
                setAssessment({ ...assessment, title: e.target.value })
              }
              className="w-full border border-[#B2DFDB] rounded px-3 py-2 mb-3 focus:ring-2 focus:ring-[#00A884] outline-none"
            />
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={assessment.description}
              onChange={(e) =>
                setAssessment({ ...assessment, description: e.target.value })
              }
              rows={3}
              className="w-full border border-[#B2DFDB] rounded px-3 py-2 focus:ring-2 focus:ring-[#00A884] outline-none"
            />
          </div>

          {/* Sections */}
          <div className="bg-white shadow-sm rounded-lg p-5 border border-[#B2DFDB]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-[#006E58]">Sections</h3>
              <button
                onClick={handleAddSection}
                className="bg-[#00A884] text-white px-3 py-1.5 rounded-md hover:bg-[#00936F] transition"
              >
                + Add Section
              </button>
            </div>

            {assessment.sections.map((section) => (
              <div
                key={section.id}
                className={`p-4 border rounded-lg mb-3 cursor-pointer ${
                  selectedSection === section.id
                    ? "border-[#00A884] bg-[#E6F4F4]"
                    : "border-[#B2DFDB] hover:border-[#00A884]/50"
                }`}
                onClick={() => setSelectedSection(section.id)}
              >
                <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={section.title}
                    onChange={(e) => {
                      const updated = assessment.sections.map((s) =>
                        s.id === section.id
                          ? { ...s, title: e.target.value }
                          : s
                      );
                      setAssessment({ ...assessment, sections: updated });
                    }}
                    className="w-full font-medium bg-transparent border-none outline-none text-[#006E58]"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSection(section.id);
                    }}
                    className="text-red-500 hover:text-red-600"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Questions */}
          {selectedSection && (
            <div className="bg-white shadow-sm rounded-lg p-5 border border-[#B2DFDB]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-[#006E58]">
                  Questions
                </h3>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value)
                      handleAddQuestion(selectedSection, e.target.value);
                  }}
                  className="border border-[#B2DFDB] rounded px-3 py-1 focus:ring-2 focus:ring-[#00A884] outline-none"
                >
                  <option value="" disabled>
                    Add Question
                  </option>
                  <option value="single-choice">Single Choice</option>
                  <option value="multi-choice">Multi Choice</option>
                  <option value="short-text">Short Text</option>
                  <option value="long-text">Long Text</option>
                  <option value="numeric">Numeric</option>
                  <option value="file-upload">File Upload</option>
                </select>
              </div>

              {assessment.sections
                .find((s) => s.id === selectedSection)
                ?.questions.map((q, qi) => (
                  <div
                    key={q.id}
                    className="border border-[#B2DFDB] p-4 rounded-md mb-4 space-y-3 bg-white"
                  >
                    <div className="flex justify-between">
                      <span className="text-xs uppercase bg-[#E6F4F4] text-[#006E58] px-2 py-0.5 rounded">
                        {q.type.replace("-", " ")}
                      </span>

                      {/* ✅ Required toggle */}
                      <label className="text-sm text-[#006E58] flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={q.required}
                          onChange={(e) => {
                            const updatedSections = assessment.sections.map((s) =>
                              s.id === selectedSection
                                ? {
                                    ...s,
                                    questions: s.questions.map((x) =>
                                      x.id === q.id
                                        ? { ...x, required: e.target.checked }
                                        : x
                                    ),
                                  }
                                : s
                            );
                            setAssessment({
                              ...assessment,
                              sections: updatedSections,
                            });
                          }}
                        />
                        Required
                      </label>
                    </div>

                    <input
                      type="text"
                      value={q.text}
                      onChange={(e) => {
                        const updatedSections = assessment.sections.map((s) =>
                          s.id === selectedSection
                            ? {
                                ...s,
                                questions: s.questions.map((x) =>
                                  x.id === q.id
                                    ? { ...x, text: e.target.value }
                                    : x
                                ),
                              }
                            : s
                        );
                        setAssessment({
                          ...assessment,
                          sections: updatedSections,
                        });
                      }}
                      placeholder="Enter question text..."
                      className="w-full border-none outline-none text-gray-800 font-medium"
                    />

                    {/* Conditional logic */}
                    {(q.type === "single-choice" || q.type === "multi-choice") && (
                      <div className="space-y-2">
                        {q.options.map((opt, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center border-b border-gray-100 pb-1"
                          >
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const updatedSections = assessment.sections.map((s) =>
                                  s.id === selectedSection
                                    ? {
                                        ...s,
                                        questions: s.questions.map((x) =>
                                          x.id === q.id
                                            ? {
                                                ...x,
                                                options: x.options.map((o, idx) =>
                                                  idx === i ? e.target.value : o
                                                ),
                                              }
                                            : x
                                        ),
                                      }
                                    : s
                                );
                                setAssessment({
                                  ...assessment,
                                  sections: updatedSections,
                                });
                              }}
                              className="flex-1 border-none outline-none text-gray-700"
                            />

                            {/* ✅ Conditional select */}
                            <select
                              value={q.condition?.triggerOption === opt ? "next" : ""}
                              onChange={(e) => {
                                const condition =
                                  e.target.value === "next"
                                    ? { triggerOption: opt, showNext: true }
                                    : null;
                                const updatedSections = assessment.sections.map((s) =>
                                  s.id === selectedSection
                                    ? {
                                        ...s,
                                        questions: s.questions.map((x) =>
                                          x.id === q.id ? { ...x, condition } : x
                                        ),
                                      }
                                    : s
                                );
                                setAssessment({
                                  ...assessment,
                                  sections: updatedSections,
                                });
                              }}
                              className="ml-2 border border-[#B2DFDB] rounded text-xs"
                            >
                              <option value="">No Condition</option>
                              <option value="next">
                                If selected → Show next question
                              </option>
                            </select>

                            <button
                              onClick={() => {
                                const updatedSections = assessment.sections.map((s) =>
                                  s.id === selectedSection
                                    ? {
                                        ...s,
                                        questions: s.questions.map((x) =>
                                          x.id === q.id
                                            ? {
                                                ...x,
                                                options: x.options.filter(
                                                  (_, idx) => idx !== i
                                                ),
                                              }
                                            : x
                                        ),
                                      }
                                    : s
                                );
                                setAssessment({
                                  ...assessment,
                                  sections: updatedSections,
                                });
                              }}
                              className="text-red-500 hover:text-red-600 text-sm"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            const updatedSections = assessment.sections.map((s) =>
                              s.id === selectedSection
                                ? {
                                    ...s,
                                    questions: s.questions.map((x) =>
                                      x.id === q.id
                                        ? {
                                            ...x,
                                            options: [...x.options, "New option"],
                                          }
                                        : x
                                    ),
                                  }
                                : s
                            );
                            setAssessment({
                              ...assessment,
                              sections: updatedSections,
                            });
                          }}
                          className="text-[#00A884] text-sm font-medium hover:underline"
                        >
                          + Add Option
                        </button>
                      </div>
                    )}

                    {q.type === "file-upload" && renderFileUploadPlaceholder()}
                  </div>
                ))}
            </div>
          )}

          {/* Save */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="bg-[#00A884] text-white px-5 py-2 rounded-md hover:bg-[#00936F] transition"
            >
              Save Assessment
            </button>
          </div>
        </>
      ) : (
        /* 🔹 Preview Mode */
        <div className="space-y-4">
          {assessment.sections.map((section) => (
            <div key={section.id} className="space-y-3">
              <h3 className="text-lg font-semibold text-[#006E58]">
                {section.title}
              </h3>
              {section.questions.map((q) => (
                <div
                  key={q.id}
                  className="bg-white shadow-sm border border-[#B2DFDB] p-4 rounded-lg space-y-2"
                >
                  <p className="font-medium text-gray-800">
                    {q.text}
                    {q.required && <span className="text-red-500 ml-1">*</span>}
                  </p>
                  {(q.type === "short-text" || q.type === "long-text") && (
                    <input
                      type="text"
                      placeholder={q.type === "short-text" ? "Short text" : "Long text"}
                      className="w-full border border-[#B2DFDB] rounded px-3 py-2"
                      readOnly
                    />
                  )}
                  {(q.type === "single-choice" || q.type === "multi-choice") &&
                    q.options.map((opt, i) => (
                      <label
                        key={i}
                        className="flex items-center space-x-2 text-gray-700"
                      >
                        <input
                          type={
                            q.type === "single-choice" ? "radio" : "checkbox"
                          }
                          disabled
                          className="accent-[#00A884]"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  {q.type === "file-upload" && renderFileUploadPlaceholder()}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
