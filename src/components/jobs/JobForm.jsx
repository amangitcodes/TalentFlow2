// src/components/jobs/JobForm.jsx
import React, { useState, useEffect } from "react";

export default function JobForm({ initial = {}, onCancel, onSubmit }) {
  const [title, setTitle] = useState(initial.title || "");
  const [company, setCompany] = useState(initial.company || "");
  const [description, setDescription] = useState(initial.description || "");
  const [location, setLocation] = useState(initial.location || "");
  const [jobType, setJobType] = useState(initial.jobType || "Full-time");
  const [tags, setTags] = useState((initial.tags || []).join(", "));
  const [status, setStatus] = useState(initial.status || "active");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setTitle(initial.title || "");
    setCompany(initial.company || "");
    setDescription(initial.description || "");
    setLocation(initial.location || "");
    setJobType(initial.jobType || "Full-time");
    setTags((initial.tags || []).join(", "));
    setStatus(initial.status || "active");
  }, [initial]);

  function validate() {
    const err = {};
    if (!title.trim()) err.title = "Title is required";
    if (!company.trim()) err.company = "Company is required";
    if (!description.trim()) err.description = "Description is required";
    setErrors(err);
    return Object.keys(err).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      location: location.trim(),
      jobType,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      status,
    };
    onSubmit(payload);
  }

 return (
  <form onSubmit={handleSubmit} className="space-y-4">
    {/* Title */}
    <div>
      <label className="block text-sm font-medium text-gray-700">Title</label>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884] outline-none"
      />
      {errors.title && <div className="text-xs text-red-600">{errors.title}</div>}
    </div>

    {/* Company */}
    <div>
      <label className="block text-sm font-medium text-gray-700">Company</label>
      <input
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884] outline-none"
      />
      {errors.company && <div className="text-xs text-red-600">{errors.company}</div>}
    </div>

    {/* Description */}
    <div>
      <label className="block text-sm font-medium text-gray-700">Description</label>
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full border border-gray-300 rounded-md p-2 h-24 focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884] outline-none"
      />
      {errors.description && <div className="text-xs text-red-600">{errors.description}</div>}
    </div>

    {/* Location & Job Type */}
    <div className="flex gap-3">
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700">Location</label>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884] outline-none"
        />
      </div>
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700">Job Type</label>
        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884] outline-none"
        >
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Remote</option>
          <option>Contract</option>
        </select>
      </div>
    </div>

    {/* Requirements */}
    <div>
      <label className="block text-sm font-medium text-gray-700">
        Requirements (comma separated)
      </label>
      <input
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884] outline-none"
      />
    </div>

    {/* Status */}
    <div>
      <label className="block text-sm font-medium text-gray-700">Status</label>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-[#00A884] focus:border-[#00A884] outline-none"
      >
        <option value="active">Open</option>
        <option value="archived">Closed</option>
      </select>
    </div>

    {/* Buttons */}
    <div className="flex items-center gap-2 justify-end pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition"
      >
        Cancel
      </button>
      <button
        type="submit"
        className="px-4 py-2 bg-[#00A884] text-white rounded-md shadow-md hover:bg-[#00936F] transition"
      >
        Save
      </button>
    </div>
  </form>
);

}
