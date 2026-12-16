import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import {
  applyToJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
} from "../controllers/applicationController";

const router = Router();

// Candidate
router.post("/jobs/:id/apply", protect, authorize("candidate"), applyToJob);
router.get("/candidate/applications", protect, authorize("candidate"), getMyApplications);

// Recruiter
router.get("/recruiter/jobs/:id/applicants", protect, authorize("recruiter"), getJobApplicants);
router.patch("/applications/:id/status", protect, authorize("recruiter"), updateApplicationStatus);

export default router;