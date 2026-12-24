import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import api from "../services/api";
import { useAuth } from "./useAuth";
import type { Job } from "../types";

interface SavedJobsValue {
  savedJobs: Job[];
  loading: boolean;
  isSaved: (jobId: string) => boolean;
  toggleSaved: (job: Job) => Promise<void>;
}

export const SavedJobsContext = createContext<SavedJobsValue | null>(null);

export function SavedJobsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const isCandidate = user?.role === "candidate";
  const userId = user?.id;

  useEffect(() => {
    let cancelled = false;

    if (!isCandidate) {
      setSavedJobs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .get<Job[]>("/candidate/saved")
      .then((res) => {
        if (!cancelled) setSavedJobs(res.data);
      })
      .catch(() => {
        if (!cancelled) setSavedJobs([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isCandidate, userId]);

  const isSaved = (jobId: string) => savedJobs.some((j) => j._id === jobId);

  // Optimistic: the bookmark changes instantly and reverts if the server refuses
  const toggleSaved = async (job: Job) => {
    const wasSaved = isSaved(job._id);

    setSavedJobs((list) =>
      wasSaved ? list.filter((j) => j._id !== job._id) : [job, ...list]
    );

    try {
      if (wasSaved) await api.delete(`/jobs/${job._id}/save`);
      else await api.post(`/jobs/${job._id}/save`);
    } catch {
      setSavedJobs((list) =>
        wasSaved ? [job, ...list] : list.filter((j) => j._id !== job._id)
      );
    }
  };

  return (
    <SavedJobsContext.Provider value={{ savedJobs, loading, isSaved, toggleSaved }}>
      {children}
    </SavedJobsContext.Provider>
  );
}