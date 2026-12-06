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

export const DashboardPage = () => {
  const token = useAuth().token;
  const [chartType, setChartType] = useState<"bar" | "line">("bar");

  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 6);
  const endDate = new Date(today);

  // Formater les dates au format YYYY-MM-DD
  const formattedStartDate = startDate.toISOString().split("T")[0];
  const formattedEndDate = endDate.toISOString().split("T")[0];

  const {
    data: analytics,
    isLoading: isLoading,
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
  } = useHabitLogs(token!, formattedStartDate, formattedEndDate);

  if (isLoading || isLoadingLogs) return <DashboardSkeleton />;
  if (isError)
    return <div>Erreur lors du chargement des stats : {error.message}</div>;
  if (isLogsError)
    return <div>Erreur lors du chargement des stats : {logsError.message}</div>;
  if (analytics === undefined) return <div>Statistiques non disponibles</div>;

  return (
    <div>
      <h2>Stats Global </h2>

      <div className="flex flex-col gap-3 p-4 rounded-lg shadow-lg mt-4">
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
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 mt-4">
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
            <ProgressChart
              title="Derniers 7 jours"
              data={habitLogs}
              chartType={chartType}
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
