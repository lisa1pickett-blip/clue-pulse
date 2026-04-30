import fs from "fs";
import path from "path";
import { Category } from "./prompts";
import { DetectedLink } from "./parser";

const DATA_PATH = path.join(process.cwd(), "data", "results.json");

export interface PromptResult {
  promptId: number;
  promptText: string;
  category: Category;
  provider: string;
  rawResponse: string;
  detectedApps: string[];
  citationOrder: string[];
  clueDetected: boolean;
  links: DetectedLink[];
  clueLinked: boolean;
}

export interface RunRecord {
  id: string;
  timestamp: string;
  results: PromptResult[];
}

export interface ResultsStore {
  runs: RunRecord[];
}

function ensureFile(): ResultsStore {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify({ runs: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_PATH, "utf-8")) as ResultsStore;
}

export function readResults(): ResultsStore {
  return ensureFile();
}

export function saveRun(record: RunRecord): void {
  const store = ensureFile();
  store.runs.push(record);
  // Keep last 50 runs
  if (store.runs.length > 50) store.runs = store.runs.slice(-50);
  fs.writeFileSync(DATA_PATH, JSON.stringify(store, null, 2));
}
