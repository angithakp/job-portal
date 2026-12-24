import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/useAuth";
import type { Company, MyJob } from "../types";

function RecruiterSummary() {
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<MyJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<Company>("/company/me").catch(() => null),
      api.get<MyJob[]>("/recruiter/jobs").catch(() => null),
    ])
      .then(([c, j]) => {
        setCompany(c ? c.data : null);
        setJobs(j ? j.data : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="mt-6 text-ink/60">Loading...</p>;

  const open = jobs.filter((j) => j.status === "open").length;

  return (
    <>
      {!company && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          You need a company profile before you can post jobs.{" "}
          <Link to="/company" className="font-medium underline">
            Create it now
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm">
          <p className="text-sm text-ink/60">Total jobs</p>
          <p className="mt-1 text-3xl font-bold text-ink">{jobs.length}</p>
        </div>
        <div className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm">
          <p className="text-sm text-ink/60">Open jobs</p>
          <p className="mt-1 text-3xl font-bold text-green-600">{open}</p>
        </div>
        <div className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm">
          <p className="text-sm text-ink/60">Closed jobs</p>
          <p className="mt-1 text-3xl font-bold text-ink/60">
            {jobs.length - open}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/recruiter/jobs"
          className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm hover:shadow-md"
        >
          <h2 className="font-semibold text-ink">My jobs</h2>
          <p className="mt-1 text-sm text-ink/60">
            Edit, close and review applicants
          </p>
        </Link>
        <Link
          to="/recruiter/jobs/new"
          className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm hover:shadow-md"
        >
          <h2 className="font-semibold text-ink">Post a job</h2>
          <p className="mt-1 text-sm text-ink/60">Create a new opening</p>
        </Link>
        <Link
          to="/company"
          className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm hover:shadow-md"
        >
          <h2 className="font-semibold text-ink">
            {company?.name ?? "Company profile"}
          </h2>
          <p className="mt-1 text-sm text-ink/60">
            Update your company details
          </p>
        </Link>
        <Link
          to="/recruiter/analytics"
          className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 hover:shadow-md"
        >
          <h2 className="font-semibold text-ink">Analytics</h2>
          <p className="mt-1 text-sm text-ink/60">Charts for your applicants</p>
        </Link>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-ink">
        Hello, {user?.name}
      </h1>
      <p className="mt-2 text-ink/70">
        You are logged in as a <span className="font-medium">{user?.role}</span>
        .
      </p>

      {user?.role === "candidate" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/"
            className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm hover:shadow-md"
          >
            <h2 className="font-semibold text-ink">Browse jobs</h2>
            <p className="mt-1 text-sm text-ink/60">Search open positions</p>
          </Link>
          <Link
            to="/applications"
            className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm hover:shadow-md"
          >
            <h2 className="font-semibold text-ink">My applications</h2>
            <p className="mt-1 text-sm text-ink/60">
              Track your application status
            </p>
          </Link>
          <Link
            to="/profile"
            className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm hover:shadow-md"
          >
            <h2 className="font-semibold text-ink">My profile</h2>
            <p className="mt-1 text-sm text-ink/60">
              Skills, education and resume
            </p>
          </Link>
          <Link
            to="/saved"
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 hover:shadow-md"
          >
            <h2 className="font-semibold text-ink">Saved jobs</h2>
            <p className="mt-1 text-sm text-ink/60">Jobs you bookmarked</p>
          </Link>
        </div>
      )}

      {user?.role === "recruiter" && <RecruiterSummary />}
    </div>
  );
}
