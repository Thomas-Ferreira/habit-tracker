import { useState } from "react";
import { ProgressChart } from "../components/analytics/ProgressChart";
import { StatCard } from "../components/analytics/StatCard";
import { HabitStatsTable } from "../components/analytics/HabitStatsTable";
import { Select } from "../common/select";
import { useAuth } from "../hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import type { AnalyticsStats } from "../types";
import { fetchAnalytics } from "../api/analytics";
import { DashboardSkeleton } from "../components/skeletons";
import { CompletionRing } from "../components/analytics/CompletionRing";
import { useHabitLogs } from "../hooks/useHabitLogs";

// Formater les dates au format YYYY-MM-DD
function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export const DashboardPage = () => {
  const token = useAuth().token;
  const [chartType, setChartType] = useState<"bar" | "line">("bar");

  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 6);
  const endDate = new Date(today);

  // Formater les dates au format YYYY-MM-DD
  const [start, setStart] = useState(formatDate(startDate));
  const [end, setEnd] = useState(formatDate(endDate));

  const {
    data: analytics,
    isLoading: isAnalyticsLoading,
    isError: isError,
    error: error,
  } = useQuery<AnalyticsStats>({
    queryKey: ["analytics", token],
    queryFn: () => fetchAnalytics(token!),
    enabled: Boolean(token),
  });

  const {
    data: habitLogs = [],
    isLoading: isLoadingLogs,
    isError: isLogsError,
    error: logsError,
  } = useHabitLogs(token!, start, end);

  if (isAnalyticsLoading || isLoadingLogs) return <DashboardSkeleton />;
  if (isError)
    return <div>Erreur lors du chargement des stats : {error.message}</div>;
  if (isLogsError)
    return <div>Erreur lors du chargement des stats : {logsError.message}</div>;
  if (analytics === undefined) return <div>Statistiques non disponibles</div>;

  return (
    <div>
      <h2 className="text-xl font-semibold">Stats globales</h2>
      <p className="mt-1 text-sm text-gray-400">
        Période : les 7 derniers jours, aujourd’hui inclus.
      </p>

      <div className="mt-4 rounded-xl bg-gray-950/40 p-4 shadow-lg">
        {analytics.overallStats && (
          <div className="flex flex-col gap-4 md:flex-row bg-gray-900 justify-content rounded-xl shadow-lg">
            <CompletionRing
              label="Completion"
              value={analytics.overallStats.completionRate}
              unit="%"
            />
            <StatCard
              label="completed"
              value={analytics.overallStats.completed}
              accentClass="border-gray-800"
            />
            <StatCard
              label="streak"
              value={analytics.overallStats.streak}
              accentClass="border-gray-800"
            />
          </div>
        )}
      </div>

      <div className="mt-8 rounded-xl bg-gray-950/40 p-4 shadow-lg">
        <h2 className="text-xl font-semibold">Détail des habitudes</h2>
        <p className="mt-1 text-sm text-gray-400">
          Progression par habitude et activité sur les 7 derniers jours.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <Select
              options={["bar", "line"] as const}
              value={chartType}
              onChange={(value) => setChartType(value as "bar" | "line")}
              getOptionValue={(option) => option}
              getOptionLabel={(option) =>
                option === "bar" ? "BarChart" : "LineChart"
              }
            />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={start}
                max={end}
                onChange={(e) => setStart(e.target.value)}
                className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white"
              />
              <span className="text-sm text-gray-400">au</span>
              <input
                type="date"
                value={end}
                min={start}
                onChange={(e) => setEnd(e.target.value)}
                className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white"
              />
            </div>

            <ProgressChart
              title="Stats"
              data={habitLogs}
              chartType={chartType}
              startDate={start}
              endDate={end}
            />
          </div>
          <div className="min-w-0 overflow-x-auto">
            <HabitStatsTable stats={analytics.habits} />
          </div>
        </div>
      </div>
    </div>
  );
};
