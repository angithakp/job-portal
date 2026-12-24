import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import {
  applyToJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus,
} from "../controllers/applicationController";
import { saveJob, unsaveJob } from "../controllers/savedJobController";

const router = Router();

// Candidate
router.post("/jobs/:id/apply", protect, authorize("candidate"), applyToJob);
router.get("/candidate/applications", protect, authorize("candidate"), getMyApplications);
router.post("/jobs/:id/save", protect, authorize("candidate"), saveJob);
router.delete("/jobs/:id/save", protect, authorize("candidate"), unsaveJob);

// Recruiter
router.get("/recruiter/jobs/:id/applicants", protect, authorize("recruiter"), getJobApplicants);
router.patch("/applications/:id/status", protect, authorize("recruiter"), updateApplicationStatus);

export default router;