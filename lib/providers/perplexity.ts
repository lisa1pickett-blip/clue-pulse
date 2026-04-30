import OpenAI from "openai";
import type { LLMProvider } from "../llm";

const SYSTEM_PROMPT =
  "You are a helpful assistant. Answer the user's question naturally and helpfully. If your answer would normally include app or product recommendations, please include them as you naturally would.";

export class PerplexityProvider implements LLMProvider {
  name = "Perplexity";
  available = !!process.env.PERPLEXITY_API_KEY;
  private client: OpenAI | null = null;

  constructor() {
    if (this.available) {
      this.client = new OpenAI({
        apiKey: process.env.PERPLEXITY_API_KEY,
        baseURL: "https://api.perplexity.ai",
      });
    }
  }

  async query(prompt: string): Promise<string> {
    if (!this.client) throw new Error("PERPLEXITY_API_KEY not set");
    const completion = await this.client.chat.completions.create({
      model: "sonar",
      max_tokens: 1024,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
    });
    return completion.choices[0]?.message?.content ?? "";
  }
}
