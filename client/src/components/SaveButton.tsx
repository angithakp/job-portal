import { Bookmark } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { useSavedJobs } from "../context/useSavedJobs";
import type { Job } from "../types";

interface Props {
  job: Job;
  withLabel?: boolean;
}

export default function SaveButton({ job, withLabel = false }: Props) {
  const { user } = useAuth();
  const { isSaved, toggleSaved } = useSavedJobs();

  // Only candidates can save jobs
  if (user?.role !== "candidate") return null;

  const saved = isSaved(job._id);
  const base = "inline-flex items-center gap-1.5 rounded-full transition";
  const style = withLabel
    ? `${base} border px-3 py-1.5 text-sm font-medium ${
        saved ? "border-ink bg-ink text-white" : "border-lilac-400 text-ink hover:border-ink"
      }`
    : `${base} h-9 w-9 justify-center ${
        saved ? "bg-ink text-white" : "bg-lilac-100 text-ink/70 hover:bg-lilac-200 hover:text-ink"
      }`;

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved jobs" : "Save job"}
      onClick={() => void toggleSaved(job)}
      className={style}
    >
      <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
      {withLabel && (saved ? "Saved" : "Save job")}
    </button>
  );
}