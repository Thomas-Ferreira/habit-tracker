import axios from "axios";
import type { AiCoach } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const LLMS_BASE_URL = `${API_BASE_URL}/api/llms/`;

export async function getLLMS(token: string | null): Promise<AiCoach[] | null> {
  const response = await axios.get<{ response: unknown } | null>(
    `${LLMS_BASE_URL}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (typeof response !== "object") return [];
  if (!response.data) return [];
  const temporaryData = response.data.response;
  if (!temporaryData) return [];
  if (!Array.isArray(temporaryData)) return [];
  for (const element of temporaryData) {
    if (typeof element !== "object") return [];
    if (!element.provider) return [];
    if (!element.model) return [];
  }
  const result: AiCoach[] = [];
  temporaryData.forEach((t) => {
    let provider = result.find((entry) => entry.name === t.provider);
    if (!provider) {
      provider = { name: t.provider, model: [] };
      result.push(provider);
    }
    if (!provider.model.includes(t.model)) provider.model.push(t.model);
  });
  return result;
}
