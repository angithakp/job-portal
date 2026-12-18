import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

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

      {user?.role === "recruiter" && (
        <p className="mt-6 text-slate-500">Recruiter tools are coming in the next step.</p>
      )}
    </div>
  );
}