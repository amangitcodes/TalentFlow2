// src/components/assessments/AssessmentForm.jsx
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useAssessments } from "../../hooks/useAssessments";
import { Loader2 } from "lucide-react";

export default function AssessmentForm({ jobId, assessment }) {
  const { handleSubmitAssessment, isLoading } = useAssessments();
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (!assessment)
    return (
      <p className="text-gray-500 text-center mt-10">
        No assessment available.
      </p>
    );

  const { title, description, sections = [] } = assessment;

  // Handle change
  const handleChange = (q, value) => {
    setAnswers((prev) => ({
      ...prev,
      [q.name || q.id]: value,
    }));
  };

  // Validate required fields
  const validate = () => {
    for (const section of sections) {
      for (const q of section.questions || []) {
        if (q.required && !answers[q.name || q.id]) {
          alert(`Please answer: "${q.label || q.text}"`);
          return false;
        }
      }
    }
    return true;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await handleSubmitAssessment(jobId, { answers });
      setAnswers({});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 max-w-3xl mx-auto space-y-8 bg-white rounded-xl shadow-sm border border-gray-200"
    >
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
        {description && (
          <p className="text-gray-600 text-sm mt-1">{description}</p>
        )}
      </div>

      {/* Sections */}
      {sections.length === 0 ? (
        <p className="text-gray-500 italic text-center">
          This assessment has no questions yet.
        </p>
      ) : (
        sections.map((section, idx) => (
          <Card
            key={section.id || idx}
            className="border border-gray-200 rounded-lg shadow-sm"
          >
            <CardContent className="p-6 space-y-5">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {section.title}
                </h3>
                {section.description && (
                  <p className="text-gray-500 text-sm mt-1">
                    {section.description}
                  </p>
                )}
              </div>

              <div className="space-y-5">
                {section.questions?.length ? (
                  section.questions.map((q, qIdx) => (
                    <div key={q.id || qIdx} className="space-y-2">
                      <label className="block text-sm font-medium text-gray-800">
                        {q.label || q.text}
                        {q.required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </label>

                      {renderQuestionInput(q, answers, handleChange)}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm italic">
                    No questions in this section.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}

      {/* Submit Button */}
      <div className="flex justify-center pt-4">
        <Button
          type="submit"
          disabled={submitting || isLoading}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-md transition"
        >
          {submitting || isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" /> Submitting...
            </>
          ) : (
            "Submit Assessment"
          )}
        </Button>
      </div>
    </form>
  );
}

/* Render Question Inputs */
function renderQuestionInput(q, answers, handleChange) {
  const value = answers[q.name || q.id] || "";

  switch (q.type) {
    case "short_text":
      return (
        <Input
          value={value}
          onChange={(e) => handleChange(q, e.target.value)}
          placeholder="Your answer"
          className="border-gray-300 focus:ring-emerald-500"
        />
      );

    case "long_text":
      return (
        <Textarea
          value={value}
          onChange={(e) => handleChange(q, e.target.value)}
          placeholder="Type your response..."
          className="border-gray-300 focus:ring-emerald-500"
        />
      );

    case "numeric":
      return (
        <Input
          type="number"
          value={value}
          onChange={(e) => handleChange(q, e.target.value)}
          placeholder="Enter number"
          className="border-gray-300 focus:ring-emerald-500"
        />
      );

    case "single_choice":
      return (
        <div className="space-y-1">
          {q.choices?.map((opt, i) => (
            <label key={i} className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="radio"
                name={q.name || q.id}
                checked={value === opt.value}
                onChange={() => handleChange(q, opt.value)}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              {opt.label || opt.value}
            </label>
          ))}
        </div>
      );

    case "multi_choice":
      const selected = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-1">
          {q.choices?.map((opt, i) => (
            <label key={i} className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={selected.includes(opt.value)}
                onChange={(e) => {
                  const newSelected = e.target.checked
                    ? [...selected, opt.value]
                    : selected.filter((v) => v !== opt.value);
                  handleChange(q, newSelected);
                }}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              {opt.label || opt.value}
            </label>
          ))}
        </div>
      );

    case "file":
      return (
        <Input
          type="file"
          onChange={(e) => handleChange(q, e.target.files[0])}
          className="border-gray-300 focus:ring-emerald-500"
        />
      );

    default:
      return (
        <Input
          value={value}
          onChange={(e) => handleChange(q, e.target.value)}
          placeholder="Your answer"
          className="border-gray-300 focus:ring-emerald-500"
        />
      );
  }
}
