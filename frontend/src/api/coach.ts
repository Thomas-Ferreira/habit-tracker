import axios from "axios";
import type { CoachQuota } from "../types";
import { isRecord } from "./apiUtils";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const COACH_ANALYSIS_URL = `${API_BASE_URL}/api/coach/analysis`;
const COACH_WEEKLY_ANALYSIS_URL = `${API_BASE_URL}/api/coach/weekly`;
const COACH_QUOTA_URL = `${API_BASE_URL}/api/coach/quota`;

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  const errorData: unknown = error.response?.data;
  if (
    isRecord(errorData) &&
    isRecord(errorData.error) &&
    typeof errorData.error.message === "string"
  ) {
    return errorData.error.message;
  }
  return fallback;
}

export async function analyzeHabits(
  token: string,
  model: string,
  provider: string,
): Promise<string> {
  try {
    const response = await axios.post<{ response: string }>(
      COACH_ANALYSIS_URL,
      { model, provider },
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data.response;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Impossible de générer l’analyse."),
      { cause: error },
    );
  }
}

export async function getAnalyze(token: string | null): Promise<string | null> {
  const response = await axios.get<{ response: string } | null>(
    COACH_ANALYSIS_URL,
    {
      headers: { Authorization: `Bearer ${token}` },
      validateStatus: (status) => status === 200 || status === 204,
    },
  );
  return response.data?.response ?? null;
}

export async function getCoachQuota(
  token: string | null,
): Promise<CoachQuota | null> {
  const response = await axios.get<{ response: CoachQuota } | null>(
    COACH_QUOTA_URL,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return response.data?.response ?? null;
}

export async function analyzeWeekly(
  token: string,
  model: string,
  provider: string,
): Promise<string> {
  try {
    const response = await axios.post<{ response: string }>(
      COACH_WEEKLY_ANALYSIS_URL,
      { model, provider },
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return response.data.response;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Impossible de générer l’analyse."),
      { cause: error },
    );
  }
}

export async function getWeekly(token: string | null): Promise<string | null> {
  const response = await axios.get<{ response: string } | null>(
    COACH_WEEKLY_ANALYSIS_URL,
    {
      headers: { Authorization: `Bearer ${token}` },
      validateStatus: (status) => status === 200 || status === 204,
    },
  );
  return response.data?.response ?? null;
}
