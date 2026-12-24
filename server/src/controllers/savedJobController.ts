import { Response } from "express";
import mongoose from "mongoose";
import SavedJob from "../models/SavedJob";
import Job from "../models/Job";
import { AuthRequest } from "../middleware/authMiddleware";

export const saveJob = async (req: AuthRequest, res: Response) => {
  const jobId = req.params.id as string;
  if (!mongoose.isValidObjectId(jobId)) {
    return res.status(400).json({ message: "Invalid job id" });
  }

  try {
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    await SavedJob.create({ user: req.user!.id, job: jobId });
    res.status(201).json({ saved: true });
  } catch (error: any) {
    // Already saved: treat as success so the button can't get out of sync
    if (error?.code === 11000) return res.json({ saved: true });
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const unsaveJob = async (req: AuthRequest, res: Response) => {
  const jobId = req.params.id as string;
  if (!mongoose.isValidObjectId(jobId)) {
    return res.status(400).json({ message: "Invalid job id" });
  }

  try {
    await SavedJob.deleteOne({ user: req.user!.id, job: jobId });
    res.json({ saved: false });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getSavedJobs = async (req: AuthRequest, res: Response) => {
  try {
    const saved = await SavedJob.find({ user: req.user!.id })
      .sort({ createdAt: -1 })
      .populate({
        path: "job",
        populate: { path: "company", select: "name logoUrl location" },
      });

    // A job deleted by its recruiter comes back as null, so skip it
    const jobs = saved.map((entry) => entry.job).filter(Boolean);
    res.json(jobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};