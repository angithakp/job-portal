import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import {
  createJob,
  getMyJobs,
  updateJob,
  deleteJob,
} from "../controllers/jobController";
import { getRecruiterStats } from "../controllers/statsController";

const router = Router();

router.use(protect, authorize("recruiter"));
router.get("/stats", getRecruiterStats);

router.post("/jobs", createJob);
router.get("/jobs", getMyJobs);
router.put("/jobs/:id", updateJob);
router.delete("/jobs/:id", deleteJob);

export default router;