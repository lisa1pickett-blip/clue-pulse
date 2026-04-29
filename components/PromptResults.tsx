"use client";

import { useState } from "react";
import { RunRecord, PromptResult } from "@/lib/storage";
import { CATEGORIES, Category } from "@/lib/prompts";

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

function ResultRow({ result }: { result: PromptResult }) {
  const [expanded, setExpanded] = useState(false);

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
              background: result.clueDetected ? "#E13336" : "#F3F4F6",
              color: result.clueDetected ? "white" : "#9CA3AF",
            }}
          >
            {result.clueDetected ? "✓" : "✗"}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 leading-snug">
              {result.promptText}
            </p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{
                  background: `${CATEGORY_COLORS[result.category]}15`,
                  color: CATEGORY_COLORS[result.category],
                }}
              >
                {result.category}
              </span>
              {result.citationOrder.length > 0 && (
                <span className="text-xs" style={{ color: "#9CA3AF" }}>
                  {result.citationOrder.slice(0, 4).join(" · ")}
                </span>
              )}
              {result.citationOrder.length === 0 && (
                <span className="text-xs" style={{ color: "#D1D5DB" }}>
                  No apps cited
                </span>
              )}
            </div>
          </div>
          <span className="text-xs flex-shrink-0 mt-0.5" style={{ color: "#D1D5DB" }}>
            {expanded ? "▲" : "▼"}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-1">
          <div
            className="rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap"
            style={{ background: "#F9FAFB", color: "#374151", fontFamily: "monospace", fontSize: "12px" }}
          >
            {result.rawResponse}
          </div>
          {result.detectedApps.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {result.detectedApps.map((app) => (
                <span
                  key={app}
                  className="text-xs px-2 py-1 rounded font-medium"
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
        </div>
      )}
    </div>
  );
}

export default function PromptResults({ runs }: PromptResultsProps) {
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");

  if (runs.length === 0) {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{ background: "#FAF6F4", color: "#6B7280" }}
      >
        No data yet. Run a check to see prompt-level results.
      </div>
    );
  }

  const latest = runs[runs.length - 1];
  const filtered =
    activeCategory === "All"
      ? latest.results
      : latest.results.filter((r) => r.category === activeCategory);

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
            {filtered.filter((r) => r.clueDetected).length}/{filtered.length} cite Clue
          </span>
        </div>
        <div className="bg-white">
          {filtered.map((result) => (
            <ResultRow key={result.promptId} result={result} />
          ))}
        </div>
      </div>
    </div>
  );
}
