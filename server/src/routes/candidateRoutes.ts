import { Router } from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { getMyProfile, updateMyProfile } from "../controllers/profileController";

const router = Router();

router.use(protect, authorize("candidate"));

router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);

export default router;