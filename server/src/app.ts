import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import companyRoutes from "./routes/companyRoutes";
import jobRoutes from "./routes/jobRoutes";
import recruiterRoutes from "./routes/recruiterRoutes";
import applicationRoutes from "./routes/applicationRoutes";
import candidateRoutes from "./routes/candidateRoutes";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Job Portal API is running" });
});
app.use("/api/auth", authRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/recruiter", recruiterRoutes);
app.use("/api", applicationRoutes);
app.use("/api/candidate", candidateRoutes);

export default app;