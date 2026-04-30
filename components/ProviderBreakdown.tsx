"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { RunRecord } from "@/lib/storage";
import { CATEGORIES, Category } from "@/lib/prompts";
import { PROVIDER_COLORS, ProviderName, ALL_PROVIDER_NAMES } from "@/lib/llm";
import { useState } from "react";

interface ProviderBreakdownProps {
  runs: RunRecord[];
}

type View = "overall" | "by-category";

function computeOverall(run: RunRecord) {
  const providers = [...new Set(run.results.map((r) => r.provider))];
  return providers.map((provider) => {
    const providerResults = run.results.filter((r) => r.provider === provider);
    const cited = providerResults.filter((r) => r.clueDetected).length;
    const total = providerResults.length;
    return {
      provider,
      sov: total > 0 ? Math.round((cited / total) * 100) : 0,
      cited,
      total,
    };
  });
}

function computeByCategory(run: RunRecord) {
  const providers = [...new Set(run.results.map((r) => r.provider))];
  return CATEGORIES.map((cat) => {
    const entry: Record<string, string | number> = { category: cat };
    for (const provider of providers) {
      const providerCatResults = run.results.filter(
        (r) => r.provider === provider && r.category === cat
      );
      const cited = providerCatResults.filter((r) => r.clueDetected).length;
      const total = providerCatResults.length;
      entry[provider] = total > 0 ? Math.round((cited / total) * 100) : 0;
    }
    return entry;
  });
}

const tooltipStyle = {
  border: "none",
  borderRadius: "8px",
  background: "white",
  boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
  fontSize: "12px",
};

export default function ProviderBreakdown({ runs }: ProviderBreakdownProps) {
  const [view, setView] = useState<View>("overall");

  if (runs.length === 0) {
    return (
      <div className="rounded-xl p-8 text-center" style={{ background: "#FAF6F4", color: "#6B7280" }}>
        No data yet. Run a check to see provider comparisons.
      </div>
    );
  }

  const latest = runs[runs.length - 1];
  const providers = [...new Set(latest.results.map((r) => r.provider))];

  if (providers.length < 2) {
    return (
      <div className="rounded-xl p-6" style={{ background: "#FAF6F4" }}>
        <h2 className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: "#6B7280" }}>
          Citation by LLM Provider
        </h2>
        <div className="rounded-lg p-5 text-sm" style={{ background: "#FEF3C7", color: "#92400E" }}>
          <p className="font-medium mb-1">Only one provider active</p>
          <p>Add <code className="text-xs bg-yellow-100 px-1 rounded">GOOGLE_API_KEY</code>, <code className="text-xs bg-yellow-100 px-1 rounded">OPENAI_API_KEY</code>, or <code className="text-xs bg-yellow-100 px-1 rounded">PERPLEXITY_API_KEY</code> to your environment and re-run a check to compare across LLMs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl p-6" style={{ background: "#FAF6F4" }}>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-widest" style={{ color: "#6B7280" }}>
          Clue Citation by LLM Provider
        </h2>
        <div className="flex gap-1.5">
          {(["overall", "by-category"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className="px-3 py-1 rounded text-xs font-medium transition-colors"
              style={
                view === v
                  ? { background: "#E13336", color: "white" }
                  : { background: "#E5E7EB", color: "#6B7280" }
              }
            >
              {v === "overall" ? "Overall" : "By category"}
            </button>
          ))}
        </div>
      </div>

      {view === "overall" ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={computeOverall(latest)}
            margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis
              dataKey="provider"
              tick={{ fontSize: 12, fill: "#374151" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={(v) => `${v}%`}
              tick={{ fontSize: 11, fill: "#9CA3AF" }}
              tickLine={false}
              axisLine={false}
              domain={[0, 100]}
            />
            <Tooltip
              formatter={(value: number, _: string, props: { payload?: { provider?: string; cited?: number; total?: number } }) => [
                `${value}% (${props.payload?.cited}/${props.payload?.total} prompts)`,
                "Clue SOV",
              ]}
              contentStyle={tooltipStyle}
              cursor={{ fill: "rgba(0,0,0,0.04)" }}
            />
            <Bar dataKey="sov" radius={[4, 4, 0, 0]} maxBarSize={64} label={{ position: "top", formatter: (v: number) => `${v}%`, fontSize: 12, fill: "#6B7280" }}>
              {computeOverall(latest).map((entry) => (
                <Cell
                  key={entry.provider}
                  fill={PROVIDER_COLORS[entry.provider as ProviderName] ?? "#9CA3AF"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={computeByCategory(latest)}
            margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis
              dataKey="category"
              tick={{ fontSize: 11, fill: "#374151" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={(v) => `${v}%`}
              tick={{ fontSize: 11, fill: "#9CA3AF" }}
              tickLine={false}
              axisLine={false}
              domain={[0, 100]}
            />
            <Tooltip
              formatter={(value: number) => [`${value}%`, ""]}
              contentStyle={tooltipStyle}
              cursor={{ fill: "rgba(0,0,0,0.04)" }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
            />
            {providers.map((provider) => (
              <Bar
                key={provider}
                dataKey={provider}
                fill={PROVIDER_COLORS[provider as ProviderName] ?? "#9CA3AF"}
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}

      {/* Provider key legend with availability */}
      <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-gray-200">
        {ALL_PROVIDER_NAMES.map((name) => {
          const active = providers.includes(name);
          return (
            <div key={name} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: active ? PROVIDER_COLORS[name] : "#D1D5DB" }}
              />
              <span
                className="text-xs"
                style={{ color: active ? "#374151" : "#9CA3AF" }}
              >
                {name}
                {!active && <span className="ml-1 text-xs">(no key)</span>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
