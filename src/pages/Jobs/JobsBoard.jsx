import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  JobsProvider,
  useJobsState,
  useJobsDispatch,
} from "../../context/JobsContext";
import { useJobs } from "../../hooks/useJobs";
import JobList from "../../components/jobs/JobList";
import Modal from "../../components/common/Modal";
import JobForm from "../../components/jobs/JobForm";
import Pagination from "../../components/common/Pagination";
import Loader from "../../components/common/Loader";

export default function JobsBoardPageWrapper() {
  return (
    <JobsProvider>
      <JobsBoard />
    </JobsProvider>
  );
}

function JobsBoard() {
  const {
    items,
    meta,
    loading,
    error,
    createJob,
    updateJob,
    reorderOptimistic,
  } = useJobs();
  const dispatch = useJobsDispatch();
  const state = useJobsState();

  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState(null);

  function openCreate() {
    setEditing(null);
    setOpenModal(true);
  }

  function openEdit(job) {
    setEditing(job);
    setOpenModal(true);
  }

  async function handleSubmit(payload) {
    try {
      if (editing) {
        await updateJob(editing.id, payload);
      } else {
        await createJob(payload);
      }
      setOpenModal(false);
    } catch (err) {
      alert(err.message || "Action failed");
    }
  }

  async function handleToggleClose(job) {
    try {
      await updateJob(job.id, {
        status: job.status === "archived" ? "active" : "archived",
      });
    } catch (err) {
      alert(err.message || "Close toggle failed");
    }
  }

  async function handleDrag({ jobId, fromIndex, toIndex }) {
    const prevItems = items.slice();
    await reorderOptimistic(jobId, fromIndex, toIndex, prevItems);
  }

  const handleFilterChange = (key, value) => {
    dispatch({
      type: "SET_FILTERS",
      payload: { [key]: value },
    });
  };

return (
  <div className="p-6 max-w-6xl mx-auto space-y-5">
    {/* Header */}
    <div className="flex justify-between items-center">
      <h2 className="text-3xl font-bold" style={{ color: "#088F8F" }}>
        Jobs
      </h2>
      <button
        className="flex items-center gap-2 text-white px-4 py-2 rounded-md transition-colors"
        style={{ backgroundColor: "#088F8F" }}
        onClick={openCreate}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#077A7A")}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#088F8F")}
      >
        + New Job
      </button>
    </div>

    {/* Filters */}
    <div className="flex flex-wrap gap-3 bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <input
        placeholder="Search by title, company, location..."
        className="border border-gray-300 p-2 rounded flex-1 min-w-[220px] focus:outline-none focus:ring-2"
        style={{
          focusRingColor: "#088F8F",
          focusBorderColor: "#088F8F",
        }}
        value={state.filters.search}
        onChange={(e) => handleFilterChange("search", e.target.value)}
      />

      <select
        className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2"
        style={{
          focusRingColor: "#088F8F",
          focusBorderColor: "#088F8F",
        }}
        value={state.filters.status}
        onChange={(e) => handleFilterChange("status", e.target.value)}
      >
        <option value="">All Statuses</option>
        <option value="active">Active</option>
        <option value="archived">Closed</option>
      </select>
    </div>

    {/* Loader + Error */}
    {loading && <Loader />}
    {!loading && error && (
      <div className="text-red-600 font-medium text-center">{error}</div>
    )}

    {/* Job List + Pagination */}
    {!loading && (
      <>
        <JobList
          items={items}
          onEdit={openEdit}
          onToggleClose={handleToggleClose}
          onDragEnd={handleDrag}
        />

        <div className="pt-4 flex items-center justify-center">
          <Pagination
            page={meta.page}
            pageSize={meta.pageSize}
            total={meta.total}
            onChange={(newPage) =>
              dispatch({
                type: "SET_JOBS",
                payload: { data: [], meta: { ...meta, page: newPage } },
              })
            }
          />
        </div>
      </>
    )}

    {/* Modal */}
    <Modal
      open={openModal}
      title={editing ? "Edit Job" : "Create Job"}
      onClose={() => setOpenModal(false)}
    >
      <JobForm
        initial={editing || {}}
        onCancel={() => setOpenModal(false)}
        onSubmit={handleSubmit}
      />
    </Modal>
  </div>
);

}
