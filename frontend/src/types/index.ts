export type Habit = {
  _id: string;
  name: string;
  description: string;
  frequency: HabitFrequency;
  category: HabitCategory;
  color?: string;
  createdAt: Date;
};

export type HabitLog = {
  _id: string;
  userId: string;
  habitId: string;
  date: string;
  completed: boolean;
};

export type OverallStats = {
  completed: number;
  streak: number;
  completionRate: number;
};
export type HabitStats = OverallStats & {
  name: string;
  habitId: string;
  category: HabitCategory;
};

export type AnalyticsStats = {
  overallStats: OverallStats;
  habits: HabitStats[];
};

export const habitFrequencyArray = ["daily", "weekly", "monthly"] as const;
export type HabitFrequency = (typeof habitFrequencyArray)[number];

export const habitCategoryArray = [
  "health",
  "learning",
  "hobby",
  "work",
  "other",
] as const;
export type HabitCategory = (typeof habitCategoryArray)[number];

export type CoachQuota = {
  used: number;
  limit: number;
  remaining: number;
};

export type AiCoach = {
  name: string;
  model: string[];
};

export type ApiEnvelope = {
  response: unknown;
};

export type LLMModelOption = {
  id: string;
  model: string;
  provider: string;
};
