import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import JobCard from "../components/JobCard";
import type { JobsResponse } from "../types";
import JobCardSkeleton from "../components/JobCardSkeleton";
import CategoryCards from "../components/CategoryCards";
import type { CategoryFilter } from "../components/CategoryCards";
import HowItWorks from "../components/HowItWorks";
import RecruiterCta from "../components/RecruiterCta";
import Faq from "../components/Faq";
import { SearchX } from "lucide-react";

const emptyFilters = { keyword: "", location: "", type: "", experience: "" };
const popularTags = ["React", "Node.js", "TypeScript", "Python", "Django", "MongoDB", "Angular", "Java"];

const selectClass =
  "rounded-lg border border-lilac-400 bg-white px-3 py-2 text-sm outline-none focus:border-ink";

export default function Home() {
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<JobsResponse | null>(null);
  const [stats, setStats] = useState<{ open: number; fresher: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const resultsRef = useRef<HTMLDivElement>(null);

  // Real numbers for the stat cards
  useEffect(() => {
    Promise.all([
      api.get<JobsResponse>("/jobs", { params: { limit: 1 } }),
      api.get<JobsResponse>("/jobs", { params: { limit: 1, experience: "fresher" } }),
    ])
      .then(([all, fresher]) =>
        setStats({ open: all.data.total, fresher: fresher.data.total })
      )
      .catch(() => setStats(null));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    api
      .get<JobsResponse>("/jobs", { params: { ...applied, page, limit: 6 } })
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applied, page]);

  const scrollToResults = () =>
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
    scrollToResults();
  };

  const handleTag = (tag: string) => {
    const next = { ...emptyFilters, keyword: tag };
    setFilters(next);
    setApplied(next);
    setPage(1);
    scrollToResults();
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  };

  const applyCategory = (filter: CategoryFilter) => {
  const next = { ...emptyFilters, ...filter };
  setFilters(next);
  setApplied(next);
  setPage(1);
  scrollToResults();
};

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 md:grid-cols-[1.3fr_1fr] md:pt-14">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight text-ink sm:text-5xl md:text-6xl">
            Find the job you actually want.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-ink/70">
            Browse open roles from companies hiring right now, apply in a minute, and track every
            application in one place.
          </p>

          <p className="mt-8 text-sm font-medium text-ink/60">Popular searches</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {popularTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTag(tag)}
                className="rounded-md border border-ink/60 px-3 py-1 text-sm text-ink/80 transition hover:bg-ink hover:text-white"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex min-h-64 flex-col items-center justify-center gap-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="absolute left-2 top-0 h-14 w-14 text-lilac-600"
          >
            <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" />
          </svg>

          {stats && (
            <>
              <div className="w-full max-w-xs rounded-2xl bg-lilac-300/70 p-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500 text-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="7" width="18" height="13" rx="2" />
                    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                    <path d="M3 13h18" />
                  </svg>
                </div>
                <p className="mt-3 text-2xl font-bold">{stats.open}</p>
                <p className="text-sm text-ink/60">Open jobs</p>
              </div>
              <div className="w-full max-w-xs rounded-2xl bg-lilac-300/70 p-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-300 text-ink">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                    <path d="M12 3l2.6 5.6L20 11l-5.4 2.4L12 19l-2.6-5.6L4 11l5.4-2.4z" />
                  </svg>
                </div>
                <p className="mt-3 text-2xl font-bold">{stats.fresher}</p>
                <p className="text-sm text-ink/60">Open to freshers</p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Jobs panel */}
      <section className="mx-auto max-w-6xl px-4">
        <div
          ref={resultsRef}
          className="scroll-mt-24 rounded-3xl border border-ink/40 bg-lilac-300/60 p-5 sm:p-8"
        >
          <form onSubmit={handleSearch}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h2 className="font-display text-2xl font-bold">Latest jobs</h2>

              <div className="flex w-full flex-col gap-1 rounded-2xl bg-white ring-1 ring-black/5 p-1.5 sm:flex-row sm:items-center md:max-w-xl">
                <input
                  id="keyword"
                  name="keyword"
                  aria-label="Job title or skill"
                  placeholder="Job title or skill"
                  value={filters.keyword}
                  onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                  className="flex-1 bg-transparent px-3 py-2 text-sm outline-none sm:border-r sm:border-slate-200"
                />
                <input
                  id="location"
                  name="location"
                  aria-label="Location"
                  placeholder="Location"
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                  className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-ink px-5 py-2 text-sm font-semibold text-white hover:bg-ink/85"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  Search
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <select
                id="type"
                name="type"
                aria-label="Job type"
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className={selectClass}
              >
                <option value="">Any type</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="remote">Remote</option>
              </select>
              <select
                id="experience"
                name="experience"
                aria-label="Experience level"
                value={filters.experience}
                onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
                className={selectClass}
              >
                <option value="">Any experience</option>
                <option value="fresher">Fresher</option>
                <option value="junior">Junior</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
              </select>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink/70 underline-offset-2 hover:underline"
              >
                Reset
              </button>
            </div>
          </form>

          {error && (
            <p className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          )}

          {loading ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
  {Array.from({ length: 6 }).map((_, i) => (
    <JobCardSkeleton key={i} />
  ))}
</div>
          ) : data && data.jobs.length > 0 ? (
            <>
              <p className="mt-6 text-sm text-ink/60">
                {data.total} job{data.total === 1 ? "" : "s"} found
              </p>
              <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              {data.pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                  <button
                    onClick={() => setPage((p) => p - 1)}
                    disabled={page <= 1}
                    className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-ink/70">
                    Page {data.page} of {data.pages}
                  </span>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= data.pages}
                    className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            !error && (
  <div className="mt-10 flex flex-col items-center text-center">
    <SearchX size={40} className="text-lilac-600" />
    <p className="mt-3 font-semibold">No jobs match your search</p>
    <p className="text-sm text-ink/60">Try a different keyword or clear the filters.</p>
    <button
      type="button"
      onClick={handleReset}
      className="mt-4 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink/85"
    >
      Clear filters
    </button>
  </div>
)
          )}
        </div>
      </section>
      <CategoryCards onSelect={applyCategory} />
<HowItWorks />
<RecruiterCta />
<Faq />
    </div>
  );
}