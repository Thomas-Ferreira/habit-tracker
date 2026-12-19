import { createHash } from "node:crypto";
import CoachAnalysis from "../models/CoachAnalysis";
import CoachQuota from "../models/CoachQuota";
import Habit from "../models/Habit";
import HabitLog from "../models/HabitLog";
import type { AnalyticsStats, HabitWeekSummary } from "../models/Stat";
import { getDateRange, getPreviousWeekRange } from "../utils/dateRange";
import {
  buildCoachPrompt,
  buildCoachWeeklyPrompt,
} from "../utils/buildCoachPrompt";
import {
  calculateHabitStats,
  calculateOverallStats,
  calculateStreak,
} from "../utils/habitStats";
import { getLLMProviderAndModel } from "./llm";
import CoachWeekly from "../models/CoachWeekly";

export type CoachAnalysisResult =
  | { status: "ok"; response: string }
  | { status: "no_habits" }
  | { status: "quota_exceeded" };

function calculatePromptStats(
  habits: Awaited<ReturnType<typeof Habit.find>>,
  habitLogs: Awaited<ReturnType<typeof HabitLog.find>>,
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
  return {
    overallStats: calculateOverallStats(habitLogs, start, end, habits, streaks),
    habits: calculateHabitStats(habits, habitLogs, start, end),
  };
}

function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function calculateWeeklyStats(
  habits: Awaited<ReturnType<typeof Habit.find>>,
  habitLogs: Awaited<ReturnType<typeof HabitLog.find>>,
  start: Date,
  end: Date,
): HabitWeekSummary[] {
  const firstDay = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  const lastDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());

  const weekDates: string[] = [];
  const validDates = new Set<string>();
  for (
    const cursor = new Date(firstDay);
    cursor <= lastDay;
    cursor.setDate(cursor.getDate() + 1)
  ) {
    const dateKey = formatDateKey(cursor);
    weekDates.push(dateKey);
    validDates.add(dateKey);
  }

  const completedDatesByHabit = new Map<string, Set<string>>();
  for (const log of habitLogs) {
    if (!log.completed) continue;
    const dateKey = formatDateKey(new Date(log.date));
    if (!validDates.has(dateKey)) continue;

    const habitId = log.habitId.toString();
    const completedDates =
      completedDatesByHabit.get(habitId) ?? new Set<string>();
    completedDates.add(dateKey);
    completedDatesByHabit.set(habitId, completedDates);
  }

  return habits.map((habit) => {
    const habitId = habit._id.toString();
    const completedDates =
      completedDatesByHabit.get(habitId) ?? new Set<string>();
    const days = weekDates.map((date) => ({
      date,
      completed: completedDates.has(date),
    }));

    return {
      habitId,
      name: habit.name,
      category: habit.category,
      days,
      doneCount: days.filter((day) => day.completed).length,
    };
  });
}

function calculateSignature(
  stats: AnalyticsStats,
  provider: string,
  model: string,
): string {
  const normalized = {
    provider,
    model,
    overallStats: stats.overallStats,
    habits: [...stats.habits].sort((a, b) =>
      a.habitId.localeCompare(b.habitId),
    ),
  };
  return createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
}

function getCoachQuotaLimit(): number {
  const configuredLimit = Number(process.env.MAX_ANALYSIS);
  return Number.isInteger(configuredLimit) && configuredLimit > 0
    ? configuredLimit
    : 3;
}

async function canGenerateCoachAnalysis(
  userId: string,
  day: string,
): Promise<boolean> {
  const quota = await CoachQuota.findOne({ userId, day });
  return (quota?.count ?? 0) < getCoachQuotaLimit();
}

async function incrementCoachQuota(
  userId: string,
  day: string,
): Promise<boolean> {
  const limit = getCoachQuotaLimit();
  const filter = { userId, day, count: { $lt: limit } };

  try {
    const updated = await CoachQuota.findOneAndUpdate(
      filter,
      { $inc: { count: 1 } },
      { returnDocument: "after", upsert: true },
    );
    return updated !== null;
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    const updated = await CoachQuota.findOneAndUpdate(
      filter,
      { $inc: { count: 1 } },
      { returnDocument: "after" },
    );
    return updated !== null;
  }
}

export async function generateCoachAnalysis(
  userId: string,
  providerId: string,
  model: string,
): Promise<CoachAnalysisResult> {
  const dateRange = getDateRange();
  if ("error" in dateRange) {
    throw new Error("Unable to create the default date range");
  }
  const { start, end, endExclusive } = dateRange;

  const [habits, logs] = await Promise.all([
    Habit.find({ userId }),
    HabitLog.find({ userId, date: { $gte: start, $lt: endExclusive } }),
  ]);
  if (habits.length === 0) return { status: "no_habits" };

  const stats = calculatePromptStats(habits, logs, start, end);
  const statSignature = calculateSignature(stats, providerId, model);
  const cachedAnalysis = await CoachAnalysis.findOne({ userId });
  if (cachedAnalysis?.statSignature === statSignature) {
    return { status: "ok", response: cachedAnalysis.analysis };
  }

  const day = new Date().toISOString().slice(0, 10);
  if (!(await canGenerateCoachAnalysis(userId, day))) {
    return { status: "quota_exceeded" };
  }

  const prompt = buildCoachPrompt(
    { overallStats: stats.overallStats, habits: stats.habits },
    start,
    end,
  );
  const response = await getLLMProviderAndModel(
    providerId,
    model,
  ).generateResponse(prompt, model);
  if (!(await incrementCoachQuota(userId, day))) {
    return { status: "quota_exceeded" };
  }

  if (cachedAnalysis) {
    await CoachAnalysis.updateOne(
      { userId },
      { analysis: response, statSignature, createdAt: Date.now() },
    );
  } else {
    await CoachAnalysis.create({
      userId,
      analysis: response,
      statSignature,
      createdAt: Date.now(),
    });
  }

  return { status: "ok", response };
}

export async function generateCoachWeekly(
  userId: string,
  providerId: string,
  model: string,
): Promise<CoachAnalysisResult> {
  const dateRange = getPreviousWeekRange();
  if ("error" in dateRange) {
    throw new Error("Unable to create the default date range");
  }
  const { start, end, endExclusive } = dateRange;

  const [habits, logs] = await Promise.all([
    Habit.find({ userId }),
    HabitLog.find({ userId, date: { $gte: start, $lt: endExclusive } }),
  ]);
  if (habits.length === 0) return { status: "no_habits" };

  const stats = calculateWeeklyStats(habits, logs, start, end);
  const statSignature = "testSign"; //TODO LATER
  const cachedWeekly = await CoachWeekly.findOne({ userId });
  if (cachedWeekly?.statSignature === statSignature) {
    return { status: "ok", response: cachedWeekly.weekly };
  }

  const day = new Date().toISOString().slice(0, 10);
  if (!(await canGenerateCoachAnalysis(userId, day))) {
    return { status: "quota_exceeded" };
  }

  const prompt = buildCoachWeeklyPrompt(stats, start, end);
  const response = await getLLMProviderAndModel(
    providerId,
    model,
  ).generateResponse(prompt, model);
  if (!(await incrementCoachQuota(userId, day))) {
    return { status: "quota_exceeded" };
  }

  if (cachedWeekly) {
    await CoachWeekly.updateOne(
      { userId },
      { weekly: response, statSignature, createdAt: Date.now() },
    );
  } else {
    await CoachWeekly.create({
      userId,
      weekly: response,
      statSignature,
      createdAt: Date.now(),
    });
  }

  return { status: "ok", response };
}
