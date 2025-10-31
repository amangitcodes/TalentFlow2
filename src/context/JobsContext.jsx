// src/context/JobsContext.jsx
import React, { createContext, useReducer, useContext, useEffect } from "react";
import {
  fetchJobs as apiFetchJobs,
  createJob as apiCreateJob,
  patchJob as apiPatchJob,
  reorderJob as apiReorderJob,
} from "../services/jobsService";

// ---------- Contexts ----------
const JobsStateContext = createContext();
const JobsDispatchContext = createContext();

// ---------- Initial State ----------
const initialState = {
  items: [],
  meta: { total: 0, page: 1, pageSize: 10 },
  loading: false,
  error: null,
  filters: {
    search: "",
    status: "",
    company: "",
    jobType: "",
    location: "",
  },
};

// ---------- Reducer ----------
function jobsReducer(state, action) {
  switch (action.type) {
    case "LOADING":
      return { ...state, loading: action.payload ?? true, error: null };

    case "SET_JOBS":
      return {
        ...state,
        loading: false,
        items: action.payload.data,
        meta: action.payload.meta,
      };

    case "SET_ERROR":
      return { ...state, loading: false, error: action.payload };

    case "SET_FILTERS":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
        meta: { ...state.meta, page: 1 }, // reset to page 1 on filter change
      };

    case "ADD_JOB":
      return {
        ...state,
        items: [action.payload, ...state.items],
        meta: { ...state.meta, total: state.meta.total + 1 },
      };

    case "UPDATE_JOB":
      return {
        ...state,
        items: state.items.map((j) =>
          j.id === action.payload.id ? action.payload : j
        ),
      };

    case "SET_ITEMS":
      return { ...state, items: action.payload };

    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}

// ---------- Provider ----------
export function JobsProvider({ children }) {
  const [state, dispatch] = useReducer(jobsReducer, initialState);

  // Helper to load jobs
  const loadJobs = async () => {
    dispatch({ type: "LOADING" });
    try {
      const res = await apiFetchJobs({
        page: state.meta.page,
        pageSize: state.meta.pageSize,
        search: state.filters.search,
        status: state.filters.status,
        company: state.filters.company,
        jobType: state.filters.jobType,
        location: state.filters.location,
      });
      dispatch({ type: "SET_JOBS", payload: res });
    } catch (err) {
      dispatch({
        type: "SET_ERROR",
        payload: err.message || "Failed to fetch jobs",
      });
    } finally {
      dispatch({ type: "LOADING", payload: false });
    }
  };

  // Load jobs on mount
  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload jobs when filters or pagination change
  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.meta.page,
    state.meta.pageSize,
    state.filters.search,
    state.filters.status,
    state.filters.company,
    state.filters.jobType,
    state.filters.location,
  ]);

  return (
    <JobsStateContext.Provider value={state}>
      <JobsDispatchContext.Provider value={dispatch}>
        {children}
      </JobsDispatchContext.Provider>
    </JobsStateContext.Provider>
  );
}

// ---------- Hooks ----------
export function useJobsState() {
  const context = useContext(JobsStateContext);
  if (context === undefined) {
    throw new Error("useJobsState must be used within a JobsProvider");
  }
  return context;
}

export function useJobsDispatch() {
  const context = useContext(JobsDispatchContext);
  if (context === undefined) {
    throw new Error("useJobsDispatch must be used within a JobsProvider");
  }
  return context;
}

// ---------- Async Actions ----------
export async function createJob(dispatch, payload) {
  dispatch({ type: "LOADING" });
  try {
    const res = await apiCreateJob(payload);
    dispatch({ type: "ADD_JOB", payload: res });
    return res;
  } catch (err) {
    dispatch({
      type: "SET_ERROR",
      payload: err.message || "Create failed",
    });
    throw err;
  } finally {
    dispatch({ type: "LOADING", payload: false });
  }
}

export async function updateJob(dispatch, id, payload) {
  dispatch({ type: "LOADING" });
  try {
    const res = await apiPatchJob(id, payload);
    dispatch({ type: "UPDATE_JOB", payload: res });
    return res;
  } catch (err) {
    dispatch({
      type: "SET_ERROR",
      payload: err.message || "Update failed",
    });
    throw err;
  } finally {
    dispatch({ type: "LOADING", payload: false });
  }
}

/**
 * Reorder (optimistic update)
 */
export async function reorderJobsOptimistic(
  dispatch,
  jobId,
  fromIndex,
  toIndex,
  currentItems
) {
  const itemsCopy = Array.from(currentItems);
  const [moved] = itemsCopy.splice(fromIndex, 1);
  itemsCopy.splice(toIndex, 0, moved);

  const optimistic = itemsCopy.map((j, idx) => ({ ...j, order: idx }));
  dispatch({ type: "SET_ITEMS", payload: optimistic });

  try {
    await apiReorderJob(jobId, { fromOrder: fromIndex, toOrder: toIndex });
    return { success: true };
  } catch (err) {
    // rollback
    dispatch({ type: "SET_ITEMS", payload: currentItems });
    dispatch({
      type: "SET_ERROR",
      payload: err.message || "Reorder failed",
    });
    return { success: false, error: err };
  }
}
