import mongoose, { Document, Schema, Types } from "mongoose"

export interface IHabitLog extends Document {
  userId: Types.ObjectId,
  habitId: Types.ObjectId,
  date: Date,
  completed: boolean,
  createdAt: Date
}

export interface CreateHabitLogRequest {
  habitId: string,
  completed: boolean,
}

const habitLogSchema = new Schema<IHabitLog>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  habitId: {
    type: Schema.Types.ObjectId,
    ref: "Habit",
    required: true
  },
  date: {
    type: Date,
    default: () => {
      const today = new Date();
      return new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
    }
  },
  completed: {
    type: Boolean,
    default: false,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

habitLogSchema.index({ userId: 1, habitId: 1, date: 1 });

export default mongoose.model<IHabitLog>("HabitLog", habitLogSchema)
