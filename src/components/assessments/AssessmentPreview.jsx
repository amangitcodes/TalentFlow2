import React from "react";
import { CheckCircle } from "lucide-react";

export default function AssessmentPreview({ assessment }) {
  if (!assessment) {
    return (
      <p className="text-center text-gray-500 mt-10">
        No assessment data found.
      </p>
    );
  }

  const { title, description, sections = [] } = assessment;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-semibold text-gray-800">{title}</h2>
        {description && (
          <p className="text-gray-600 text-sm">{description}</p>
        )}
      </div>

      <div className="border-t border-gray-200 my-4" />

      {/* Sections */}
      {sections.length === 0 ? (
        <p className="text-gray-500 text-center italic">
          No sections added yet.
        </p>
      ) : (
        sections.map((section, index) => (
          <div
            key={section.id || index}
            className="border border-gray-100 bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div>
              <h3 className="text-lg font-semibold text-green-700">
                {section.title || `Section ${index + 1}`}
              </h3>
              {section.description && (
                <p className="text-gray-600 text-sm mt-1">
                  {section.description}
                </p>
              )}
            </div>

            <div className="space-y-4 mt-4">
              {section.questions && section.questions.length > 0 ? (
                section.questions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="p-4 rounded-xl border border-gray-200 bg-gray-50 hover:bg-green-50/50 transition-colors duration-150"
                  >
                    <div className="flex items-center justify-between flex-wrap">
                      <span className="font-medium text-gray-800">
                        Q{idx + 1}. {q.label}
                      </span>
                      {q.required && (
                        <span className="text-xs text-red-500 font-semibold ml-2">
                          * Required
                        </span>
                      )}
                    </div>

                    <div className="text-sm text-gray-600 mt-1">
                      Type:{" "}
                      <span className="font-mono text-gray-800 bg-green-100 text-green-800 px-2 py-0.5 rounded">
                        {formatType(q.type)}
                      </span>
                    </div>

                    {q.choices && q.choices.length > 0 && (
                      <ul className="mt-2 list-disc list-inside text-gray-700 text-sm">
                        {q.choices.map((c, i) => (
                          <li key={i}>{c.label || c.value}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm italic">
                  No questions in this section.
                </p>
              )}
            </div>
          </div>
        ))
      )}

      {sections.length > 0 && (
        <div className="flex justify-center pt-4">
          <div className="flex items-center gap-2 text-green-700 font-medium">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Assessment preview complete
          </div>
        </div>
      )}
    </div>
  );
}

/** Helper: Format question type names */
function formatType(type) {
  switch (type) {
    case "short_text":
      return "Short Text";
    case "long_text":
      return "Long Text";
    case "single_choice":
      return "Single Choice";
    case "multi_choice":
      return "Multiple Choice";
    case "numeric":
      return "Numeric";
    case "file":
      return "File Upload";
    default:
      return "Unknown";
  }
}
