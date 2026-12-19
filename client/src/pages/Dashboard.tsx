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

  if (loading) return <p className="mt-6 text-slate-500">Loading...</p>;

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
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total jobs</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{jobs.length}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Open jobs</p>
          <p className="mt-1 text-3xl font-bold text-green-600">{open}</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Closed jobs</p>
          <p className="mt-1 text-3xl font-bold text-slate-500">{jobs.length - open}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Link to="/recruiter/jobs" className="rounded-xl bg-white p-5 shadow-sm hover:shadow-md">
          <h2 className="font-semibold text-slate-900">My jobs</h2>
          <p className="mt-1 text-sm text-slate-500">Edit, close and review applicants</p>
        </Link>
        <Link
          to="/recruiter/jobs/new"
          className="rounded-xl bg-white p-5 shadow-sm hover:shadow-md"
        >
          <h2 className="font-semibold text-slate-900">Post a job</h2>
          <p className="mt-1 text-sm text-slate-500">Create a new opening</p>
        </Link>
        <Link to="/company" className="rounded-xl bg-white p-5 shadow-sm hover:shadow-md">
          <h2 className="font-semibold text-slate-900">{company?.name ?? "Company profile"}</h2>
          <p className="mt-1 text-sm text-slate-500">Update your company details</p>
        </Link>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Hello, {user?.name}</h1>
      <p className="mt-2 text-slate-600">
        You are logged in as a <span className="font-medium">{user?.role}</span>.
      </p>

      {user?.role === "candidate" && (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Link to="/" className="rounded-xl bg-white p-5 shadow-sm hover:shadow-md">
            <h2 className="font-semibold text-slate-900">Browse jobs</h2>
            <p className="mt-1 text-sm text-slate-500">Search open positions</p>
          </Link>
          <Link to="/applications" className="rounded-xl bg-white p-5 shadow-sm hover:shadow-md">
            <h2 className="font-semibold text-slate-900">My applications</h2>
            <p className="mt-1 text-sm text-slate-500">Track your application status</p>
          </Link>
          <Link to="/profile" className="rounded-xl bg-white p-5 shadow-sm hover:shadow-md">
            <h2 className="font-semibold text-slate-900">My profile</h2>
            <p className="mt-1 text-sm text-slate-500">Skills, education and resume</p>
          </Link>
        </div>
      )}

      {user?.role === "recruiter" && <RecruiterSummary />}
    </div>
  );
}