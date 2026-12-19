import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = "text-slate-700 hover:text-indigo-600";

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-indigo-600">
          Job Portal
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link to="/dashboard" className={linkClass}>
                Dashboard
              </Link>
              {user.role === "candidate" && (
                <>
                  <Link to="/applications" className={linkClass}>
                    My applications
                  </Link>
                  <Link to="/profile" className={linkClass}>
                    Profile
                  </Link>
                </>
              )}
              {user.role === "recruiter" && (
                <>
                  <Link to="/recruiter/jobs" className={linkClass}>
                    My jobs
                  </Link>
                  <Link to="/recruiter/jobs/new" className={linkClass}>
                    Post a job
                  </Link>
                  <Link to="/company" className={linkClass}>
                    Company
                  </Link>
                </>
              )}
              <span className="text-slate-500">
                {user.name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={linkClass}>
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-500"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
