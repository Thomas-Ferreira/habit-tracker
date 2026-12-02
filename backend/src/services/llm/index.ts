import { ollamaProvider } from "./ollma";
import type { LLMProvider } from "./types";

const providers = new Map<string, LLMProvider>([
  [ollamaProvider.id, ollamaProvider],
]);

export function getLLMProvider(providerId: string): LLMProvider {
  const provider = providers.get(providerId);
  if (!provider) {
    throw new Error(`Unsupported LLM provider: ${providerId}`);
  }
  return provider;
}
