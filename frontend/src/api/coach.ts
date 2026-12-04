import axios from "axios";
import type { CoachQuota } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const COACH_BASE_URL = `${API_BASE_URL}/api/analyze/coach`;

export async function analyzeHabits(
  token: string,
  model: string,
  provider: string,
): Promise<string> {
  const response = await axios.post<{ response: string }>(
    COACH_BASE_URL,
    null,
    {
      headers: { Authorization: `Bearer ${token}` },
      params: { model, provider },
    },
  );
  return response.data.response;
}

export async function getAnalyze(token: string | null): Promise<string | null> {
  const response = await axios.get<{ response: string } | null>(
    COACH_BASE_URL,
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
    `${COACH_BASE_URL}/quota`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return response.data?.response ?? null;
}
