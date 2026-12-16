import { Schema, model, Document, Types } from "mongoose";

export interface ICandidateProfile extends Document {
  user: Types.ObjectId;
  phone?: string;
  location?: string;
  headline?: string;
  skills: string[];
  education: { degree: string; institute: string; year?: number }[];
  experience: { title: string; company: string; years?: number }[];
  resumeUrl?: string;
}

const profileSchema = new Schema<ICandidateProfile>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },
    headline: { type: String, trim: true },
    skills: { type: [String], default: [] },
    education: {
      type: [
        {
          degree: { type: String, required: true },
          institute: { type: String, required: true },
          year: { type: Number },
          _id: false,
        },
      ],
      default: [],
    },
    experience: {
      type: [
        {
          title: { type: String, required: true },
          company: { type: String, required: true },
          years: { type: Number },
          _id: false,
        },
      ],
      default: [],
    },
    resumeUrl: { type: String },
  },
  { timestamps: true }
);

export default model<ICandidateProfile>("CandidateProfile", profileSchema);