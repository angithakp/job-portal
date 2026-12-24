import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  const links: { to: string; label: string }[] = [{ to: "/", label: "Home" }];
  if (user) links.push({ to: "/dashboard", label: "Dashboard" });
  if (user?.role === "candidate") {
    links.push({ to: "/applications", label: "My applications" });
    links.push({ to: "/profile", label: "Profile" });
    links.push({ to: "/saved", label: "Saved" });
  }
  if (user?.role === "recruiter") {
    links.push({ to: "/recruiter/jobs", label: "My jobs" });
    links.push({ to: "/recruiter/analytics", label: "Analytics" });
    links.push({ to: "/recruiter/jobs/new", label: "Post a job" });
    links.push({ to: "/company", label: "Company" });
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3 py-1.5 text-sm font-medium transition ${
      isActive ? "bg-white/70 text-ink" : "text-ink/70 hover:text-ink"
    }`;

  const darkButton =
    "rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink/85";

  return (
    <header className="sticky top-0 z-30 bg-lilac-200/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="font-display font-display text-3xl font-bold text-ink">
          Job Portal<span className="text-rose-500">.</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-ink/60">{user.name}</span>
              <button onClick={handleLogout} className={darkButton}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-ink/80 hover:text-ink">
                Login
              </Link>
              <Link to="/register" className={darkButton}>
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-ink md:hidden"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-lilac-300 px-4 pb-4 pt-2 md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-white/70" : "text-ink/70"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-2">
            {user ? (
              <button onClick={handleLogout} className={`${darkButton} w-full`}>
                Logout ({user.name})
              </button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-ink px-4 py-2 text-center text-sm font-semibold">
                  Login
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className={`${darkButton} flex-1 text-center`}>
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}