import axios from "axios";
import type { AnalyticsStats } from "../types";
import { isRecord } from "./apiUtils";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const ANALYTICS_BASE_URL = `${API_BASE_URL}/api/analytics`;

export async function fetchAnalytics(
  token: string | null,
): Promise<AnalyticsStats> {
  if (!token) {
    throw new Error(
      "Une authentification est requise pour charger les modèles.",
    );
  }
  try {
    const response = await axios.get<AnalyticsStats>(ANALYTICS_BASE_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorData: unknown = error.response?.data;
      const apiMessage =
        isRecord(errorData) && typeof errorData.error === "string"
          ? errorData.error
          : undefined;
      throw new Error(
        apiMessage ?? "Impossible de récupérer la liste des modèles.",
        { cause: error },
      );
    }
    throw error;
  }
}
