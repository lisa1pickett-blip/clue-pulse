"use client";

import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import Stats from "@/components/Stats";
import ExecutiveSummary from "@/components/ExecutiveSummary";
import SOVChart from "@/components/SOVChart";
import CategoryBreakdown from "@/components/CategoryBreakdown";
import ProviderBreakdown from "@/components/ProviderBreakdown";
import PromptResults from "@/components/PromptResults";
import RunButton from "@/components/RunButton";
import { ResultsStore } from "@/lib/storage";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Dashboard() {
  const [store, setStore] = useState<ResultsStore | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    try {
      const res = await fetch("/api/results");
      const data = await res.json();
      setStore(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const runs = store?.runs ?? [];
  const lastRun = runs[runs.length - 1];

  return (
    <div className="min-h-screen" style={{ background: "#ffffff" }}>
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {/* Hero */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ color: "#1F2937" }}>
              Where the LLMs say to track your cycle
            </h1>
            <p className="text-base" style={{ color: "#6B7280" }}>
              An AEO citation monitor across the major answer engines
            </p>
            <div
              className="mt-3 inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border"
              style={{ borderColor: "#E5E7EB", color: "#9CA3AF" }}
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full"
                style={{ background: "#F59E0B" }}
              />
              Architecture supports Claude, Gemini, ChatGPT &amp; Perplexity. Active providers depend on env keys set.
            </div>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-2">
            {lastRun && (
              <p className="text-xs" style={{ color: "#9CA3AF" }}>
                Last updated: {formatDate(lastRun.timestamp)}
              </p>
            )}
            <RunButton onComplete={fetchResults} />
          </div>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-xl p-5 animate-pulse" style={{ background: "#FAF6F4" }}>
                <div className="h-3 w-20 rounded mb-3" style={{ background: "#E5E7EB" }} />
                <div className="h-8 w-16 rounded mb-2" style={{ background: "#E5E7EB" }} />
                <div className="h-3 w-24 rounded" style={{ background: "#E5E7EB" }} />
              </div>
            ))}
          </div>
        ) : (
          <Stats runs={runs} />
        )}

        {/* Executive summary */}
        <ExecutiveSummary runs={runs} />

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <SOVChart runs={runs} />
          </div>
          <div className="lg:col-span-2">
            <CategoryBreakdown runs={runs} />
          </div>
        </div>

        {/* Provider breakdown */}
        <ProviderBreakdown runs={runs} />

        {/* Prompt results */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: "#6B7280" }}>
            Prompt-Level Results
          </h2>
          <PromptResults runs={runs} />
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-100 pt-8 text-xs" style={{ color: "#9CA3AF" }}>
          <p>
            Built for the Clue Marketing Director case study.{" "}
            <span style={{ color: "#D1D5DB" }}>·</span>{" "}
            Production version queries 4 LLM providers, runs weekly on a cron, and feeds AEO
            content prioritisation back to the team.
          </p>
        </footer>
      </main>
    </div>
  );
}
