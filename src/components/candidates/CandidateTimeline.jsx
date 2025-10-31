// src/components/candidates/CandidateTimeline.jsx
import React, { useEffect, useState } from "react";
import { fetchCandidateTimeline } from "../../services/candidatesService";
import { format } from "date-fns";

export default function CandidateTimeline({ candidateId }) {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadTimeline() {
      try {
        const data = await fetchCandidateTimeline(candidateId);
        setTimeline(data);
      } catch (err) {
        console.error("Timeline fetch failed:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (candidateId) loadTimeline();
  }, [candidateId]);

  if (loading) return <p className="text-gray-500 mt-2">Loading timeline...</p>;
  if (error) return <p className="text-red-500 mt-2">{error}</p>;
  if (!timeline.length)
    return <p className="text-gray-400 mt-2">No timeline data available.</p>;

return (
  <div className="mt-6 border-l-2 border-gray-300 pl-4 space-y-4">
    {timeline.map((item, i) => (
      <div key={i} className="relative">
        <div className="absolute -left-3 top-1.5 w-2 h-2 bg-[#088F8F] rounded-full"></div>
        <p className="text-sm font-semibold text-gray-800">
          {item.stage}
        </p>
        {item.note && <p className="text-gray-600 text-sm">{item.note}</p>}
        <p className="text-xs text-gray-400">
          {format(new Date(item.at), "MMM d, yyyy h:mm a")}
        </p>
      </div>
    ))}
  </div>
);

}
