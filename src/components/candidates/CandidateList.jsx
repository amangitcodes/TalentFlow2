import React, { useState, useEffect, useMemo } from "react";
import CandidateCard from "./CandidateCard";
import Loader from "../common/Loader";
import { Search } from "lucide-react";
import { fetchCandidates } from "../../services/candidatesService";

const STAGES = ["applied", "screen", "tech", "Interview", "hired", "rejected"];

export default function CandidatesList() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 30;

  /* 🧩 Fetch all candidates once (no pagination) */
  useEffect(() => {
    async function loadCandidates() {
      try {
        setLoading(true);
        const { data } = await fetchCandidates({ page: 1, pageSize: 10000 });
        setCandidates(data || []);
      } catch (err) {
        console.error("Failed to load candidates:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCandidates();
  }, []);

  /* 🔍 Filter + Search */
  const filteredCandidates = useMemo(() => {
    let filtered = candidates;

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
  }, [candidates, search, filterStage]);

  /* 📑 Paginate locally */
  const totalPages = Math.ceil(filteredCandidates.length / pageSize);
  const paginatedCandidates = filteredCandidates.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  /* 🌀 Loader */
  if (loading) return <Loader />;

return (
  <div className="space-y-6">

    {/* 👥 Candidates Grid */}
    {paginatedCandidates.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedCandidates.map((candidate) => (
          <CandidateCard key={candidate.id} candidate={candidate} />
        ))}
      </div>
    ) : (
      <div className="text-gray-500 text-center py-10">
        No candidates found.
      </div>
    )}

    {/* 🔢 Pagination Controls */}
    {totalPages > 1 && (
      <div className="flex justify-center items-center gap-2 mt-4">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-3 py-1 border border-[#088F8F] text-[#088F8F] rounded-md text-sm 
                     hover:bg-[#088F8F] hover:text-white disabled:opacity-50 transition"
        >
          Prev
        </button>
        <span className="text-sm text-gray-700">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="px-3 py-1 border border-[#088F8F] text-[#088F8F] rounded-md text-sm 
                     hover:bg-[#088F8F] hover:text-white disabled:opacity-50 transition"
        >
          Next
        </button>
      </div>
    )}
  </div>
);

}

