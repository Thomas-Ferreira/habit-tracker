import { GoogleGenAI } from "@google/genai";
import { LLMProvider } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

export const geminiProvider: LLMProvider = {
  id: "gemini",
  async generateResponse(prompt: string, model: string): Promise<string> {
    try {
      const res = await ai.models.generateContent({
        model: model,
        contents: prompt,
      });

      if (!res.text) {
        throw new Error(`HTTP error! status: ${res.text}`);
      }
      return res.text;
    } catch (error) {
      console.error("Error fetching Gemini response:", error);
      throw error;
    }
  },
};
