import { parseQueryDate } from "./date";

type DateRangeResult =
  | { start: Date; end: Date; endExclusive: Date }
  | { error: "invalid-date" | "start-after-end" };

export function getDateRange(startDate?: unknown, endDate?: unknown): DateRangeResult {
  const today = new Date();
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const parsedStartDate = typeof startDate === "string" ? parseQueryDate(startDate) : null;
  const parsedEndDate = typeof endDate === "string" ? parseQueryDate(endDate) : null;

  if (
    (startDate !== undefined && (typeof startDate !== "string" || !parsedStartDate)) ||
    (endDate !== undefined && (typeof endDate !== "string" || !parsedEndDate))
  ) {
    return { error: "invalid-date" };
  }

  const start = parsedStartDate ?? new Date(parsedEndDate ?? todayDate);
  const end = parsedEndDate ?? new Date(todayDate);
  if (!parsedStartDate) start.setDate(start.getDate() - 6);

  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  if (start > end) return { error: "start-after-end" };

  const endExclusive = new Date(end);
  endExclusive.setDate(endExclusive.getDate() + 1);
  return { start, end, endExclusive };
}

function toDateParam(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getPreviousWeekRange(
  referenceDate: Date = new Date(),
): DateRangeResult {
  const daysSinceMonday = (referenceDate.getDay() + 6) % 7;
  const monday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - daysSinceMonday - 7,
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
  );
  return getDateRange(toDateParam(monday), toDateParam(sunday));
}
