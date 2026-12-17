import mongoose, { Schema, Types } from "mongoose";

export interface ICoachWeekly {
  userId: Types.ObjectId;
  weekly: string;
  statSignature: string;
  createdAt: Date;
}

const coachWeeklySchema = new Schema<ICoachWeekly>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  weekly: {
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

coachWeeklySchema.index({ userId: 1 }, { unique: true });

export default mongoose.model<ICoachWeekly>("CoachWeekly", coachWeeklySchema);
