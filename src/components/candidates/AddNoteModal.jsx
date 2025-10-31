import React, { useState } from "react";

export default function AddNoteModal({ isOpen, onClose, onSave, candidate }) {
  const [note, setNote] = useState("");

  if (!isOpen) return null;

  const handleSave = () => {
    if (note.trim() === "") return;
    onSave(note);
    setNote("");
    onClose();
  };

return (
  <div className="fixed inset-0 bg-black/20 flex justify-center items-center z-50">
    <div className="bg-white p-6 rounded-lg shadow-xl w-96 border border-gray-200">
      <h3
        className="text-lg font-semibold mb-3"
        style={{ color: "#088F8F" }}
      >
        Add Note for {candidate?.name || "Candidate"}
      </h3>

      <textarea
        className="w-full border border-gray-300 rounded p-2 mb-4 focus:ring-2 outline-none"
        style={{ focusRingColor: "#088F8F" }}
        rows="4"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Type your note here..."
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          onClick={handleSave}
          className="px-4 py-2 rounded-md text-white transition"
          style={{
            backgroundColor: "#088F8F",
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#066B6B")}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#088F8F")}
        >
          Save
        </button>
      </div>
    </div>
  </div>
);

}
