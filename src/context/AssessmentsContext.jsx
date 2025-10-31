// src/context/AssessmentsContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import assessmentsService from "../services/assessmentsService";

// Create the context
const AssessmentsContext = createContext();

// Provider component
export const AssessmentsProvider = ({ children }) => {
  const [assessments, setAssessments] = useState([]); // all assessments
  const [currentAssessment, setCurrentAssessment] = useState(null); // current job’s assessment
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔹 Fetch all assessments
  const fetchAssessments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await assessmentsService.listAssessments();
      setAssessments(data || []);
    } catch (err) {
      console.error("Failed to fetch assessments:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 🔹 Get all submissions for a given job
  const fetchSubmissions = useCallback(async (jobId) => {
    if (!jobId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await assessmentsService.listSubmissions(jobId);
      setSubmissions(data || []);
    } catch (err) {
      console.error("Fetch submissions failed:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 🔹 Fetch one assessment by jobId
  const fetchAssessment = useCallback(
    async (jobId) => {
      if (!jobId) {
        setCurrentAssessment(null);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const data = await assessmentsService.getAssessment(jobId);
        setCurrentAssessment(data || null);
      } catch (err) {
        console.error("Failed to fetch assessment:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // 🔹 Save or update an assessment for a job
  const saveAssessment = useCallback(
    async (jobId, assessmentObj) => {
      if (!jobId || !assessmentObj) return;
      setIsLoading(true);
      setError(null);
      try {
        const saved = await assessmentsService.saveAssessment(jobId, assessmentObj);
        setCurrentAssessment(saved);
        // refresh list without blocking UI
        fetchAssessments();
        return saved;
      } catch (err) {
        console.error("Save assessment failed:", err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchAssessments]
  );

  // 🔹 Submit an assessment response
  const submitAssessment = useCallback(
    async (jobId, response) => {
      if (!jobId || !response) return;
      setIsLoading(true);
      setError(null);
      try {
        const result = await assessmentsService.submitAssessment(jobId, response);
        // refresh submissions after submit
        await fetchSubmissions(jobId);
        return result;
      } catch (err) {
        console.error("Submit assessment failed:", err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchSubmissions] // ✅ added dependency
  );

  // 🔹 Clear current assessment (e.g. on builder exit)
  const clearCurrentAssessment = useCallback(() => {
    setCurrentAssessment(null);
    setSubmissions([]);
  }, []);

  // Initial load (fetch all assessments)
  useEffect(() => {
    fetchAssessments();
  }, [fetchAssessments]);

  // ✅ Context value
  const contextValue = {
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
  };

  return (
    <AssessmentsContext.Provider value={contextValue}>
      {children}
    </AssessmentsContext.Provider>
  );
};

// Hook to consume context safely
export const useAssessmentsContext = () => useContext(AssessmentsContext);
