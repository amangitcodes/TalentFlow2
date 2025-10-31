// src/components/candidates/KanbanBoard.jsx
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Eye, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Loader from "../common/Loader";
import { useCandidates } from "../../hooks/useCandidates";
import { fetchCandidates } from "../../services/candidatesService";

const STAGES = ["applied", "screen", "tech", "Interview", "hired", "rejected"];
const THEME_COLOR = "#088F8F";

export default function KanbanBoard() {
  const { moveCandidateStage } = useCandidates();
  const navigate = useNavigate();

  const [allCandidates, setAllCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("");

  /* ✅ Fetch all candidates once */
  useEffect(() => {
    async function loadAllCandidates() {
      try {
        setLoading(true);
        const { data } = await fetchCandidates({ page: 1, pageSize: 10000 });
        setAllCandidates(data || []);
      } catch (err) {
        console.error("Failed to load candidates for Kanban:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAllCandidates();
  }, []);

  /* ✅ Apply search + filter locally */
  const filteredCandidates = useMemo(() => {
    let filtered = allCandidates;

    if (filterStage) {
      filtered = filtered.filter((c) => c.stage === filterStage);
    }

    if (search.trim()) {
      const term = search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          c.email.toLowerCase().includes(term)
      );
    }

    return filtered;
  }, [allCandidates, search, filterStage]);

  /* ✅ Group by stage (after filtering) */
  const grouped = useMemo(() => {
    const result = {};
    STAGES.forEach((stage) => {
      result[stage] = filteredCandidates.filter((c) => c.stage === stage);
    });
    return result;
  }, [filteredCandidates]);

  /* ✅ Handle drag and drop */
  const handleDragEnd = useCallback(
    async (result) => {
      const { source, destination, draggableId } = result;
      if (!destination || destination.droppableId === source.droppableId) return;

      const candidateId = Number(draggableId);
      const newStage = destination.droppableId;

      // Optimistic update
      setAllCandidates((prev) =>
        prev.map((c) =>
          c.id === candidateId ? { ...c, stage: newStage } : c
        )
      );

      try {
        await moveCandidateStage(candidateId, newStage);
      } catch (err) {
        console.error("Stage move failed:", err);
      }
    },
    [moveCandidateStage]
  );

  if (loading) return <Loader />;

  return (
    <div className="p-6 w-full overflow-hidden">
      {/* 🔍 Filter + Search Bar */}
      <div className="flex flex-wrap items-center justify-between mb-6 gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name or email..."
            className="border border-gray-300 rounded-md pl-9 pr-3 py-2 w-full focus:outline-none focus:ring-2"
            style={{
              focusRingColor: THEME_COLOR,
            }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Stage Filter */}
        <select
          className="border border-gray-300 p-2 rounded-md min-w-[180px] focus:ring-2"
          style={{
            focusRingColor: THEME_COLOR,
          }}
          value={filterStage}
          onChange={(e) => setFilterStage(e.target.value)}
        >
          <option value="">All Stages</option>
          {STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage.charAt(0).toUpperCase() + stage.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* 🧩 Kanban Columns */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div
          className="grid gap-5 w-full"
          style={{
            gridTemplateColumns: `repeat(${!filterStage ? STAGES.length : 1}, minmax(0, 1fr))`,
          }}
        >

          {STAGES.map((stage) =>
            !filterStage || filterStage === stage ? (
              <Droppable droppableId={stage} key={stage}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex flex-col border rounded-xl shadow-sm p-3 transition-all duration-200 ${
                      snapshot.isDraggingOver
                        ? "bg-emerald-50 border-emerald-400"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    {/* Header */}
                    <div className="flex justify-between items-center mb-3">
                      <h3
                        className="text-base font-semibold capitalize"
                        style={{ color: THEME_COLOR }}
                      >
                        {stage}
                      </h3>
                      <span className="text-xs text-gray-500 font-medium">
                        {grouped[stage]?.length || 0}
                      </span>
                    </div>

                    {/* Candidates */}
                    <div className="flex-1 space-y-2 overflow-y-auto min-h-[70vh] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                      {grouped[stage]?.map((candidate, index) => (
                        <Draggable
                          draggableId={`${candidate.id}`}
                          index={index}
                          key={candidate.id}
                        >
                          {(providedDraggable, snapshotDraggable) => (
                            <div
                              ref={providedDraggable.innerRef}
                              {...providedDraggable.draggableProps}
                              {...providedDraggable.dragHandleProps}
                              className={`bg-white border rounded-lg p-3 shadow-sm hover:shadow-md transition-all cursor-grab ${
                                snapshotDraggable.isDragging
                                  ? "bg-emerald-50 border-emerald-300 scale-[1.02]"
                                  : "border-gray-200"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="font-medium text-sm text-slate-700 truncate">
                                  {candidate.name}
                                </div>
                                <button
                                  onClick={() =>
                                    navigate(`/candidates/${candidate.id}`)
                                  }
                                  className="p-1.5 rounded-full transition"
                                  style={{
                                    color: THEME_COLOR,
                                    backgroundColor: "#E6F4F4",
                                  }}
                                  title="View details"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="text-xs text-slate-500 truncate">
                                {candidate.email}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            ) : null
          )}
        </div>
      </DragDropContext>
    </div>
  );
}
