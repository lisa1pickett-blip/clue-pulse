export interface TrackedApp {
  name: string;
  aliases: string[];
  isPrimary?: boolean;
}

export const TRACKED_APPS: TrackedApp[] = [
  {
    name: "Clue",
    aliases: ["clue period", "clue app", "clue tracker", "clue cycle", "clue period tracker"],
    isPrimary: true,
  },
  { name: "Flo", aliases: ["flo health", "flo app", "flo period"] },
  { name: "Natural Cycles", aliases: ["naturalcycles", "natural cycles app"] },
  { name: "Stardust", aliases: ["stardust app", "stardust period"] },
  { name: "Drip", aliases: ["drip app", "drip period", "drip fertility"] },
  { name: "Euki", aliases: ["euki app"] },
  { name: "Periodical", aliases: ["periodical app"] },
  { name: "Ovia", aliases: ["ovia health", "ovia fertility", "ovia app"] },
  { name: "Glow", aliases: ["glow app", "glow fertility", "glow period"] },
  { name: "Apple Health", aliases: ["apple health app", "health app"] },
  { name: "Oura", aliases: ["oura ring", "oura app"] },
  { name: "Whoop", aliases: ["whoop band", "whoop app", "whoop strap"] },
];

export const APP_NAMES = TRACKED_APPS.map((a) => a.name);
