import { LLMProvider, OllamaGenerateResponse } from "./types";

export const ollamaProvider: LLMProvider = {
  id: "ollama",
  async generateResponse(prompt: string, model: string): Promise<string> {
    const ollamaUrl = process.env.OLLAMA_URL;
    if (!ollamaUrl) throw new Error("OLLAMA_URL is not configured");

    try {
      const res = await fetch(`${ollamaUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, prompt, stream: false }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = (await res.json()) as OllamaGenerateResponse;
      if (typeof data.response !== "string") {
        throw new Error("Réponse Ollama inattendue");
      }
      return data.response;
    } catch (error) {
      console.error("Error fetching Ollama response:", error);
      throw error;
    }
  },
};
