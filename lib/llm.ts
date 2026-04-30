import { ClaudeProvider } from "./providers/claude";
import { GeminiProvider } from "./providers/gemini";
import { ChatGPTProvider } from "./providers/chatgpt";
import { PerplexityProvider } from "./providers/perplexity";

export interface LLMProvider {
  name: string;
  available: boolean;
  query(prompt: string): Promise<string>;
}

export const ALL_PROVIDER_NAMES = ["Claude", "Gemini", "ChatGPT", "Perplexity"] as const;
export type ProviderName = (typeof ALL_PROVIDER_NAMES)[number];

export const PROVIDER_COLORS: Record<ProviderName, string> = {
  Claude: "#E13336",
  Gemini: "#4285F4",
  ChatGPT: "#10A37F",
  Perplexity: "#6366F1",
};

/** Returns only providers whose API key is present in the environment. */
export function getProviders(): LLMProvider[] {
  const all: LLMProvider[] = [
    new ClaudeProvider(),
    new GeminiProvider(),
    new ChatGPTProvider(),
    new PerplexityProvider(),
  ];
  return all.filter((p) => p.available);
}
