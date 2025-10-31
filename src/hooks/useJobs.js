// src/hooks/useJobs.js
import {
  useJobsState,
  useJobsDispatch,
  createJob,
  updateJob,
  reorderJobsOptimistic,
} from "../context/JobsContext";

/**
 * useJobs
 * Custom hook to access job state + actions.
 * Supports extended filters: search, status, company, jobType, location.
 */
export function useJobs() {
  const state = useJobsState();
  const dispatch = useJobsDispatch();

  // Update filters conveniently from components
  function setFilter(key, value) {
    dispatch({
      type: "SET_FILTERS",
      payload: { [key]: value },
    });
  }

  function clearFilters() {
    dispatch({
      type: "SET_FILTERS",
      payload: {
        search: "",
        status: "",
        company: "",
        jobType: "",
        location: "",
      },
    });
  }

  return {
    ...state,
    createJob: (payload) => createJob(dispatch, payload),
    updateJob: (id, payload) => updateJob(dispatch, id, payload),
    reorderOptimistic: (jobId, fromIndex, toIndex, currentItems) =>
      reorderJobsOptimistic(dispatch, jobId, fromIndex, toIndex, currentItems),
    setFilter,
    clearFilters,
  };
}
