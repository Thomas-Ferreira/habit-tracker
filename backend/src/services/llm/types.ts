export interface LLMProvider {
  id: string;
  generateResponse(prompt: string, model: string): Promise<string>;
}

export type AvailableLLMs = {
  provider: "gemini" | "ollama";
  model: string;
};
export interface OllamaGenerateResponse {
  response: string;
}
