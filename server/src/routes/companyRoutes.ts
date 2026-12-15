import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import {
  createCompany,
  getMyCompany,
  updateMyCompany,
} from "../controllers/companyController";

const router = Router();

router.use(protect, authorize("recruiter"));

router.post("/", createCompany);
router.get("/me", getMyCompany);
router.put("/me", updateMyCompany);

export default router;