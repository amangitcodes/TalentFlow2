import React, { useState, useEffect, useCallback } from "react";

import {
useCandidatesState,
useCandidatesDispatch,
setCandidates,
addCandidate,
updateCandidate,
removeCandidate,
loadCandidateById,
setLoading,
setError,
} from "../context/CandidatesContext.jsx";

import {
fetchCandidates,
fetchCandidateById,
createCandidate,
patchCandidate,
deleteCandidate,
fetchCandidateTimeline,
getCachedCandidates,
} from "../services/candidatesService.js";

import { useToast } from "./useToast.js";


export function useCandidates() {
const state = useCandidatesState();
const dispatch = useCandidatesDispatch();
const toast = useToast();

const [search, setSearch] = useState("");
const [stage, setStage] = useState("");
const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(50); // ✅ show 50 per page

/* --------------------- Load Candidates --------------------- */
const loadCandidates = useCallback(
async (params = {}) => {
dispatch(setLoading(true));
try {
const query = {
search: params.search ?? search,
stage: params.stage ?? stage,
page: params.page ?? page,
pageSize: params.pageSize ?? pageSize,
};

    const res = await fetchCandidates(query);
    // Expect API to return { data: [], total: number }
    if (res.data && res.total !== undefined) {
      dispatch(setCandidates(res));
    } else {
      // fallback if API returns plain array
      dispatch(setCandidates({ data: res, total: res.length }));
    }
  } catch (err) {
    console.warn("Fetch failed, loading from cache:", err);
    const cached = await getCachedCandidates();
    dispatch(setCandidates({ data: cached, total: cached.length }));
    dispatch(setError(err.message));
  } finally {
    dispatch(setLoading(false));
  }
},
[dispatch, search, stage, page, pageSize]

);

/* --------------------- Load Single Candidate --------------------- */
const loadCandidate = useCallback(
async (id) => {
try {
const data = await fetchCandidateById(id);
dispatch(loadCandidateById(dispatch, data));
return data;
} catch (err) {
toast.error(err.message);
}
},
[dispatch, toast]
);

/* --------------------- Create Candidate --------------------- */
const createNewCandidate = useCallback(
async (payload) => {
try {
const data = await createCandidate(payload);
dispatch(addCandidate(dispatch, data));
toast.success("Candidate added");
} catch (err) {
toast.error(err.message);
}
},
[dispatch, toast]
);

/* --------------------- Update Candidate --------------------- */
const updateExistingCandidate = useCallback(
async (id, payload) => {
try {
const data = await patchCandidate(id, payload);
dispatch(updateCandidate(dispatch, id, data));
toast.success("Candidate updated");
} catch (err) {
toast.error(err.message);
}
},
[dispatch, toast]
);

/* --------------------- Move Candidate Stage (Kanban) --------------------- */
const moveCandidateStage = useCallback(
async (id, newStage) => {
const existing = state.items.find((c) => c.id === id);
if (!existing) return;

  const prevStage = existing.stage;
  dispatch({ type: "UPDATE_CANDIDATE", payload: { ...existing, stage: newStage } });

  try {
    await patchCandidate(id, { stage: newStage, note: "Moved via Kanban" });
  } catch (err) {
    dispatch({ type: "UPDATE_CANDIDATE", payload: { ...existing, stage: prevStage } });
    toast.error("Failed to move stage");
  }
},
[dispatch, state.items, toast]
);

/* --------------------- Delete Candidate --------------------- */
const removeExistingCandidate = useCallback(
async (id) => {
try {
await deleteCandidate(id);
dispatch(removeCandidate(dispatch, id));
toast.success("Candidate removed");
} catch (err) {
toast.error(err.message);
}
},
[dispatch, toast]
);

/* --------------------- Fetch Timeline --------------------- */
const loadCandidateTimeline = useCallback(
async (id) => {
try {
return await fetchCandidateTimeline(id);
} catch (err) {
toast.error(err.message);
return [];
}
},
[toast]
);

/* --------------------- Initial Load & Pagination --------------------- */
useEffect(() => {
loadCandidates({ page, pageSize, search, stage });
}, [page, pageSize, search, stage, loadCandidates]);

return {
...state,
search,
setSearch,
stage,
setStage,
page,
setPage,
pageSize,
setPageSize,
loadCandidates,
loadCandidate,
createCandidate: createNewCandidate,
updateCandidate: updateExistingCandidate,
removeCandidate: removeExistingCandidate,
moveCandidateStage,
loadCandidateTimeline,
};
}
