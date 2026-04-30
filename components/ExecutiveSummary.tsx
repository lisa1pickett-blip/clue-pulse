"use client";

import { RunRecord } from "@/lib/storage";
import { CATEGORIES, Category } from "@/lib/prompts";
import { PROVIDER_COLORS, ProviderName } from "@/lib/llm";

interface ExecutiveSummaryProps {
  runs: RunRecord[];
}

interface Insight {
  type: "opportunity" | "strength" | "warning";
  headline: string;
  detail: string;
}

function computeInsights(runs: RunRecord[]): Insight[] {
  if (runs.length === 0) return [];
  const latest = runs[runs.length - 1];
  const results = latest.results;
  const providers = [...new Set(results.map((r) => r.provider))];
  const insights: Insight[] = [];

  // Overall SOV
  const clueCount = results.filter((r) => r.clueDetected).length;
  const sovPct = Math.round((clueCount / results.length) * 100);

  if (sovPct >= 60) {
    insights.push({
      type: "strength",
      headline: `Clue cited in ${sovPct}% of queries`,
      detail: "Strong overall share-of-voice. Focus on defending Choosing and Switching categories while closing gaps in Worried.",
    });
  } else if (sovPct >= 40) {
    insights.push({
      type: "warning",
      headline: `Clue cited in ${sovPct}% of queries — room to grow`,
      detail: "Meaningful presence but significant citation gaps remain. Priority: content targeting informational and high-anxiety queries where Clue is being overlooked.",
    });
  } else {
    insights.push({
      type: "opportunity",
      headline: `Clue cited in only ${sovPct}% of queries`,
      detail: "Low share-of-voice signals a content strategy gap. LLMs are not yet associating Clue with most women's health queries — AEO investment needed urgently.",
    });
  }

  // Category gaps
  const worstCategories: { cat: Category; rate: number }[] = [];
  for (const cat of CATEGORIES) {
    const catResults = results.filter((r) => r.category === cat);
    const catClue = catResults.filter((r) => r.clueDetected).length;
    const rate = catResults.length > 0 ? Math.round((catClue / catResults.length) * 100) : 0;
    if (rate < 40) worstCategories.push({ cat, rate });
  }
  if (worstCategories.length > 0) {
    const names = worstCategories.map((w) => `${w.cat} (${w.rate}%)`).join(", ");
    insights.push({
      type: "opportunity",
      headline: `Citation gaps in: ${worstCategories.map((w) => w.cat).join(", ")}`,
      detail: `Clue is rarely recommended for ${names} queries. These represent high-intent search moments where a competitor is capturing the recommendation instead.`,
    });
  }

  // Top competitor
  const appCounts: Record<string, number> = {};
  for (const r of results) {
    for (const app of r.detectedApps) {
      if (app !== "Clue") appCounts[app] = (appCounts[app] ?? 0) + 1;
    }
  }
  const sorted = Object.entries(appCounts).sort((a, b) => b[1] - a[1]);
  if (sorted.length > 0) {
    const [topApp, topCount] = sorted[0];
    const topPct = Math.round((topCount / results.length) * 100);
    insights.push({
      type: topPct > sovPct ? "warning" : "strength",
      headline: `${topApp} is the most-cited competitor at ${topPct}% SOV`,
      detail:
        topPct > sovPct
          ? `${topApp} outranks Clue in LLM recommendations. Audit what content signals are elevating ${topApp} and replicate that authority for Clue.`
          : `Clue leads ${topApp} in share-of-voice. Continue building topical authority content to maintain and extend this lead.`,
    });
  }

  // First-citation advantage
  const clueFirst = results.filter((r) => r.citationOrder[0] === "Clue").length;
  const clueFirstPct = Math.round((clueFirst / results.length) * 100);
  if (clueFirstPct > 0) {
    insights.push({
      type: clueFirstPct >= 25 ? "strength" : "opportunity",
      headline: `Clue is cited first in ${clueFirstPct}% of responses`,
      detail:
        clueFirstPct >= 25
          ? "First-position citations carry the most weight for brand recall. Clue has a meaningful first-mover advantage in LLM recommendations."
          : "Clue is rarely the first app mentioned. First-mention apps receive disproportionate click-through — closing this gap is a high-value AEO target.",
    });
  }

  // Provider divergence (only if multiple providers)
  if (providers.length > 1) {
    const providerSOVs = providers.map((p) => {
      const pr = results.filter((r) => r.provider === p);
      const pc = pr.filter((r) => r.clueDetected).length;
      return { provider: p, sov: Math.round((pc / pr.length) * 100) };
    });
    providerSOVs.sort((a, b) => b.sov - a.sov);
    const best = providerSOVs[0];
    const worst = providerSOVs[providerSOVs.length - 1];
    const gap = best.sov - worst.sov;
    if (gap >= 20) {
      insights.push({
        type: "opportunity",
        headline: `${gap}pp gap between ${best.provider} (${best.sov}%) and ${worst.provider} (${worst.sov}%)`,
        detail: `Large cross-LLM divergence means Clue's AEO performance is uneven. ${worst.provider} users are significantly less likely to be recommended Clue — this is a targetable content gap.`,
      });
    } else if (gap < 10) {
      insights.push({
        type: "strength",
        headline: "Consistent citations across LLMs",
        detail: `All providers agree on Clue's relevance within ${gap}pp. This consistency suggests strong underlying authority signals rather than platform-specific quirks.`,
      });
    }
  }

  // Link citations
  const withLinks = results.filter((r) => r.links && r.links.length > 0).length;
  const withClueLinks = results.filter((r) => r.clueLinked).length;
  if (withLinks > 0) {
    if (withClueLinks > 0) {
      insights.push({
        type: "strength",
        headline: `Clue URLs cited in ${withClueLinks} response${withClueLinks > 1 ? "s" : ""}`,
        detail: "LLMs are surfacing direct Clue links — the strongest form of AEO citation. Prioritise keeping these pages fresh, authoritative, and structured for AI indexing.",
      });
    } else {
      insights.push({
        type: "opportunity",
        headline: "No Clue URLs cited (links present but all competitor)",
        detail: "LLMs are linking to external sources but never to helloclue.com. Publishing structured, authoritative content (guides, FAQ pages) on clue.plus can earn direct URL citations.",
      });
    }
  }

  return insights;
}

