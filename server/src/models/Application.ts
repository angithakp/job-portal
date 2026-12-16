import { Schema, model, Document, Types } from "mongoose";

export type ApplicationStatus = "applied" | "shortlisted" | "rejected" | "hired";

export interface IApplication extends Document {
  job: Types.ObjectId;
  candidate: Types.ObjectId;
  coverLetter?: string;
  resumeUrl?: string;
  status: ApplicationStatus;
}

const applicationSchema = new Schema<IApplication>(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    coverLetter: { type: String, maxlength: 2000 },
    resumeUrl: { type: String },
    status: {
      type: String,
      enum: ["applied", "shortlisted", "rejected", "hired"],
      default: "applied",
    },
  },
  { timestamps: true }
);

// One application per candidate per job
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

export default model<IApplication>("Application", applicationSchema);