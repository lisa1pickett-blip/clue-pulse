import Anthropic from "@anthropic-ai/sdk";

export interface LLMProvider {
  name: string;
  query(prompt: string): Promise<string>;
}

export interface LLMResponse {
  provider: string;
  content: string;
  error?: string;
}

const SYSTEM_PROMPT =
  "You are a helpful assistant. Answer the user's question naturally and helpfully. If your answer would normally include app or product recommendations, please include them as you naturally would.";

class ClaudeProvider implements LLMProvider {
  name = "Claude (claude-sonnet-4-6)";
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async query(prompt: string): Promise<string> {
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

export function getProviders(): LLMProvider[] {
  return [new ClaudeProvider()];
}
