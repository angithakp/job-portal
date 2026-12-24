import { Response } from "express";
import mongoose from "mongoose";
import Job from "../models/Job";
import Application from "../models/Application";
import { AuthRequest } from "../middleware/authMiddleware";

const DAYS = 14;

export const getRecruiterStats = async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await Job.find({ postedBy: req.user!.id }).select("title status");
    const jobIds = jobs.map((j) => new mongoose.Types.ObjectId(j.id));

    // Start of the day, DAYS - 1 days ago (UTC)
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (DAYS - 1));

    const [statusRows, perJobRows, dailyRows] = await Promise.all([
      Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: "$job", count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { job: { $in: jobIds }, createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Make sure every status appears, even with 0
    const byStatus: Record<string, number> = {
      applied: 0,
      shortlisted: 0,
      rejected: 0,
      hired: 0,
    };
    statusRows.forEach((row) => {
      byStatus[row._id] = row.count;
    });

    const perJobCount = new Map<string, number>(
      perJobRows.map((row) => [String(row._id), row.count as number])
    );
    const perJob = jobs
      .map((job) => ({
        jobId: job.id as string,
        title: job.title,
        status: job.status,
        applicants: perJobCount.get(job.id) ?? 0,
      }))
      .sort((a, b) => b.applicants - a.applicants);

    // One entry per day, including days with no applications
    const dailyCount = new Map<string, number>(
      dailyRows.map((row) => [row._id as string, row.count as number])
    );
    const daily = Array.from({ length: DAYS }, (_, i) => {
      const day = new Date(since);
      day.setUTCDate(since.getUTCDate() + i);
      const date = day.toISOString().slice(0, 10);
      return { date, count: dailyCount.get(date) ?? 0 };
    });

    const openJobs = jobs.filter((j) => j.status === "open").length;

    res.json({
      totals: {
        jobs: jobs.length,
        openJobs,
        closedJobs: jobs.length - openJobs,
        applicants: Object.values(byStatus).reduce((sum, n) => sum + n, 0),
      },
      byStatus,
      perJob,
      daily,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};