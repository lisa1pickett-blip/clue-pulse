import { TRACKED_APPS } from "./apps";

export interface ParseResult {
  detectedApps: string[];
  citationOrder: string[];
  clueDetected: boolean;
}

export function parseResponse(response: string): ParseResult {
  const lower = response.toLowerCase();
  const detectedApps: string[] = [];
  const positionMap: { name: string; position: number }[] = [];

  for (const app of TRACKED_APPS) {
    let found = false;
    let firstPosition = Infinity;

    if (app.name === "Clue") {
      // Clue requires disambiguation: the word "clue" near an app-related term
      const clueMatches = [...lower.matchAll(/\bclue\b/g)];
      const disambiguators = ["app", "period", "tracker", "cycle", "health"];
      const otherAppNames = TRACKED_APPS.filter((a) => a.name !== "Clue").map(
        (a) => a.name.toLowerCase()
      );

      for (const match of clueMatches) {
        const start = Math.max(0, match.index! - 50);
        const end = Math.min(lower.length, match.index! + 50);
        const window = lower.slice(start, end);

        const hasDisambiguator = disambiguators.some((d) => window.includes(d));
        const hasOtherApp = otherAppNames.some((n) => window.includes(n));

        if (hasDisambiguator || hasOtherApp) {
          found = true;
          if (match.index! < firstPosition) firstPosition = match.index!;
        }
      }

      // Also check aliases
      for (const alias of app.aliases) {
        const idx = lower.indexOf(alias.toLowerCase());
        if (idx !== -1) {
          found = true;
          if (idx < firstPosition) firstPosition = idx;
        }
      }
    } else {
      // Other apps: simple case-insensitive match on name or aliases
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

  return {
    detectedApps,
    citationOrder,
    clueDetected: detectedApps.includes("Clue"),
  };
}
