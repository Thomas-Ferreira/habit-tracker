export interface LLMProvider {
  id: string;
  generateResponse(prompt: string, model: string): Promise<string>;
}

export interface OllamaGenerateResponse {
  response: string;
}
