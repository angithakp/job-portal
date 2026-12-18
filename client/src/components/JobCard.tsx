import { Link } from "react-router-dom";
import type { Job } from "../types";
import { formatDate, formatSalary } from "../utils/format";

export default function JobCard({ job }: { job: Job }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{job.title}</h2>
          <p className="text-sm text-slate-600">{job.company?.name}</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium capitalize text-indigo-700">
          {job.jobType}
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-500">
        {job.location} · <span className="capitalize">{job.experienceLevel}</span>
        {salary && <> · {salary}</>}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {job.skills.slice(0, 5).map((skill) => (
          <span key={skill} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            {skill}
          </span>
        ))}
      </div>

      <p className="mt-3 text-xs text-slate-400">Posted {formatDate(job.createdAt)}</p>
    </Link>
  );
}