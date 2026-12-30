import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Line,
  LineChart,
} from "recharts";
import type { HabitLog } from "../../types";

interface ProgressChartProps {
  data: HabitLog[];
  title: string;
  chartType: "bar" | "line";
  startDate: string;
  endDate: string;
}

// Parse une date "YYYY-MM-DD" en Date UTC pour éviter les décalages de fuseau
function parseDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export const ProgressChart = (props: ProgressChartProps) => {
  const { data, title, chartType, startDate, endDate } = props;
  const chartData: { date: string; completed: number }[] = [];

  const uniqueDates: string[] = Array.from(
    new Set(data.map((log) => log.date.slice(0, 10))),
  );

  const start = parseDate(startDate);
  const end = parseDate(endDate);

  for (
    let day = new Date(start);
    day <= end;
    day.setUTCDate(day.getUTCDate() + 1)
  ) {
    const formattedDay = day.toISOString().split("T")[0];
    chartData.push({ date: formattedDay, completed: 0 });
  }

  for (const date of uniqueDates) {
    const completedHabits = data.filter(
      (log) => log.date.slice(0, 10) === date && log.completed,
    ).length;
    const index = chartData.findIndex((d) => d.date === date);
    if (index !== -1) chartData[index].completed = completedHabits;
  }

  return (
    <div className="bg-gray-950 p-4 rounded-lg shadow-lg">
      <h3 className="text-emerald-400 text-lg font-bold mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        {chartType === "bar" ? (
          <BarChart data={chartData}>
            <XAxis
              dataKey="date"
              tickLine={false}
              tickFormatter={(date) =>
                new Date(date).toLocaleDateString("fr-FR", {
                  day: "2-digit",
                  month: "2-digit",
                })
              }
            />
            <YAxis type="number" tickLine={false} allowDecimals={false} />
            <Bar dataKey="completed" fill="#34D399" />
          </BarChart>
        ) : (
          <LineChart data={chartData}>
            <XAxis dataKey="date" tickLine={false} />
            <YAxis type="number" tickLine={false} allowDecimals={false} />
            <Line dataKey="completed" stroke="#34D399" />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};
