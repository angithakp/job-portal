import { Response } from "express";
import CandidateProfile from "../models/CandidateProfile";
import { AuthRequest } from "../middleware/authMiddleware";
import { profileSchema } from "../validators/profileValidator";

export const getMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await CandidateProfile.findOne({ user: req.user!.id });
    // A new candidate has no profile yet, so return an empty one
    res.json(profile ?? { skills: [], education: [], experience: [] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateMyProfile = async (req: AuthRequest, res: Response) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    });
  }

  try {
    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user!.id },
      parsed.data,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(profile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};