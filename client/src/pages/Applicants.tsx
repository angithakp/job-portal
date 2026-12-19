import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import StatusBadge from "../components/StatusBadge";
import type { ApplicantsResponse, ApplicationStatus } from "../types";
import { formatDate } from "../utils/format";

const statuses: ApplicationStatus[] = ["applied", "shortlisted", "rejected", "hired"];

export default function Applicants() {
  const { id } = useParams();
  const [data, setData] = useState<ApplicantsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<ApplicantsResponse>(`/recruiter/jobs/${id}/applicants`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const changeStatus = async (
    applicationId: string,
    e: ChangeEvent<HTMLSelectElement>
  ) => {
    const status = e.target.value as ApplicationStatus;
    setUpdatingId(applicationId);
    setError("");
    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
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
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/recruiter/jobs" className="text-sm text-indigo-600 hover:underline">
        ← Back to my jobs
      </Link>

      <h1 className="mt-3 text-2xl font-bold text-slate-900">
        Applicants{data ? `: ${data.job.title}` : ""}
      </h1>
      {data && (
        <p className="mt-1 text-sm text-slate-500">
          {data.total} applicant{data.total === 1 ? "" : "s"}
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      {data && data.applicants.length === 0 && (
        <p className="mt-6 text-slate-500">No one has applied yet.</p>
      )}

      <div className="mt-6 space-y-3">
        {data?.applicants.map((app) => (
          <div key={app._id} className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-slate-900">
                  {app.candidate?.name ?? "Deleted user"}
                </h2>
                {app.candidate && <p className="text-sm text-slate-500">{app.candidate.email}</p>}
                <p className="mt-1 text-xs text-slate-400">
                  Applied on {formatDate(app.createdAt)}
                </p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            {app.coverLetter && (
              <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {app.coverLetter}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-4">
              {app.resumeUrl ? (
                <a
                  href={app.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-indigo-600 hover:underline"
                >
                  View resume
                </a>
              ) : (
                <span className="text-sm text-slate-400">No resume attached</span>
              )}

              <div className="flex items-center gap-2">
                <label htmlFor={`status-${app._id}`} className="text-sm text-slate-600">
                  Status
                </label>
                <select
                  id={`status-${app._id}`}
                  name={`status-${app._id}`}
                  value={app.status}
                  disabled={updatingId === app._id}
                  onChange={(e) => changeStatus(app._id, e)}
                  className="rounded-lg border border-slate-300 px-2 py-1 text-sm capitalize disabled:opacity-50"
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
    </div>
  );
}