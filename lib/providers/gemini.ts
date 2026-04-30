import { GoogleGenerativeAI } from "@google/generative-ai";
import type { LLMProvider } from "../llm";

const SYSTEM_PROMPT =
  "You are a helpful assistant. Answer the user's question naturally and helpfully. If your answer would normally include app or product recommendations, please include them as you naturally would.";

export class GeminiProvider implements LLMProvider {
  name = "Gemini";
  available = !!process.env.GOOGLE_API_KEY;
  private client: GoogleGenerativeAI | null = null;

  constructor() {
    if (this.available) {
      this.client = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
    }
  }

  async query(prompt: string): Promise<string> {
    if (!this.client) throw new Error("GOOGLE_API_KEY not set");
    const model = this.client.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_PROMPT,
    });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: 1024 },
    });
    return result.response.text();
  }
}
