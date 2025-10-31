// src/components/jobs/JobList.jsx
import React from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import JobCard from "./JobCard";

/**
 * JobList
 * Displays a list of jobs with drag-and-drop reordering.
 *
 * props:
 * - items: array of job objects
 * - onEdit(job)
 * - onToggleClose(job)
 * - onDragEnd({ jobId, fromIndex, toIndex })
 */
export default function JobList({ items, onEdit, onToggleClose, onDragEnd }) {
  function handleDragEnd(result) {
    if (!result.destination) return;
    const from = result.source.index;
    const to = result.destination.index;
    const jobId = items[from]?.id;
    if (from === to) return;
    onDragEnd({ jobId, fromIndex: from, toIndex: to });
  }

return (
  <DragDropContext onDragEnd={handleDragEnd}>
    <Droppable droppableId="jobs-droppable">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={`space-y-3 transition-colors duration-150 ${
            snapshot.isDraggingOver ? "bg-[#E6F4F4] rounded-md p-2" : ""
          }`}
        >
          {items.map((job, idx) => (
            <Draggable draggableId={`${job.id}`} index={idx} key={job.id}>
              {(providedDraggable, snapshotDraggable) => (
                <div
                  ref={providedDraggable.innerRef}
                  {...providedDraggable.draggableProps}
                  {...providedDraggable.dragHandleProps}
                  className={`transition-all duration-200 ${
                    snapshotDraggable.isDragging
                      ? "rotate-[0.5deg] shadow-md bg-white border border-[#B2DFDB] rounded-md"
                      : ""
                  }`}
                >
                  <JobCard
                    job={job}
                    onEdit={onEdit}
                    onToggleClose={onToggleClose}
                  />
                </div>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
          {items.length === 0 && (
            <div className="text-center text-sm text-gray-500 py-6">
              No jobs found.
            </div>
          )}
        </div>
      )}
    </Droppable>
  </DragDropContext>
);

}
