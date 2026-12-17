import axios from "axios";
import type { AnalyticsStats, ApiEnvelope } from "../types";
import {
  assertToken,
  isHabitStats,
  isOverAllStats,
  isRecord,
} from "./apiUtils";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const ANALYTICS_BASE_URL = `${API_BASE_URL}/api/analytics`;

export async function fetchAnalytics(
  token: string | null,
): Promise<AnalyticsStats> {
  assertToken(token, "charger les statistiques");

  try {
    const response = await axios.get<ApiEnvelope>(ANALYTICS_BASE_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = response.data;
    if (!isRecord(data) || !isRecord(data.response)) {
      throw new Error(
        "La réponse du serveur pour les statistiques est invalide.",
      );
    }
    const { overallStats, habits } = data.response;
    if (
      !isOverAllStats(overallStats) ||
      !Array.isArray(habits) ||
      !habits.every(isHabitStats)
    ) {
      throw new Error(
        "La réponse du serveur contient des statistiques invalides.",
      );
    }

    return { overallStats, habits };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorData: unknown = error.response?.data;
      const apiMessage =
        isRecord(errorData) &&
        isRecord(errorData.error) &&
        typeof errorData.error.message === "string"
          ? errorData.error.message
          : undefined;
      throw new Error(
        apiMessage ?? "Impossible de récupérer les statistiques.",
        { cause: error },
      );
    }
    throw error;
  }
}
