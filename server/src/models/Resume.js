import { Schema, model } from "mongoose";

const resumeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    latestVersion: { type: Number, default: 1 },
  },
  { timestamps: true },
);

const versionSchema = new Schema(
  {
    resumeId: { type: Schema.Types.ObjectId, ref: "Resume", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    number: { type: Number, required: true },
    source: { type: String, enum: ["upload", "rewrite"], required: true },
    rawText: { type: String, required: true },
    parsed: { type: Schema.Types.Mixed },
    pages: { type: Number },
  },
  { timestamps: true },
);
versionSchema.index({ resumeId: 1, number: 1 }, { unique: true });

export const Resume = model("Resume", resumeSchema);
export const Version = model("Version", versionSchema);
