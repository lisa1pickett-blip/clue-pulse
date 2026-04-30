import Anthropic from "@anthropic-ai/sdk";
import type { LLMProvider } from "../llm";

const SYSTEM_PROMPT =
  "You are a helpful assistant. Answer the user's question naturally and helpfully. If your answer would normally include app or product recommendations, please include them as you naturally would.";

export class ClaudeProvider implements LLMProvider {
  name = "Claude";
  available = !!process.env.ANTHROPIC_API_KEY;
  private client: Anthropic | null = null;

  constructor() {
    if (this.available) {
      this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    }
  }

  async query(prompt: string): Promise<string> {
    if (!this.client) throw new Error("ANTHROPIC_API_KEY not set");
    const message = await this.client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: prompt }],
    });
    const block = message.content[0];
    if (block.type !== "text") throw new Error("Unexpected response type");
    return block.text;
  }
}
