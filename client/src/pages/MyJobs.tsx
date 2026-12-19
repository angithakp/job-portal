import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import type { MyJob } from "../types";
import { formatDate, formatSalary } from "../utils/format";

export default function MyJobs() {
  const [jobs, setJobs] = useState<MyJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<MyJob[]>("/recruiter/jobs")
      .then((res) => setJobs(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const toggleStatus = async (job: MyJob) => {
    setBusyId(job._id);
    setError("");
    try {
      const status = job.status === "open" ? "closed" : "open";
      const res = await api.put<MyJob>(`/recruiter/jobs/${job._id}`, { status });
      setJobs((list) => list.map((j) => (j._id === job._id ? res.data : j)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const removeJob = async (job: MyJob) => {
    const ok = window.confirm(
      `Delete "${job.title}"? Candidates who applied will see it as no longer available. Closing the job instead keeps the history.`
    );
    if (!ok) return;

    setBusyId(job._id);
    setError("");
    try {
      await api.delete(`/recruiter/jobs/${job._id}`);
      setJobs((list) => list.filter((j) => j._id !== job._id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  const buttonClass =
    "rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My jobs</h1>
        <Link
          to="/recruiter/jobs/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          + Post a job
        </Link>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      {!error && jobs.length === 0 && (
        <p className="mt-6 text-slate-500">You haven't posted any jobs yet.</p>
      )}

      <div className="mt-6 space-y-3">
        {jobs.map((job) => {
          const salary = formatSalary(job.salaryMin, job.salaryMax);
          return (
            <div key={job._id} className="rounded-xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{job.title}</h2>
                  <p className="text-sm text-slate-500">
                    {job.location} · <span className="capitalize">{job.jobType}</span> ·{" "}
                    <span className="capitalize">{job.experienceLevel}</span>
                    {salary && <> · {salary}</>}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Posted {formatDate(job.createdAt)}
                    {job.deadline && <> · Apply by {formatDate(job.deadline)}</>}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    job.status === "open"
                      ? "bg-green-50 text-green-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {job.status}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={`/recruiter/jobs/${job._id}/applicants`} className={buttonClass}>
                  Applicants
                </Link>
                <Link to={`/recruiter/jobs/${job._id}/edit`} className={buttonClass}>
                  Edit
                </Link>
                <button
                  onClick={() => toggleStatus(job)}
                  disabled={busyId === job._id}
                  className={buttonClass}
                >
                  {job.status === "open" ? "Close" : "Reopen"}
                </button>
                <button
                  onClick={() => removeJob(job)}
                  disabled={busyId === job._id}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}