import { Schema, model, Document, Types } from "mongoose";

export interface IJob extends Document {
  company: Types.ObjectId;
  postedBy: Types.ObjectId;
  title: string;
  description: string;
  skills: string[];
  location: string;
  jobType: "full-time" | "part-time" | "internship" | "remote";
  experienceLevel: "fresher" | "junior" | "mid" | "senior";
  salaryMin?: number;
  salaryMax?: number;
  deadline?: Date;
  status: "open" | "closed";
}

const jobSchema = new Schema<IJob>(
  {
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    skills: { type: [String], default: [] },
    location: { type: String, required: true, trim: true },
    jobType: {
      type: String,
      enum: ["full-time", "part-time", "internship", "remote"],
      required: true,
    },
    experienceLevel: {
      type: String,
      enum: ["fresher", "junior", "mid", "senior"],
      default: "fresher",
    },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    deadline: { type: Date },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true }
);

export default model<IJob>("Job", jobSchema);