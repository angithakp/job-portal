import { Response } from "express";
import Company from "../models/Company";
import { AuthRequest } from "../middleware/authMiddleware";
import { companySchema } from "../validators/companyValidator";

export const createCompany = async (req: AuthRequest, res: Response) => {
  const parsed = companySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.issues.map((i) => i.message),
    });
  }

  try {
    const existing = await Company.findOne({ owner: req.user!.id });
    if (existing) {
      return res.status(409).json({ message: "You already have a company profile" });
    }

    const company = await Company.create({ ...parsed.data, owner: req.user!.id });
    res.status(201).json(company);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMyCompany = async (req: AuthRequest, res: Response) => {
  try {
    const company = await Company.findOne({ owner: req.user!.id });
    if (!company) return res.status(404).json({ message: "No company profile yet" });
    res.json(company);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateMyCompany = async (req: AuthRequest, res: Response) => {
  const parsed = companySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.issues.map((i) => i.message),
    });
  }

  try {
    const company = await Company.findOneAndUpdate(
      { owner: req.user!.id },
      parsed.data,
      { returnDocument: "after" }
    );
    if (!company) return res.status(404).json({ message: "No company profile yet" });
    res.json(company);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};