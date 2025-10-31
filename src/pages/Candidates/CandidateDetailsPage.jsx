import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import AddNoteModal from "../../components/candidates/AddNoteModal";
import CandidateTimeline from "../../components/candidates/CandidateTimeline";
import { fetchCandidateById, patchCandidate } from "../../services/candidatesService";
import { useToast } from "../../hooks/useToast";

export default function CandidateDetailsPage() {
  const { id } = useParams();
  const toast = useToast?.();
  const [candidate, setCandidate] = useState(null);
  const [notes, setNotes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTimeline, setRefreshTimeline] = useState(false);

  const stageOptions = ["applied", "screen", "tech", "Interview", "hired", "rejected"];

  useEffect(() => {
    async function loadCandidate() {
      try {
        setLoading(true);
        const data = await fetchCandidateById(id || 1);
        setCandidate(data);
      } catch (err) {
        console.error("Failed to load candidate:", err);
        setError(err.message);
        setCandidate({
          id: 1,
          name: "John Doe",
          email: "john.doe@example.com",
          position: "Frontend Developer",
          stage: "applied",
        });
      } finally {
        setLoading(false);
      }
    }
    loadCandidate();
  }, [id]);

  const handleAddNote = (newNote) => {
    const noteObj = {
      id: Date.now(),
      text: newNote,
      createdAt: new Date().toLocaleString(),
    };
    setNotes((prev) => [noteObj, ...prev]);
  };

  const handleStageChange = async (e) => {
    const newStage = e.target.value;
    if (!candidate) return;
    const previousStage = candidate.stage;
    setCandidate({ ...candidate, stage: newStage });

    try {
      await patchCandidate(candidate.id, {
        stage: newStage,
        note: `Status changed from ${previousStage} → ${newStage}`,
      });
      setRefreshTimeline((prev) => !prev);
      toast?.success?.("Candidate stage updated");
    } catch (err) {
      console.error("Stage update failed:", err);
      toast?.error?.("Failed to update stage");
      setCandidate({ ...candidate, stage: previousStage });
    }
  };

  if (loading) return <p className="p-6 text-gray-500">Loading candidate details...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;
  if (!candidate) return <p className="p-6 text-gray-400">Candidate not found.</p>;

 return (
  <div className="p-6 max-w-6xl mx-auto space-y-8">
    {/* --- Header Card --- */}
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-[#088F8F]">{candidate.name}</h1>
        <p className="text-gray-600 text-sm mt-1">{candidate.email}</p>
        <p className="text-gray-600 text-sm">
          <strong>Position:</strong> {candidate.position || "N/A"}
        </p>
      </div>

      {/* --- Stage Dropdown --- */}
      <div className="flex flex-col">
        <label className="text-sm font-semibold text-gray-700 mb-1">
          Current Stage
        </label>
        <select
          value={candidate.stage}
          onChange={handleStageChange}
          className="border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-800 shadow-sm hover:border-[#088F8F] focus:ring-2 focus:ring-[#088F8F] focus:outline-none transition"
        >
          {stageOptions.map((stage) => (
            <option key={stage} value={stage}>
              {stage.charAt(0).toUpperCase() + stage.slice(1)}
            </option>
          ))}
        </select>
      </div>
    </div>

    {/* --- Notes Section --- */}
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Notes</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-[#088F8F] text-white rounded-md hover:bg-[#066b6b] transition"
        >
          + Add Note
        </button>
      </div>

      {notes.length === 0 ? (
        <p className="text-gray-500">No notes added yet.</p>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className="border border-gray-200 rounded-lg p-3 bg-gray-50 shadow-sm hover:shadow transition"
            >
              <p className="text-gray-800">{note.text}</p>
              <span className="text-xs text-gray-500 block mt-1">
                Added on {note.createdAt}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>

    {/* --- Status Timeline --- */}
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold text-[#088F8F] mb-4">
        Status Timeline
      </h2>
      <CandidateTimeline
        key={refreshTimeline}
        candidateId={candidate.id}
      />
    </div>

    {/* --- Modal --- */}
    <AddNoteModal
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      onSave={handleAddNote}
      candidate={candidate}
    />
  </div>
);

}
