import type { IHabitLog } from "../models/HabitLog";
import type { IHabit } from "../models/Habit";
import type { AnalyticsStats } from "../models/Stat";
import CoachQuota from "../models/CoachQuota";
import {
  calculateHabitStats,
  calculateOverallStats,
  calculateStreak,
} from "./habitStats";
import { createHash } from "node:crypto";

export function calculatePromptStats(
  habits: IHabit[],
  habitLogs: IHabitLog[],
  start: Date,
  end: Date,
): AnalyticsStats {
  const streaks = habits.map((habit) =>
    calculateStreak(
      habitLogs.filter(
        (log) => log.habitId.toString() === habit._id.toString(),
      ),
      start,
      end,
      habit.frequency,
      habit.createdAt,
    ),
  );
  const habitStats = calculateHabitStats(habits, habitLogs, start, end);
  const overallStats = calculateOverallStats(
    habitLogs,
    start,
    end,
    habits,
    streaks,
  );

  return {
    overallStats,
    habits: habitStats,
  };
}

export async function reserveCoachQuota(
  userId: string,
  day: string,
  limit: number,
): Promise<boolean> {
  try {
    await CoachQuota.updateOne(
      { userId, day },
      { $setOnInsert: { count: 0 } },
      { upsert: true },
    );

    const updated = await CoachQuota.findOneAndUpdate(
      { userId, day, count: { $lt: limit } },
      { $inc: { count: 1 } },
      { returnDocument: "after" },
    );
    return updated != null;
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return false;
    throw err;
  }
}

export function calculateSignature(stats: AnalyticsStats): string {
  const normalized = {
    overallStats: stats.overallStats,
    habits: [...stats.habits].sort((a, b) =>
      a.habitId.localeCompare(b.habitId),
    ),
  };
  const hash = createHash("sha256")
    .update(JSON.stringify(normalized))
    .digest("hex");
  return hash;
}
