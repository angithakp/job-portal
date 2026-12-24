import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import type { Job } from "../types";
import { avatarColor, getInitials } from "../utils/avatar";
import { formatSalary } from "../utils/format";
import SaveButton from "./SaveButton";

export default function JobCard({ job }: { job: Job }) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  const company = job.company?.name ?? "Company";

  return (
    <div className="group relative rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/jobs/${job._id}`} className="flex h-full flex-col p-5">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold ${avatarColor(company)}`}
        >
          {getInitials(company)}
        </div>

        <h3 className="mt-4 text-lg font-semibold leading-snug">{job.title}</h3>
        <p className="text-sm text-ink/60">{company}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-lime-100 px-2 py-0.5 text-xs font-medium capitalize text-lime-800">
            {job.jobType}
          </span>
          <span className="rounded-md bg-lilac-100 px-2 py-0.5 text-xs font-medium capitalize text-lilac-600">
            {job.experienceLevel}
          </span>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/70">
          <MapPin size={16} />
          {job.location}
        </p>
        {salary && <p className="mt-1 text-sm font-medium text-ink/80">{salary}</p>}

        <span className="mt-5 rounded-lg border border-ink px-4 py-2 text-center text-sm font-semibold transition group-hover:bg-ink group-hover:text-white">
          View details
        </span>
      </Link>

      <div className="absolute right-4 top-4">
        <SaveButton job={job} />
      </div>
    </div>
  );
}