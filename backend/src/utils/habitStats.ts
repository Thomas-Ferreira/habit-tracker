import type { IHabitLog } from "../models/HabitLog";
import type { IHabit } from "../models/Habit";
import type { AnalyticsStats, BaseStat, HabitStat } from "../models/Stat";
import mongoose, { Schema, Types } from "mongoose";
import CoachQuota from "../models/CoachQuota";

type HabitFrequency = IHabit["frequency"];

function getCalendarDayNumber(date: Date): number {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}

function getPeriodNumber(date: Date, frequency: HabitFrequency): number {
  if (frequency === "daily") return getCalendarDayNumber(date);
  if (frequency === "weekly")
    return Math.floor((getCalendarDayNumber(date) + 3) / 7);
  return date.getFullYear() * 12 + date.getMonth();
}

function getExpectedPeriods(
  startDate: Date,
  endDate: Date,
  createdAt: Date,
  frequency: HabitFrequency,
): Set<number> {
  const firstDate =
    getCalendarDayNumber(startDate) >= getCalendarDayNumber(createdAt)
      ? startDate
      : createdAt;
  const cursor = new Date(
    firstDate.getFullYear(),
    firstDate.getMonth(),
    firstDate.getDate(),
  );
  const lastDay = getCalendarDayNumber(endDate);
  const periods = new Set<number>();

  while (getCalendarDayNumber(cursor) <= lastDay) {
    periods.add(getPeriodNumber(cursor, frequency));
    cursor.setDate(cursor.getDate() + 1);
  }

  return periods;
}

export function calculateStreak(
  logs: IHabitLog[],
  startDate: Date,
  endDate: Date,
  frequency: HabitFrequency,
  createdAt: Date,
): number {
  const startPeriod = Math.max(
    getPeriodNumber(startDate, frequency),
    getPeriodNumber(createdAt, frequency),
  );
  let endPeriod = getPeriodNumber(endDate, frequency);
  const completedPeriods = new Set<number>();
  const loggedPeriods = new Set<number>();

  for (const log of logs) {
    const date = new Date(log.date);
    const day = getCalendarDayNumber(date);
    if (
      day < getCalendarDayNumber(startDate) ||
      day > getCalendarDayNumber(endDate)
    )
      continue;
    if (day < getCalendarDayNumber(createdAt)) continue;
    const period = getPeriodNumber(date, frequency);
    loggedPeriods.add(period);
    if (log.completed) completedPeriods.add(period);
  }

  const today = new Date();
  if (
    endPeriod === getPeriodNumber(today, frequency) &&
    !completedPeriods.has(endPeriod) &&
    (frequency !== "daily" || !loggedPeriods.has(endPeriod))
  )
    endPeriod--;

  let currentStreak = 0;
  for (let period = endPeriod; period >= startPeriod; period--) {
    if (!completedPeriods.has(period)) break;
    currentStreak++;
  }

  if (endPeriod < startPeriod) return 0;
  return currentStreak;
}

export function calculateCompletionRate(
  logs: IHabitLog[],
  startDate: Date,
  endDate: Date,
  habits: IHabit[],
): number {
  const startDay = getCalendarDayNumber(startDate);
  const endDay = getCalendarDayNumber(endDate);
  if (endDay < startDay || habits.length === 0) return 0;

  const expectedPeriods = new Map<string, Set<number>>();
  const habitsById = new Map<string, IHabit>();
  for (const habit of habits) {
    const habitId = habit._id.toString();
    expectedPeriods.set(
      habitId,
      getExpectedPeriods(startDate, endDate, habit.createdAt, habit.frequency),
    );
    habitsById.set(habitId, habit);
  }

  let totalOpportunities = 0;
  for (const periods of expectedPeriods.values())
    totalOpportunities += periods.size;
  if (totalOpportunities === 0) return 0;

  const completedHabitPeriods = new Set<string>();
  for (const log of logs) {
    if (!log.completed) continue;
    const date = new Date(log.date);
    const day = getCalendarDayNumber(date);
    if (day < startDay || day > endDay) continue;
    const habitId = log.habitId.toString();
    const periods = expectedPeriods.get(habitId);
    const habit = habitsById.get(habitId);
    if (!periods || !habit) continue;
    const period = getPeriodNumber(date, habit.frequency);
    if (periods.has(period)) completedHabitPeriods.add(`${habitId}:${period}`);
  }

  return Math.round((completedHabitPeriods.size / totalOpportunities) * 100);
}

export function countCompletedHabitPeriods(
  logs: IHabitLog[],
  startDate: Date,
  endDate: Date,
  habits: IHabit[],
): number {
  const startDay = getCalendarDayNumber(startDate);
  const endDay = getCalendarDayNumber(endDate);
  if (endDay < startDay) return 0;

  const habitsById = new Map(
    habits.map((habit) => [habit._id.toString(), habit]),
  );
  const completedHabitPeriods = new Set<string>();
  for (const log of logs) {
    if (!log.completed) continue;
    const date = new Date(log.date);
    const day = getCalendarDayNumber(date);
    if (day < startDay || day > endDay) continue;
    const habitId = log.habitId.toString();
    const habit = habitsById.get(habitId);
    if (!habit || day < getCalendarDayNumber(habit.createdAt)) continue;
    completedHabitPeriods.add(
      `${habitId}:${getPeriodNumber(date, habit.frequency)}`,
    );
  }

  return completedHabitPeriods.size;
}

export function calculateAverageStreak(streaks: number[]): number {
  if (streaks.length === 0) return 0;
  return Math.round(
    streaks.reduce((sum, streak) => sum + streak, 0) / streaks.length,
  );
}

export function calculateOverallStats(
  logs: IHabitLog[],
  startDate: Date,
  endDate: Date,
  habits: IHabit[],
  streaks: number[],
): BaseStat {
  return {
    completed: countCompletedHabitPeriods(logs, startDate, endDate, habits),
    completionRate: calculateCompletionRate(logs, startDate, endDate, habits),
    streak: calculateAverageStreak(streaks),
  };
}

export function calculateHabitStats(
  habits: IHabit[],
  habitLogs: IHabitLog[],
  start: Date,
  end: Date,
): HabitStat[] {
  const habitStats: HabitStat[] = [];

  for (const habit of habits) {
    const logs: IHabitLog[] = habitLogs.filter(
      (log) => log.habitId.toString() === habit._id.toString(),
    );
    const streak = calculateStreak(
      logs,
      start,
      end,
      habit.frequency,
      habit.createdAt,
    );
    const completionRate = calculateCompletionRate(logs, start, end, [habit]);

    habitStats.push({
      habitId: habit._id.toString(),
      name: habit.name,
      category: habit.category,
      completed: countCompletedHabitPeriods(logs, start, end, [habit]),
      completionRate,
      streak,
    });
  }

  return habitStats;
}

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
  userId: Schema.Types.ObjectId,
  day: string,
  limit: number,
): Promise<boolean> {
  try {
    await CoachQuota.findOneAndUpdate(
      { userId, day, count: { $lt: limit } },
      { $inc: { count: 1 } },
      { upsert: true },
    );
    return true;
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return false;
    throw err;
  }
}
