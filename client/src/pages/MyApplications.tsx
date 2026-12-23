import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import StatusBadge from "../components/StatusBadge";
import type { Application } from "../types";
import { formatDate } from "../utils/format";

export default function MyApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<Application[]>("/candidate/applications")
      .then((res) => setApplications(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="p-8 text-center text-ink/60">Loading...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-ink">My applications</h1>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      {!error && applications.length === 0 && (
        <p className="mt-6 text-ink/60">
          You haven't applied to any jobs yet.{" "}
          <Link to="/" className="font-medium text-lilac-600">
            Browse jobs
          </Link>
        </p>
      )}

      <div className="mt-6 space-y-3">
        {applications.map((app) => (
          <div key={app._id} className="rounded-2xl bg-white ring-1 ring-black/5 p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                {app.job ? (
                  <Link
                    to={`/jobs/${app.job._id}`}
                    className="text-lg font-semibold text-ink hover:text-lilac-600"
                  >
                    {app.job.title}
                  </Link>
                ) : (
                  <p className="text-lg font-semibold text-ink/50">Job no longer available</p>
                )}
                {app.job && (
                  <p className="text-sm text-ink/70">
                    {app.job.company?.name} · {app.job.location}
                  </p>
                )}
              </div>
              <StatusBadge status={app.status} />
            </div>
            <p className="mt-2 text-xs text-ink/50">Applied on {formatDate(app.createdAt)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}