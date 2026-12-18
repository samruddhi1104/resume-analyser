import { Schema, model } from "mongoose";

const analysisModelSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    versionId: { type: Schema.Types.ObjectId, ref: "Version", required: true },
    targetRole: { type: String, required: true },
    level: { type: String, default: "student" },
    score: { type: Number, required: true },
    result: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

export const Analysis = model("Analysis", analysisModelSchema);
