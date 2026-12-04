import { LLMProvider } from "./types";

export const geminiProvider: LLMProvider = {
  id: "gemini",
  async generateResponse(prompt: string, model: string): Promise<string> {
    const geminiUrl = process.env.GEMINI_URL;
    if (!geminiUrl) throw new Error("GEMINI_URL is not configured");
    return "TODO";
  },
};
