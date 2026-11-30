import mongoose, { Document, ObjectId, Schema } from "mongoose";

export interface ICoachAnalysis extends Document {
  userId: ObjectId;
  analysis: string;
  statSignature: string;
  createdAt: Date;
}

const coachAnalysisSchema = new Schema<ICoachAnalysis>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  analysis: {
    type: String,
    required: true,
  },
  statSignature: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

coachAnalysisSchema.index({ userId: 1 }, { unique: true });

export default mongoose.model<ICoachAnalysis>(
  "CoachAnalysis",
  coachAnalysisSchema,
);
