import { Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function RecruiterCta() {
  const { user } = useAuth();

  // Candidates don't need a hiring banner
  if (user && user.role !== "recruiter") return null;

  return (
    <section className="mx-auto mt-16 max-w-6xl px-4">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-12">
        <Building2
          aria-hidden="true"
          className="absolute -right-6 -top-6 h-44 w-44 text-white/5"
          strokeWidth={1}
        />
        <h2 className="relative max-w-xl font-display text-3xl font-bold sm:text-4xl">
          Hiring? Post a job and meet your next teammate.
        </h2>
        <p className="relative mt-3 max-w-lg text-white/70">
          Create a company profile, publish an opening in a few minutes, and review every applicant
          and resume in one place.
        </p>
        <Link
          to={user ? "/recruiter/jobs/new" : "/register"}
          className="relative mt-6 inline-block rounded-lg bg-lilac-300 px-6 py-3 text-sm font-semibold text-ink transition hover:bg-lilac-200"
        >
          {user ? "Post a job" : "Create a recruiter account"}
        </Link>
      </div>
    </section>
  );
}