import { Response } from "express";
import mongoose from "mongoose";
import Application from "../models/Application";
import Job from "../models/Job";
import { AuthRequest } from "../middleware/authMiddleware";
import { applySchema, statusSchema } from "../validators/applicationValidator";
import CandidateProfile from "../models/CandidateProfile";

const formatErrors = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues.map((i) => `${i.path.join(".")}: ${i.message}`);

/* ---------- Candidate ---------- */

export const applyToJob = async (req: AuthRequest, res: Response) => {
  const jobId = req.params.id as string;
  if (!mongoose.isValidObjectId(jobId)) {
    return res.status(400).json({ message: "Invalid job id" });
  }

  const parsed = applySchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: formatErrors(parsed.error.issues),
    });
  }

  try {
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.status !== "open") {
      return res.status(400).json({ message: "This job is no longer accepting applications" });
    }
    if (job.deadline && job.deadline < new Date()) {
      return res.status(400).json({ message: "The application deadline has passed" });
    }

        const profile = await CandidateProfile.findOne({ user: req.user!.id });
    const resumeUrl = parsed.data.resumeUrl ?? profile?.resumeUrl;

    if (!resumeUrl) {
      return res.status(400).json({ message: "Upload your resume before applying" });
    }

    const application = await Application.create({
      ...parsed.data,
      resumeUrl,
      job: job._id,
      candidate: req.user!.id,
    });

    res.status(201).json(application);
  } catch (error: any) {
    // 11000 = duplicate key (unique index on job + candidate)
    if (error?.code === 11000) {
      return res.status(409).json({ message: "You have already applied to this job" });
    }
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response) => {
  try {
    const applications = await Application.find({ candidate: req.user!.id })
      .populate({
        path: "job",
        select: "title location jobType status company",
        populate: { path: "company", select: "name logoUrl" },
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ---------- Recruiter ---------- */

export const getJobApplicants = async (req: AuthRequest, res: Response) => {
  const jobId = req.params.id as string;
  if (!mongoose.isValidObjectId(jobId)) {
    return res.status(400).json({ message: "Invalid job id" });
  }

  try {
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user!.id) {
      return res.status(403).json({ message: "You can only view applicants for your own jobs" });
    }

    const applicants = await Application.find({ job: jobId })
      .populate("candidate", "name email")
      .sort({ createdAt: -1 });

    res.json({ job: { id: job.id, title: job.title }, total: applicants.length, applicants });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateApplicationStatus = async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid application id" });
  }

  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: formatErrors(parsed.error.issues),
    });
  }

  try {
    const application = await Application.findById(id);
    if (!application) return res.status(404).json({ message: "Application not found" });

    const job = await Job.findById(application.job);
    if (!job || job.postedBy.toString() !== req.user!.id) {
      return res.status(403).json({ message: "You can only update applications for your own jobs" });
    }

    application.status = parsed.data.status;
    await application.save();
    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};