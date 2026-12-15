import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import {
  createJob,
  getMyJobs,
  updateJob,
  deleteJob,
} from "../controllers/jobController";

const router = Router();

router.use(protect, authorize("recruiter"));

router.post("/jobs", createJob);
router.get("/jobs", getMyJobs);
router.put("/jobs/:id", updateJob);
router.delete("/jobs/:id", deleteJob);

export default router;