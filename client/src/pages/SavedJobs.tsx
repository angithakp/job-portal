import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import JobCard from "../components/JobCard";
import JobCardSkeleton from "../components/JobCardSkeleton";
import { useSavedJobs } from "../context/useSavedJobs";

export default function SavedJobs() {
  const { savedJobs, loading } = useSavedJobs();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-ink">Saved jobs</h1>
      <p className="mt-1 text-sm text-ink/60">Jobs you bookmarked to come back to.</p>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl bg-white p-10 text-center ring-1 ring-black/5">
          <Bookmark size={40} className="text-lilac-600" />
          <p className="mt-3 font-semibold">No saved jobs yet</p>
          <p className="text-sm text-ink/60">Tap the bookmark on any job to save it here.</p>
          <Link
            to="/"
            className="mt-4 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink/85"
          >
            Browse jobs
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedJobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}