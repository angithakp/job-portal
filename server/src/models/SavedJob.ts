import { Schema, model, Document, Types } from "mongoose";

export interface ISavedJob extends Document {
  user: Types.ObjectId;
  job: Types.ObjectId;
}

const savedJobSchema = new Schema<ISavedJob>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
  },
  { timestamps: true }
);

// A candidate can save a job only once
savedJobSchema.index({ user: 1, job: 1 }, { unique: true });

export default model<ISavedJob>("SavedJob", savedJobSchema);