const ICONS: Record<Insight["type"], string> = {
  strength: "✓",
  opportunity: "→",
  warning: "!",
};

const COLORS: Record<Insight["type"], { bg: string; border: string; icon: string; label: string }> = {
  strength: { bg: "#F0FDF4", border: "#BBF7D0", icon: "#16A34A", label: "#15803D" },
  opportunity: { bg: "#EFF6FF", border: "#BFDBFE", icon: "#2563EB", label: "#1D4ED8" },
  warning: { bg: "#FFF7ED", border: "#FED7AA", icon: "#EA580C", label: "#C2410C" },
};

const TYPE_LABEL: Record<Insight["type"], string> = {
  strength: "Strength",
  opportunity: "Opportunity",
  warning: "Watch",
};

export default function ExecutiveSummary({ runs }: ExecutiveSummaryProps) {
  const insights = computeInsights(runs);

  if (insights.length === 0) {
    return (
      <div className="rounded-xl p-8 text-center" style={{ background: "#FAF6F4", color: "#6B7280" }}>
        Run a check to generate the executive summary.
      </div>
    );
  }

  const strengths = insights.filter((i) => i.type === "strength");
  const opportunities = insights.filter((i) => i.type === "opportunity");
  const warnings = insights.filter((i) => i.type === "warning");

  return (
    <div className="rounded-xl overflow-hidden border border-gray-100">
      {/* Header */}
      <div
        className="px-6 py-4 flex items-center justify-between"
        style={{ background: "#1F2937" }}
      >
        <div>
          <h2 className="text-base font-semibold text-white">Executive Summary</h2>
          <p className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>
            Key findings from the latest monitoring run
          </p>
        </div>
        <div className="flex gap-3 text-xs">
          {[
            { label: "Strengths", count: strengths.length, color: "#16A34A" },
            { label: "Opportunities", count: opportunities.length, color: "#2563EB" },
            { label: "Watch", count: warnings.length, color: "#EA580C" },
          ].map(({ label, count, color }) => (
            <div key={label} className="text-right">
              <span className="block text-lg font-bold" style={{ color }}>{count}</span>
              <span style={{ color: "#6B7280" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Insights grid */}
      <div className="p-6 bg-white grid grid-cols-1 md:grid-cols-2 gap-3">
        {insights.map((insight, i) => {
          const c = COLORS[insight.type];
          return (
            <div
              key={i}
              className="rounded-lg p-4 border"
              style={{ background: c.bg, borderColor: c.border }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
                  style={{ background: c.icon, color: "white" }}
                >
                  {ICONS[insight.type]}
                </span>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-xs font-semibold uppercase tracking-wide"
                      style={{ color: c.label }}
                    >
                      {TYPE_LABEL[insight.type]}
                    </span>
                  </div>
                  <p className="text-sm font-semibold mb-1" style={{ color: "#1F2937" }}>
                    {insight.headline}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: "#6B7280" }}>
                    {insight.detail}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
