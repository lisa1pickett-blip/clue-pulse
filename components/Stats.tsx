"use client";

import { RunRecord } from "@/lib/storage";
import { APP_NAMES } from "@/lib/apps";

interface StatsProps {
  runs: RunRecord[];
}

function computeStats(runs: RunRecord[]) {
  if (runs.length === 0) {
    return {
      clueSOV: null,
      topCompetitor: null,
      missingCount: null,
      totalQueries: null,
    };
  }

  // Use the most recent run for headline numbers
  const latest = runs[runs.length - 1];
  const results = latest.results;
  const total = results.length;

  const clueCount = results.filter((r) => r.clueDetected).length;
  const clueSOV = Math.round((clueCount / total) * 100);

  // Total queries across all runs
  const totalQueries = runs.reduce((acc, r) => acc + r.results.length, 0);

  // Missing = prompts where Clue was not cited
  const missingCount = total - clueCount;

  // Top competitor by citation count in latest run
  const appCounts: Record<string, number> = {};
  for (const result of results) {
    for (const app of result.detectedApps) {
      if (app !== "Clue") appCounts[app] = (appCounts[app] ?? 0) + 1;
    }
  }
  const topCompetitor =
    Object.entries(appCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  return { clueSOV, topCompetitor, missingCount, totalQueries };
}

export default function Stats({ runs }: StatsProps) {
  const { clueSOV, topCompetitor, missingCount, totalQueries } = computeStats(runs);

  const cards = [
    {
      label: "Clue Share-of-Voice",
      value: clueSOV !== null ? `${clueSOV}%` : "—",
      sub: "of prompts cite Clue",
      accent: true,
    },
    {
      label: "Top Competitor",
      value: topCompetitor ?? "—",
      sub: "most-cited in latest run",
      accent: false,
    },
    {
      label: "Citation Gaps",
      value: missingCount !== null ? String(missingCount) : "—",
      sub: "prompts with no Clue mention",
      accent: false,
    },
    {
      label: "Total Queries",
      value: totalQueries !== null ? totalQueries.toLocaleString() : "—",
      sub: "across all runs",
      accent: false,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl p-5"
          style={{ background: "#FAF6F4" }}
        >
          <p className="text-xs font-medium uppercase tracking-widest" style={{ color: "#6B7280" }}>
            {card.label}
          </p>
          <p
            className="text-3xl font-bold mt-2 mb-1"
            style={{ color: card.accent ? "#E13336" : "#1F2937" }}
          >
            {card.value}
          </p>
          <p className="text-xs" style={{ color: "#6B7280" }}>
            {card.sub}
          </p>
        </div>
      ))}
    </div>
  );
}
