import { TRACKED_APPS } from "./apps";

export interface DetectedLink {
  url: string;
  isClue: boolean;
  domain: string;
}

export interface ParseResult {
  detectedApps: string[];
  citationOrder: string[];
  clueDetected: boolean;
  links: DetectedLink[];
  clueLinked: boolean;
}

const CLUE_DOMAINS = ["helloclue.com", "clue.plus", "clueapp.com"];

function extractLinks(response: string): DetectedLink[] {
  // Match http(s) URLs — LLMs sometimes produce markdown links or bare URLs
  const urlRegex = /https?:\/\/[^\s)\]'"<>]+/gi;
  const matches = [...response.matchAll(urlRegex)];
  const seen = new Set<string>();
  const links: DetectedLink[] = [];

  for (const match of matches) {
    const rawUrl = match[0].replace(/[.,;:!?]+$/, ""); // strip trailing punctuation
    if (seen.has(rawUrl)) continue;
    seen.add(rawUrl);

    let domain = "";
    try {
      domain = new URL(rawUrl).hostname.replace(/^www\./, "");
    } catch {
      continue;
    }

    links.push({
      url: rawUrl,
      domain,
      isClue: CLUE_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`)),
    });
  }

  return links;
}

export function parseResponse(response: string): ParseResult {
  const lower = response.toLowerCase();
  const detectedApps: string[] = [];
  const positionMap: { name: string; position: number }[] = [];

  for (const app of TRACKED_APPS) {
    let found = false;
    let firstPosition = Infinity;

    if (app.name === "Clue") {
      const clueMatches = [...lower.matchAll(/\bclue\b/g)];
      const disambiguators = [
        "app", "period", "tracker", "tracking", "cycle", "health",
        "menstrual", "fertility", "ovulat", "priv", "recommend",
        "popular", "feature", "calendar", "symptom", "data",
      ];
      const otherAppNames = TRACKED_APPS.filter((a) => a.name !== "Clue").map(
        (a) => a.name.toLowerCase()
      );

      for (const match of clueMatches) {
        // 150-char window avoids off-by-one misses on longer phrases
        const start = Math.max(0, match.index! - 150);
        const end = Math.min(lower.length, match.index! + 150);
        const window = lower.slice(start, end);

        const hasDisambiguator = disambiguators.some((d) => window.includes(d));
        const hasOtherApp = otherAppNames.some((n) => window.includes(n));

        if (hasDisambiguator || hasOtherApp) {
          found = true;
          if (match.index! < firstPosition) firstPosition = match.index!;
        }
      }

      for (const alias of app.aliases) {
        const idx = lower.indexOf(alias.toLowerCase());
        if (idx !== -1) {
          found = true;
          if (idx < firstPosition) firstPosition = idx;
        }
      }
    } else {
      const candidates = [app.name, ...app.aliases];
      for (const term of candidates) {
        const idx = lower.indexOf(term.toLowerCase());
        if (idx !== -1) {
          found = true;
          if (idx < firstPosition) firstPosition = idx;
        }
      }
    }

    if (found) {
      detectedApps.push(app.name);
      positionMap.push({ name: app.name, position: firstPosition });
    }
  }

  positionMap.sort((a, b) => a.position - b.position);
  const citationOrder = positionMap.map((p) => p.name);
  const links = extractLinks(response);

  return {
    detectedApps,
    citationOrder,
    clueDetected: detectedApps.includes("Clue"),
    links,
    clueLinked: links.some((l) => l.isClue),
  };
}
