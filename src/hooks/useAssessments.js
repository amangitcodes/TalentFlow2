// src/hooks/useAssessments.js
import { useCallback } from "react";
import { useAssessmentsContext } from "../context/AssessmentsContext"; // ✅ fixed path/name
import { useToast } from "./useToast";

/**
 * Custom hook to simplify interaction with AssessmentsContext.
 * Exposes unified methods for builder and candidate flows.
 */
export function useAssessments() {
  const context = useAssessmentsContext();

  // ✅ Safer error to catch missing provider
  if (!context) {
    throw new Error("useAssessments() must be used within an <AssessmentsProvider>");
  }

  const {
    assessments,
    currentAssessment,
    submissions,
    isLoading,
    error,
    fetchAssessments,
    fetchAssessment,
    saveAssessment,
    submitAssessment,
    fetchSubmissions,
    clearCurrentAssessment,
  } = context;

  const { showToast } = useToast();

  // 🧩 Load a single assessment by jobId
  const loadAssessment = useCallback(
    async (jobId) => {
      try {
        await fetchAssessment(jobId);
      } catch (err) {
        console.error(err);
        showToast("Failed to load assessment", "error");
      }
    },
    [fetchAssessment, showToast]
  );

  // 💾 Save or update assessment
  const handleSaveAssessment = useCallback(
    async (jobId, data) => {
      try {
        const saved = await saveAssessment(jobId, data);
        showToast("Assessment saved successfully!", "success");
        return saved;
      } catch (err) {
        console.error(err);
        showToast(err.message || "Failed to save assessment", "error");
        throw err;
      }
    },
    [saveAssessment, showToast]
  );

  // 🧠 Submit candidate response
  const handleSubmitAssessment = useCallback(
    async (jobId, answers) => {
      try {
        const submission = await submitAssessment(jobId, answers);
        showToast("Assessment submitted successfully!", "success");
        return submission;
      } catch (err) {
        console.error(err);
        showToast(err.message || "Failed to submit assessment", "error");
        throw err;
      }
    },
    [submitAssessment, showToast]
  );

  // 📋 Fetch all assessments for list view
  const loadAllAssessments = useCallback(async () => {
    try {
      await fetchAssessments();
    } catch (err) {
      console.error(err);
      showToast("Failed to load assessments list", "error");
    }
  }, [fetchAssessments, showToast]);

  // 📦 Fetch submissions for a specific job
  const loadSubmissions = useCallback(
    async (jobId) => {
      try {
        await fetchSubmissions(jobId);
      } catch (err) {
        console.error(err);
        showToast("Failed to load submissions", "error");
      }
    },
    [fetchSubmissions, showToast]
  );

  return {
    // state
    assessments,
    currentAssessment,
    submissions,
    isLoading,
    error,

    // methods
    loadAllAssessments,
    loadAssessment,
    handleSaveAssessment,
    handleSubmitAssessment,
    loadSubmissions,
    clearCurrentAssessment,
  };
}

export default useAssessments;
