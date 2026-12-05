import { GoogleGenAI } from "@google/genai";
import { LLMProvider } from "./types";

const ai = new GoogleGenAI({});

export const geminiProvider: LLMProvider = {
  id: "gemini",
  async generateResponse(prompt: string, model: string): Promise<string> {
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) throw new Error("GEMINI_URL is not configured");
    try {
      const res = await ai.interactions.create({
        model: model,
        input: prompt,
      });

      if (!res.output_text) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.output_text;
    } catch (error) {
      console.error("Error fetching Gemini response:", error);
      throw error;
    }
  },
};
