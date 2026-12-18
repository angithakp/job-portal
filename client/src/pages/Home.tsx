import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import JobCard from "../components/JobCard";
import type { JobsResponse } from "../types";

const emptyFilters = { keyword: "", location: "", type: "", experience: "" };

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function Home() {
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<JobsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900">Find your next job</h1>
      <p className="mt-1 text-slate-600">Search open positions from companies hiring now.</p>

      <form
        onSubmit={handleSearch}
        className="mt-6 grid gap-3 rounded-xl bg-white p-4 shadow-sm md:grid-cols-5"
      >
        <input
          id="keyword"
          name="keyword"
          placeholder="Job title or skill"
          value={filters.keyword}
          onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
          className={inputClass}
        />
        <input
          id="location"
          name="location"
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          className={inputClass}
        />
        <select
          id="type"
          name="type"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className={inputClass}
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
          value={filters.experience}
          onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
          className={inputClass}
        >
          <option value="">Any experience</option>
          <option value="fresher">Fresher</option>
          <option value="junior">Junior</option>
          <option value="mid">Mid</option>
          <option value="senior">Senior</option>
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      {loading ? (
        <p className="mt-10 text-center text-slate-500">Loading jobs...</p>
      ) : data && data.jobs.length > 0 ? (
        <>
          <p className="mt-6 text-sm text-slate-500">
            {data.total} job{data.total === 1 ? "" : "s"} found
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {data.jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          {data.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page <= 1}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {data.page} of {data.pages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= data.pages}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        !error && <p className="mt-10 text-center text-slate-500">No jobs match your search.</p>
      )}
    </div>
  );
}