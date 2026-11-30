import mongoose, { Schema, Types } from "mongoose";

export interface ICoachQuota {
  userId: Types.ObjectId;
  day: string;
  count: number;
}

const coachQuota = new Schema<ICoachQuota>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  day: {
    type: String,
    required: true,
  },
  count: {
    type: Number,
    required: true,
    default: 0,
  },
});

coachQuota.index({ userId: 1, day: 1 }, { unique: true });

export default mongoose.model<ICoachQuota>("CoachQuota", coachQuota);
