import React, { useEffect, useState } from "react";
import { useCandidates } from "../../hooks/useCandidates";
import CandidateCard from "../../components/candidates/CandidateCard";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import KanbanBoard from "../../components/candidates/KanbanBoard";
import { Search } from "lucide-react";

const STAGES = ["applied", "screen", "tech", "Interview", "hired", "rejected"];

export default function CandidatesPage() {
  const { items: candidates, total, loading, loadCandidates } = useCandidates();

  const [view, setView] = useState("list");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(30);
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("");

  useEffect(() => {
    if (view === "list") {
      loadCandidates({ search, stage, page, pageSize });
    }
  }, [page, pageSize, search, stage, view, loadCandidates]);

  const maxPage = Math.max(1, Math.ceil((total || 0) / pageSize));
  const goToPage = (p) => setPage(Math.min(maxPage, Math.max(1, Number(p) || 1)));

  return (
    <div className="p-6 w-full space-y-5">
      {/* Header */}
      <div className="flex justify-between items-center">
      <h2 className="text-3xl font-bold" style={{ color: "#088F8F" }}>
        Candidates
      </h2>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setView("list")}
          className={`px-4 py-2 rounded-md border text-sm font-medium transition ${
            view === "list"
              ? "text-white border-0 hover:opacity-90"
              : "bg-white text-[##088F8F] border-gray-300 hover:bg-teal-50"
          }`}
          style={
            view === "list"
              ? { backgroundColor: "#088F8F" }
              : { color: "#088F8F" }
          }
        >
          List View
        </button>

        <button
          onClick={() => setView("kanban")}
          className={`px-4 py-2 rounded-md border text-sm font-medium transition ${
            view === "kanban"
              ? "text-white border-0 hover:opacity-90"
              : "bg-white text-[##088F8F] border-gray-300 hover:bg-teal-50"
          }`}
          style={
            view === "kanban"
              ? { backgroundColor: "#088F8F" }
              : { color: "#088F8F" }
          }
        >
          Kanban View
        </button>
      </div>
    </div>


      {/* Loader */}
      {loading && <Loader />}

      {/* List View */}
      {!loading && view === "list" && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between mb-6 gap-3">
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or email..."
                className="border border-gray-300 rounded-md pl-9 pr-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-400"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="border border-gray-300 p-2 rounded-md min-w-[180px] focus:ring-2 focus:ring-sky-400"
              value={stage}
              onChange={(e) => setStage(e.target.value)}
            >
              <option value="">All Stages</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Candidate Cards */}
          {candidates.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {candidates.map((candidate) => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))}
            </div>
          ) : (
            <div className="text-gray-500 text-center py-10">
              No candidates found.
            </div>
          )}

          {/* Pagination */}
          <div className="pt-4 flex justify-center">
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              onChange={goToPage}
            />
          </div>
        </>
      )}

      {/* Kanban View */}
      {!loading && view === "kanban" && <KanbanBoard />}
    </div>
  );
}
