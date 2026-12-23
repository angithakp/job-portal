import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LayoutGrid, List } from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import StatusBadge from "../components/StatusBadge";
import KanbanBoard from "../components/KanbanBoard";
import type { ApplicantsResponse, ApplicationStatus } from "../types";
import { formatDate } from "../utils/format";

const statuses: ApplicationStatus[] = ["applied", "shortlisted", "rejected", "hired"];

export default function Applicants() {
  const { id } = useParams();
  const [data, setData] = useState<ApplicantsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState<"board" | "list">("board");

  useEffect(() => {
    api
      .get<ApplicantsResponse>(`/recruiter/jobs/${id}/applicants`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const setStatusLocally = (applicationId: string, status: ApplicationStatus) =>
    setData((current) =>
      current
        ? {
            ...current,
            applicants: current.applicants.map((a) =>
              a._id === applicationId ? { ...a, status } : a
            ),
          }
        : current
    );

  // Optimistic update: the card moves instantly, and goes back if the server refuses
  const updateStatus = async (applicationId: string, status: ApplicationStatus) => {
    const previous = data?.applicants.find((a) => a._id === applicationId)?.status;
    if (!previous || previous === status) return;

    setError("");
    setStatusLocally(applicationId, status);

    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
    } catch (err) {
      setStatusLocally(applicationId, previous);
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p className="p-8 text-center text-ink/60">Loading...</p>;

  const toggleClass = (active: boolean) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      active ? "bg-ink text-white" : "text-ink/70 hover:text-ink"
    }`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/recruiter/jobs" className="text-sm text-lilac-600 hover:underline">
        ← Back to my jobs
      </Link>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Applicants{data ? `: ${data.job.title}` : ""}
          </h1>
          {data && (
            <p className="mt-1 text-sm text-ink/60">
              {data.total} applicant{data.total === 1 ? "" : "s"}
              {view === "board" && " · Drag cards between columns to update their status"}
            </p>
          )}
        </div>

        <div className="flex gap-1 rounded-xl bg-white p-1 ring-1 ring-black/5">
          <button type="button" onClick={() => setView("board")} className={toggleClass(view === "board")}>
            <LayoutGrid size={16} />
            Board
          </button>
          <button type="button" onClick={() => setView("list")} className={toggleClass(view === "list")}>
            <List size={16} />
            List
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      {data && data.applicants.length === 0 && (
        <p className="mt-8 rounded-2xl bg-white p-8 text-center text-ink/60 ring-1 ring-black/5">
          No one has applied yet.
        </p>
      )}

      {data && data.applicants.length > 0 && view === "board" && (
        <div className="mt-6">
          <KanbanBoard applicants={data.applicants} onMove={updateStatus} />
        </div>
      )}

      {data && data.applicants.length > 0 && view === "list" && (
        <div className="mt-6 space-y-3">
          {data.applicants.map((app) => (
            <div key={app._id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-ink">{app.candidate?.name ?? "Deleted user"}</h2>
                  {app.candidate && <p className="text-sm text-ink/60">{app.candidate.email}</p>}
                  <p className="mt-1 text-xs text-ink/50">Applied on {formatDate(app.createdAt)}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              {app.coverLetter && (
                <p className="mt-3 whitespace-pre-line rounded-lg bg-lilac-50 p-3 text-sm text-ink/80">
                  {app.coverLetter}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-4">
                {app.resumeUrl ? (
                  <a
                    href={app.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-lilac-600 hover:underline"
                  >
                    View resume
                  </a>
                ) : (
                  <span className="text-sm text-ink/50">No resume attached</span>
                )}

                <div className="flex items-center gap-2">
                  <label htmlFor={`status-${app._id}`} className="text-sm text-ink/70">
                    Status
                  </label>
                  <select
                    id={`status-${app._id}`}
                    name={`status-${app._id}`}
                    value={app.status}
                    onChange={(e) => updateStatus(app._id, e.target.value as ApplicationStatus)}
                    className="rounded-lg border border-lilac-400 px-2 py-1 text-sm capitalize"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}