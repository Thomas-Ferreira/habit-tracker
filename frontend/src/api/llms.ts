import axios from "axios";
import type { AiCoach, ApiEnvelope } from "../types";
import { assertToken, isRecord } from "./apiUtils";

const API_BASE_URL = import.meta.env.VITE_API_URL;
const LLMS_BASE_URL = `${API_BASE_URL}/api/ai-models`;

export async function getLLMS(token: string | null): Promise<AiCoach[]> {
  assertToken(token, "charger la liste des modèles");

  try {
    const response = await axios.get<ApiEnvelope>(LLMS_BASE_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = response.data;
    if (!isRecord(data) || !Array.isArray(data.response)) {
      throw new Error(
        "La réponse du serveur pour la liste des modèles est invalide.",
      );
    }

    const entries = data.response.map((element, index) => {
      if (
        !isRecord(element) ||
        typeof element.provider !== "string" ||
        element.provider.trim() === "" ||
        typeof element.model !== "string" ||
        element.model.trim() === ""
      ) {
        throw new Error(
          `L’entrée ${index + 1} de la liste des modèles est invalide.`,
        );
      }

      return {
        provider: element.provider.trim(),
        model: element.model.trim(),
      };
    });

    const result: AiCoach[] = [];
    entries.forEach(({ provider: providerName, model }) => {
      let provider = result.find((entry) => entry.name === providerName);
      if (!provider) {
        provider = { name: providerName, model: [] };
        result.push(provider);
      }
      if (!provider.model.includes(model)) provider.model.push(model);
    });

    return result;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorData: unknown = error.response?.data;
      const apiMessage =
        isRecord(errorData) && isRecord(errorData.error) &&
        typeof errorData.error.message === "string"
          ? errorData.error.message
          : undefined;
      throw new Error(
        apiMessage ?? "Impossible de récupérer la liste des modèles.",
        { cause: error },
      );
    }
    throw error;
  }
}
