import React, { createContext, useContext, useReducer } from "react";

/* --------------------- Initial State --------------------- */
const initialState = {
  items: [],
  total: 0,
  loading: false,
  error: null,
};

/* --------------------- Reducer --------------------- */
function candidatesReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };

    case "SET_CANDIDATES":
      return {
        ...state,
        items: action.payload.data || action.payload || [],
        total: action.payload.total || (action.payload.data?.length ?? 0),
        loading: false,
        error: null,
      };

    case "ADD_CANDIDATE":
      return { ...state, items: [action.payload, ...state.items] };

    case "UPDATE_CANDIDATE":
      return {
        ...state,
        items: state.items.map((c) =>
          c.id === action.payload.id ? { ...c, ...action.payload } : c
        ),
      };

    case "REMOVE_CANDIDATE":
      return {
        ...state,
        items: state.items.filter((c) => c.id !== action.payload),
      };

    default:
      return state;
  }
}

/* --------------------- Contexts --------------------- */
const CandidatesStateContext = createContext();
const CandidatesDispatchContext = createContext();

/* --------------------- Provider --------------------- */
export function CandidatesProvider({ children }) {
  const [state, dispatch] = useReducer(candidatesReducer, initialState);
  return (
    <CandidatesStateContext.Provider value={state}>
      <CandidatesDispatchContext.Provider value={dispatch}>
        {children}
      </CandidatesDispatchContext.Provider>
    </CandidatesStateContext.Provider>
  );
}

/* --------------------- Hooks --------------------- */
export function useCandidatesState() {
  const context = useContext(CandidatesStateContext);
  if (context === undefined) {
    throw new Error("useCandidatesState must be used within CandidatesProvider");
  }
  return context;
}

export function useCandidatesDispatch() {
  const context = useContext(CandidatesDispatchContext);
  if (context === undefined) {
    throw new Error("useCandidatesDispatch must be used within CandidatesProvider");
  }
  return context;
}

/* --------------------- Action Helpers --------------------- */
export const setCandidates = (data) => ({
  type: "SET_CANDIDATES",
  payload: data,
});

export const addCandidate = (data) => ({
  type: "ADD_CANDIDATE",
  payload: data,
});

export const updateCandidate = (id, data) => ({
  type: "UPDATE_CANDIDATE",
  payload: { id, ...data },
});

export const removeCandidate = (id) => ({
  type: "REMOVE_CANDIDATE",
  payload: id,
});

export const setLoading = (value) => ({
  type: "SET_LOADING",
  payload: value,
});

export const setError = (message) => ({
  type: "SET_ERROR",
  payload: message,
});

export const loadCandidateById = (data) => ({
  type: "UPDATE_CANDIDATE",
  payload: data,
});
