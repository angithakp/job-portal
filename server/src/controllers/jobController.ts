import { Request, Response } from "express";
import mongoose from "mongoose";
import Job from "../models/Job";
import Company from "../models/Company";
import { AuthRequest } from "../middleware/authMiddleware";
import { jobSchema, jobUpdateSchema } from "../validators/jobValidator";

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* ---------- Recruiter ---------- */

export const createJob = async (req: AuthRequest, res: Response) => {
  const parsed = jobSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.issues.map((i) => i.message),
    });
  }

  try {
    const company = await Company.findOne({ owner: req.user!.id });
    if (!company) {
      return res.status(400).json({ message: "Create your company profile first" });
    }

    const job = await Job.create({
      ...parsed.data,
      company: company._id,
      postedBy: req.user!.id,
    });
    res.status(201).json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMyJobs = async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await Job.find({ postedBy: req.user!.id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateJob = async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid job id" });
  }

  const parsed = jobUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.issues.map((i) => i.message),
    });
  }

  try {
    const job = await Job.findById(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user!.id) {
      return res.status(403).json({ message: "You can only edit your own jobs" });
    }

    Object.assign(job, parsed.data);
    await job.save();
    res.json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteJob = async (req: AuthRequest, res: Response) => {
  const id = req.params.id as string;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid job id" });
  }

  try {
    const job = await Job.findById(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user!.id) {
      return res.status(403).json({ message: "You can only delete your own jobs" });
    }

    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ---------- Public ---------- */

export const getJobs = async (req: Request, res: Response) => {
  try {
    const { keyword, location, type, experience } = req.query as Record<string, string>;
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 10, 1), 50);

    const filter: Record<string, unknown> = { status: "open" };

    if (keyword) {
      const regex = new RegExp(escapeRegex(keyword), "i");
      filter.$or = [{ title: regex }, { skills: regex }];
    }
    if (location) filter.location = new RegExp(escapeRegex(location), "i");
    if (type) filter.jobType = type;
    if (experience) filter.experienceLevel = experience;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("company", "name logoUrl location")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Job.countDocuments(filter),
    ]);

    res.json({ jobs, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getJobById = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid job id" });
  }

  try {
    const job = await Job.findById(id).populate("company", "name description website logoUrl location");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};