import { Router, Request, Response, NextFunction } from "express";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import upload from "../middleware/uploadMiddleware";
import {
  getMyProfile,
  updateMyProfile,
  uploadResume,
} from "../controllers/profileController";
import { getSavedJobs } from "../controllers/savedJobController";

const router = Router();

router.use(protect, authorize("candidate"));

router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);

router.get("/saved", getSavedJobs);

// Wrap multer so its errors (wrong type, too large) come back as clean JSON
router.post(
  "/resume",
  (req: Request, res: Response, next: NextFunction) => {
    upload.single("resume")(req, res, (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : "Upload error";
        return res.status(400).json({ message });
      }
      next();
    });
  },
  uploadResume
);

export default router;