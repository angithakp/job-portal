import { Schema, model, Document, Types } from "mongoose";

export interface ICompany extends Document {
  owner: Types.ObjectId;
  name: string;
  description: string;
  website?: string;
  logoUrl?: string;
  location: string;
  isApproved: boolean;
}

const companySchema = new Schema<ICompany>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    website: { type: String, trim: true },
    logoUrl: { type: String },
    location: { type: String, required: true, trim: true },
    // Stays true for now. We'll switch to admin approval in the admin step.
    isApproved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default model<ICompany>("Company", companySchema);