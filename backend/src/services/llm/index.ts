import { geminiProvider } from "./gemini";
import { ollamaProvider } from "./ollma";
import type { AvailableLLMs, LLMProvider } from "./types";

export const llms: AvailableLLMs[] = [
  { provider: "gemini", model: "gemini-3.5-flash-lite" },
  { provider: "ollama", model: "qwen:7b" },
  { provider: "ollama", model: "llama3.1:8b" },
  { provider: "gemini", model: "gemini-2.5-flash" }, //use for error
];

const providers = new Map<string, LLMProvider>([
  [ollamaProvider.id, ollamaProvider],
  [geminiProvider.id, geminiProvider],
  // Add more providers here if needed
]);

export type LLMSelectionErrorCode =
  | "unsupported_provider"
  | "unsupported_model";

export class LLMSelectionError extends Error {
  constructor(
    public readonly code: LLMSelectionErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "LLMSelectionError";
  }
}

export function getLLMProviderAndModel(
  providerId: string,
  modelId: string,
): LLMProvider {
  const provider = providers.get(providerId);
  if (!provider) {
    throw new LLMSelectionError(
      "unsupported_provider",
      `Unsupported LLM provider: ${providerId}`,
    );
  }
  const model = llms.find(
    (llm) => llm.provider === provider.id && llm.model === modelId,
  );
  if (!model) {
    throw new LLMSelectionError(
      "unsupported_model",
      `Model ${modelId} is not available for provider ${providerId}`,
    );
  }
  return provider;
}
