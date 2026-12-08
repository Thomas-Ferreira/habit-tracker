import {
  habitCategoryArray,
  type HabitStats,
  type OverallStats,
} from "../../types";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function assertToken(
  token: string | null,
  action: string,
): asserts token is string {
  if (typeof token !== "string" || token.trim() === "") {
    throw new Error(`Une authentification est requise pour ${action}.`);
  }
}

export function isOverAllStats(value: unknown): value is OverallStats {
  if (!isRecord(value)) return false;

  return (
    typeof value.completed === "number" &&
    Number.isFinite(value.completed) &&
    typeof value.streak === "number" &&
    Number.isFinite(value.streak) &&
    typeof value.completionRate === "number" &&
    Number.isFinite(value.completionRate)
  );
}

export function isHabitStats(value: unknown): value is HabitStats {
  if (!isRecord(value) || !isOverAllStats(value)) return false;
  const data = value as Record<string, unknown>;

  return (
    typeof data.name === "string" &&
    data.name.trim().length > 0 &&
    typeof data.habitId === "string" &&
    data.habitId.trim().length > 0 &&
    typeof data.category === "string" &&
    (habitCategoryArray as readonly string[]).includes(data.category)
  );
}
