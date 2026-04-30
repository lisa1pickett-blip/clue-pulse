"use client";

import { useState } from "react";
import { RunRecord, PromptResult } from "@/lib/storage";
import { CATEGORIES, Category } from "@/lib/prompts";
import { PROVIDER_COLORS, ProviderName } from "@/lib/llm";

interface PromptResultsProps {
  runs: RunRecord[];
}

const CATEGORY_COLORS: Record<Category, string> = {
  Worried: "#E13336",
  Learning: "#2D4974",
  Trying: "#059669",
  Choosing: "#D97706",
  Switching: "#7C3AED",
};

interface PromptGroup {
  promptId: number;
  promptText: string;
  category: Category;
  results: PromptResult[];
}

function groupByPrompt(results: PromptResult[]): PromptGroup[] {
  const map = new Map<number, PromptGroup>();
  for (const r of results) {
    if (!map.has(r.promptId)) {
      map.set(r.promptId, {
        promptId: r.promptId,
        promptText: r.promptText,
        category: r.category,
        results: [],
      });
    }
    map.get(r.promptId)!.results.push(r);
  }
  return [...map.values()].sort((a, b) => a.promptId - b.promptId);
}

function ProviderBadge({ result }: { result: PromptResult }) {
  const color = PROVIDER_COLORS[result.provider as ProviderName] ?? "#9CA3AF";
  return (
    <span
      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium border"
      style={
        result.clueDetected
          ? { borderColor: color, color, background: `${color}12` }
          : { borderColor: "#E5E7EB", color: "#9CA3AF", background: "#F9FAFB" }
      }
      title={`${result.provider}: ${result.clueDetected ? "Cited Clue" : "No Clue citation"}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: result.clueDetected ? color : "#D1D5DB" }}
      />
      {result.provider}
    </span>
  );
}

function PromptRow({ group }: { group: PromptGroup }) {
  const [expanded, setExpanded] = useState(false);
  const [activeProvider, setActiveProvider] = useState<string>(group.results[0]?.provider ?? "");

  const clueCount = group.results.filter((r) => r.clueDetected).length;
  const totalProviders = group.results.length;
  const anyCited = clueCount > 0;
  const activeResult = group.results.find((r) => r.provider === activeProvider) ?? group.results[0];

  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
            style={{
              background: anyCited ? "#E13336" : "#F3F4F6",
              color: anyCited ? "white" : "#9CA3AF",
            }}
          >
            {anyCited ? clueCount : "✗"}
          </span>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 leading-snug">
              {group.promptText}
            </p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{
                  background: `${CATEGORY_COLORS[group.category]}15`,
                  color: CATEGORY_COLORS[group.category],
                }}
              >
                {group.category}
              </span>
              <div className="flex gap-1.5 flex-wrap">
                {group.results.map((r) => (
                  <ProviderBadge key={r.provider} result={r} />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            {totalProviders > 1 && (
              <span className="text-xs font-medium" style={{ color: anyCited ? "#E13336" : "#9CA3AF" }}>
                {clueCount}/{totalProviders}
              </span>
            )}
            <span className="text-xs" style={{ color: "#D1D5DB" }}>
              {expanded ? "▲" : "▼"}
            </span>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-5 pt-1">
          {/* Provider tabs */}
          {group.results.length > 1 && (
            <div className="flex gap-1.5 mb-3">
              {group.results.map((r) => {
                const color = PROVIDER_COLORS[r.provider as ProviderName] ?? "#9CA3AF";
                const isActive = activeProvider === r.provider;
                return (
                  <button
                    key={r.provider}
                    onClick={(e) => { e.stopPropagation(); setActiveProvider(r.provider); }}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                    style={
                      isActive
                        ? { background: color, color: "white" }
                        : { background: "#F3F4F6", color: "#6B7280" }
                    }
                  >
                    {r.provider}
                    <span className="ml-1.5 opacity-75">{r.clueDetected ? "✓" : "✗"}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Response */}
          <div
            className="rounded-lg p-4 leading-relaxed whitespace-pre-wrap"
            style={{ background: "#F9FAFB", color: "#374151", fontFamily: "monospace", fontSize: "12px" }}
          >
            {activeResult?.rawResponse}
          </div>

          {/* Detected apps */}
          {activeResult && activeResult.detectedApps.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 items-center">
              <span className="text-xs" style={{ color: "#9CA3AF" }}>Apps cited:</span>
              {activeResult.citationOrder.map((app) => (
                <span
                  key={app}
                  className="text-xs px-2 py-0.5 rounded font-medium"
                  style={{
                    background: app === "Clue" ? "#FEE2E2" : "#F3F4F6",
                    color: app === "Clue" ? "#E13336" : "#374151",
                  }}
                >
                  {app}
                </span>
              ))}
            </div>
          )}

          {/* Links */}
          {activeResult && activeResult.links && activeResult.links.length > 0 && (
            <div className="mt-2">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs" style={{ color: "#9CA3AF" }}>Links cited:</span>
                {activeResult.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs px-2 py-0.5 rounded font-medium underline underline-offset-2"
                    style={{
                      background: link.isClue ? "#FEE2E2" : "#F3F4F6",
                      color: link.isClue ? "#E13336" : "#6B7280",
                    }}
                  >
                    {link.domain}
                    {link.isClue && <span className="ml-1 no-underline">★</span>}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PromptResults({ runs }: PromptResultsProps) {
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");

  if (runs.length === 0) {
    return (
      <div className="rounded-xl p-8 text-center" style={{ background: "#FAF6F4", color: "#6B7280" }}>
        No data yet. Run a check to see prompt-level results.
      </div>
    );
  }

  const latest = runs[runs.length - 1];
  const allResults =
    activeCategory === "All"
      ? latest.results
      : latest.results.filter((r) => r.category === activeCategory);

  const groups = groupByPrompt(allResults);
  const totalPrompts = groups.length;
  const promptsWithClue = groups.filter((g) => g.results.some((r) => r.clueDetected)).length;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {(["All", ...CATEGORIES] as (Category | "All")[]).map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={
              activeCategory === cat
                ? { background: "#E13336", color: "white" }
                : { background: "#FAF6F4", color: "#6B7280" }
            }
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="rounded-xl overflow-hidden border border-gray-100">
        <div
          className="px-4 py-3 border-b border-gray-100 flex items-center gap-4"
          style={{ background: "#FAF6F4" }}
        >
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9CA3AF" }}>
            Prompt
          </span>
          <span className="ml-auto text-xs" style={{ color: "#9CA3AF" }}>
            {promptsWithClue}/{totalPrompts} prompts cite Clue in at least one LLM
          </span>
        </div>
        <div className="bg-white">
          {groups.map((group) => (
            <PromptRow key={group.promptId} group={group} />
          ))}
        </div>
      </div>
    </div>
  );
}
