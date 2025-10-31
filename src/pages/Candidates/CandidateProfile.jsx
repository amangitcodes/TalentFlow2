// src/pages/Candidates/CandidateProfile.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  fetchCandidateById,
  fetchCandidateTimeline,
} from "../../services/candidatesService";
import Loader from "../../components/common/Loader";
import { format } from "date-fns";

/* ---------- Simple mention renderer: highlights @username ---------- */
function renderNotes(notes = []) {
  if (!notes.length) {
    return <p className="text-sm text-gray-400">No notes yet.</p>;
  }

  return notes.map((note, idx) => {
    const parts = note.text.split(/(@\w+)/g);
    return (
      <div key={idx} className="mb-2 text-sm text-gray-700">
        {parts.map((p, i) =>
          p.startsWith("@") ? (
            <strong key={i} className="text-sky-600">
              {p}
            </strong>
          ) : (
            <span key={i}>{p}</span>
          )
        )}
      </div>
    );
  });
}

/* ---------- Stage badge color helper ---------- */
const stageColors = {
  applied: "bg-gray-200 text-gray-700",
  screen: "bg-blue-100 text-blue-600",
  tech: "bg-yellow-100 text-yellow-700",
  Interview: "bg-green-100 text-green-700",
  hired: "bg-emerald-200 text-emerald-700",
  rejected: "bg-red-100 text-red-600",
};

export default function CandidateProfile() {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ---------- Fetch candidate details + timeline ---------- */
  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        const [c, t] = await Promise.all([
          fetchCandidateById(id, controller.signal),
          fetchCandidateTimeline(id, controller.signal),
        ]);

        if (!ignore) {
          setCandidate(c);
          setTimeline(t);
        }
      } catch (err) {
        if (!ignore) setError(err.message || "Failed to load candidate");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [id]);

  /* ---------- UI Rendering ---------- */
  if (loading) return <Loader />;
  if (error)
    return <div className="p-4 text-red-500 font-medium">{error}</div>;
  if (!candidate)
    return <div className="p-4 text-gray-600">Candidate not found.</div>;

  const badgeClass =
    "px-3 py-0.5 rounded-full text-xs font-semibold " +
    (stageColors[candidate.stage] || "bg-gray-100 text-gray-700");

return (
  <div className="p-6 max-w-3xl mx-auto bg-white shadow rounded-md border border-gray-200">
    {/* Header */}
    <div className="flex justify-between items-start flex-wrap gap-2">
      <div>
        <h2 className="text-2xl font-semibold" style={{ color: "#088F8F" }}>
          {candidate.name}
        </h2>
        <p className="text-sm text-gray-500">{candidate.email}</p>
        {candidate.job && (
          <p className="text-sm text-gray-600 mt-1">
            Applied to:{" "}
            <span className="font-medium text-gray-800">
              {candidate.job.title}
            </span>
          </p>
        )}
      </div>
      <span
        className={`${badgeClass} capitalize text-sm px-3 py-1 rounded-full`}
        style={{
          backgroundColor: "#E6F4F4",
          color: "#088F8F",
          fontWeight: 600,
        }}
      >
        {candidate.stage}
      </span>
    </div>

    {/* Timeline */}
    <section className="mt-8">
      <h3 className="font-semibold text-lg mb-3" style={{ color: "#088F8F" }}>
        Timeline
      </h3>

      {timeline.length === 0 ? (
        <p className="text-sm text-gray-400">No timeline entries yet.</p>
      ) : (
        <div className="space-y-4">
          {timeline.map((t, i) => (
            <div key={i} className="border-l-2 pl-3" style={{ borderColor: "#088F8F" }}>
              <div className="text-xs text-gray-400">
                {format(new Date(t.at), "PPpp")}
              </div>
              <div className="text-sm text-gray-700">
                <strong style={{ color: "#088F8F" }}>{t.stage}</strong>
                {t.note && (
                  <span className="ml-1 text-gray-600">— {t.note}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>

    {/* Notes */}
    <section className="mt-8">
      <h3 className="font-semibold text-lg mb-3" style={{ color: "#088F8F" }}>
        Notes
      </h3>
      {renderNotes(candidate.notes || [])}
    </section>
  </div>
);
}
