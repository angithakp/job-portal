import { useState } from "react";
import type { DragEvent } from "react";
import { Download, FileText } from "lucide-react";
import type { Applicant, ApplicationStatus } from "../types";
import { avatarColor, getInitials } from "../utils/avatar";
import { formatDate } from "../utils/format";

const columns: { status: ApplicationStatus; label: string; dot: string }[] = [
  { status: "applied", label: "Applied", dot: "bg-blue-500" },
  { status: "shortlisted", label: "Shortlisted", dot: "bg-amber-500" },
  { status: "rejected", label: "Rejected", dot: "bg-red-500" },
  { status: "hired", label: "Hired", dot: "bg-green-500" },
];

interface Props {
  applicants: Applicant[];
  onMove: (applicationId: string, status: ApplicationStatus) => void;
}

export default function KanbanBoard({ applicants, onMove }: Props) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<ApplicationStatus | null>(null);

  const handleDragStart = (e: DragEvent<HTMLDivElement>, id: string) => {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
    setDraggingId(id);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverColumn(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, status: ApplicationStatus) => {
    e.preventDefault(); // required, or the browser won't allow a drop
    e.dataTransfer.dropEffect = "move";
    if (overColumn !== status) setOverColumn(status);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    // Ignore the event fired when moving over a child element
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverColumn(null);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, status: ApplicationStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) onMove(id, status);
    handleDragEnd();
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {columns.map((column) => {
        const items = applicants.filter((a) => a.status === column.status);
        const isOver = overColumn === column.status;

        return (
          <div
            key={column.status}
            onDragOver={(e) => handleDragOver(e, column.status)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.status)}
            className={`flex min-h-64 flex-col rounded-2xl p-3 transition ${
              isOver ? "bg-lilac-300 ring-2 ring-ink" : "bg-lilac-100"
            }`}
          >
            <div className="flex items-center justify-between px-1 pb-3">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${column.dot}`} />
                <h3 className="text-sm font-semibold">{column.label}</h3>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-ink/70">
                {items.length}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-3">
              {items.map((app) => {
                const name = app.candidate?.name ?? "Deleted user";
                return (
                  <div
                    key={app._id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, app._id)}
                    onDragEnd={handleDragEnd}
                    className={`cursor-grab rounded-xl bg-white p-3 shadow-sm ring-1 ring-black/5 transition active:cursor-grabbing ${
                      draggingId === app._id ? "opacity-40" : "hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarColor(name)}`}
                      >
                        {getInitials(name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{name}</p>
                        {app.candidate && (
                          <p className="truncate text-xs text-ink/60">{app.candidate.email}</p>
                        )}
                      </div>
                    </div>

                    {app.coverLetter && (
                      <p className="mt-2 line-clamp-2 text-xs text-ink/70">{app.coverLetter}</p>
                    )}

                    <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
                      <span>{formatDate(app.createdAt)}</span>
                      {app.resumeUrl ? (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 font-medium text-lilac-600 hover:underline"
                        >
                          <FileText size={14} />
                          Resume
                          <Download size={12} className="opacity-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span>No resume</span>
                      )}
                    </div>

                    {/* Works on touch screens and with the keyboard, where dragging doesn't */}
                    <label htmlFor={`move-${app._id}`} className="sr-only">
                      Move {name} to another stage
                    </label>
                    <select
                      id={`move-${app._id}`}
                      name={`move-${app._id}`}
                      value={app.status}
                      onChange={(e) => onMove(app._id, e.target.value as ApplicationStatus)}
                      className="mt-3 w-full rounded-lg border border-lilac-400 bg-white px-2 py-1 text-xs capitalize"
                    >
                      {columns.map((c) => (
                        <option key={c.status} value={c.status}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}

              {items.length === 0 && (
                <p className="rounded-xl border border-dashed border-lilac-400 p-4 text-center text-xs text-ink/50">
                  Drop applicants here
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}