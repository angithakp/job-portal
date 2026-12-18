import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import { useAuth } from "../context/useAuth";
import type { Job } from "../types";
import { formatDate, formatSalary } from "../utils/format";

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    api
      .get<Job>(`/jobs/${id}`)
      .then((res) => setJob(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    setApplyMessage(null);
    try {
      await api.post(`/jobs/${id}/apply`, coverLetter ? { coverLetter } : {});
      setApplyMessage({ ok: true, text: "Application submitted. Good luck!" });
    } catch (err) {
      setApplyMessage({ ok: false, text: getErrorMessage(err) });
    } finally {
      setApplying(false);
    }
  };

  if (loading)
    return <p className="p-8 text-center text-slate-500">Loading...</p>;
  if (error || !job) {
    return (
      <p className="p-8 text-center text-red-600">{error || "Job not found"}</p>
    );
  }

  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/" className="text-sm text-indigo-600 hover:underline">
        ← Back to jobs
      </Link>

      <div className="mt-4 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
            <p className="text-slate-600">{job.company?.name}</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium capitalize text-indigo-700">
            {job.jobType}
          </span>
        </div>

        <p className="mt-3 text-sm text-slate-500">
          {job.location} ·{" "}
          <span className="capitalize">{job.experienceLevel}</span>
          {salary && <> · {salary}</>}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Posted {formatDate(job.createdAt)}
          {job.deadline && <> · Apply by {formatDate(job.deadline)}</>}
        </p>

        <h2 className="mt-6 font-semibold text-slate-900">About the role</h2>
        <p className="mt-2 whitespace-pre-line text-slate-700">
          {job.description}
        </p>

        {job.skills.length > 0 && (
          <>
            <h2 className="mt-6 font-semibold text-slate-900">Skills</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-slate-100 px-2 py-1 text-sm text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </>
        )}

        <h2 className="mt-6 font-semibold text-slate-900">
          About {job.company?.name}
        </h2>
        <p className="mt-2 text-slate-700">{job.company?.description}</p>
        {job.company?.website && (
          <a
            href={job.company.website}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-sm text-indigo-600 hover:underline"
          >
            {job.company.website}
          </a>
        )}
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        {!user ? (
          <p className="text-slate-700">
            <Link to="/login" className="font-medium text-indigo-600">
              Log in
            </Link>{" "}
            as a candidate to apply for this job.
          </p>
        ) : user.role !== "candidate" ? (
          <p className="text-slate-500">
            Only candidate accounts can apply for jobs.
          </p>
        ) : (
          <>
            <h2 className="font-semibold text-slate-900">Apply for this job</h2>
            <label
              htmlFor="coverLetter"
              className="mt-3 block text-sm text-slate-600"
            >
              Cover letter (optional)
            </label>
            <textarea
              id="coverLetter"
              name="coverLetter"
              rows={4}
              maxLength={2000}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
            <button
              onClick={handleApply}
              disabled={applying}
              className="mt-3 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {applying ? "Submitting..." : "Apply now"}
            </button>
            {applyMessage && (
              <div
                className={`mt-3 rounded-lg px-3 py-2 text-sm ${
                  applyMessage.ok
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {applyMessage.text}{" "}
                {applyMessage.ok && (
                  <Link to="/applications" className="font-medium underline">
                    View my applications
                  </Link>
                )}
                {!applyMessage.ok &&
                  applyMessage.text.toLowerCase().includes("resume") && (
                    <Link to="/profile" className="font-medium underline">
                      Go to my profile
                    </Link>
                  )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
