import { Link } from "react-router-dom";
import type { Job } from "../types";
import { avatarColor, getInitials } from "../utils/avatar";
import { formatSalary } from "../utils/format";

export default function JobCard({ job }: { job: Job }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  const company = job.company?.name ?? "Company";

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="group flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold ${avatarColor(company)}`}
        >
          {getInitials(company)}
        </div>
        <div className="flex flex-wrap justify-end gap-1.5">
          <span className="rounded-md bg-lime-100 px-2 py-0.5 text-xs font-medium capitalize text-lime-800">
            {job.jobType}
          </span>
          <span className="rounded-md bg-lilac-100 px-2 py-0.5 text-xs font-medium capitalize text-lilac-600">
            {job.experienceLevel}
          </span>
        </div>
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug">{job.title}</h3>
      <p className="text-sm text-ink/60">{company}</p>

      <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/70">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
        {job.location}
      </p>
      {salary && <p className="mt-1 text-sm font-medium text-ink/80">{salary}</p>}

      <span className="mt-5 rounded-lg border border-ink px-4 py-2 text-center text-sm font-semibold transition group-hover:bg-ink group-hover:text-white">
        View details
      </span>
    </Link>
  );
}