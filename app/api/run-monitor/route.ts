import { NextResponse } from "next/server";
import { PROMPTS } from "@/lib/prompts";
import { getProviders } from "@/lib/llm";
import { parseResponse } from "@/lib/parser";
import { saveRun, RunRecord, PromptResult } from "@/lib/storage";
import { randomUUID } from "crypto";

export const maxDuration = 300;

export async function POST() {
  try {
    const providers = getProviders();
    const results: PromptResult[] = [];

    for (const prompt of PROMPTS) {
      for (const provider of providers) {
        let rawResponse = "";
        let error: string | undefined;

        try {
          rawResponse = await provider.query(prompt.text);
        } catch (err) {
          error = String(err);
          rawResponse = `[Error: ${error}]`;
        }

        const parsed = error
          ? { detectedApps: [], citationOrder: [], clueDetected: false, links: [], clueLinked: false }
          : parseResponse(rawResponse);

        results.push({
          promptId: prompt.id,
          promptText: prompt.text,
          category: prompt.category,
          provider: provider.name,
          rawResponse,
          detectedApps: parsed.detectedApps,
          citationOrder: parsed.citationOrder,
          clueDetected: parsed.clueDetected,
          links: parsed.links,
          clueLinked: parsed.clueLinked,
        });
      }
    }

    const record: RunRecord = {
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      results,
    };

    saveRun(record);

    return NextResponse.json({ success: true, runId: record.id, resultsCount: results.length });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
