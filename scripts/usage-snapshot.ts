import { Database } from 'bun:sqlite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type {
  ModelUsage,
  ProviderUsage,
  RhythmCell,
  UsageDay,
  UsageSnapshot,
} from '../src/types/usage';

type HistoryRow = {
  timestamp: string;
  provider: string | null;
  model: string | null;
  promptTokens: number | null;
  completionTokens: number | null;
  cost: number | null;
  tokens: string | null;
};

type ConnectionRow = { id: string; provider: string; name: string | null };
type NodeRow = { id: string; name: string | null };

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

const LABEL_OVERRIDES: Record<string, string> = {
  commandcode: 'CommandCode',
  cline: 'Cline',
  openrouter: 'OpenRouter',
  opencode: 'OpenCode',
  sumopod: 'SumoPod',
  'vercel-ai-gateway': 'Vercel AI Gateway',
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function roundCost(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function parseCachedTokens(raw: string | null): number {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw) as { cached_tokens?: number };
    return Number(parsed.cached_tokens ?? 0);
  } catch {
    return 0;
  }
}

/**
 * Resolves the 9router SQLite database path from an argument or platform defaults.
 *
 * @param explicit - Optional explicit database path.
 * @returns Absolute path to the database file.
 */
export function resolveDatabasePath(explicit?: string): string {
  if (explicit) return resolve(explicit);

  const appData = process.env.APPDATA;
  if (appData) return resolve(appData, '9router', 'db', 'data.sqlite');

  const home = process.env.HOME ?? process.env.USERPROFILE ?? '';
  return resolve(home, '.config', '9router', 'db', 'data.sqlite');
}

function emptyProviderUsage(): ProviderUsage {
  return {
    requests: 0,
    promptTokens: 0,
    completionTokens: 0,
    cachedTokens: 0,
    cost: 0,
  };
}

function emptyModelUsage(model: string, provider: string): ModelUsage {
  return {
    model,
    provider,
    requests: 0,
    promptTokens: 0,
    completionTokens: 0,
    cachedTokens: 0,
    cost: 0,
  };
}

function createDay(date: string): UsageDay {
  return {
    date,
    requests: 0,
    promptTokens: 0,
    completionTokens: 0,
    cachedTokens: 0,
    cost: 0,
    providers: {},
    models: {},
  };
}

function resolveProviderLabels(db: Database): {
  labels: Record<string, string>;
  keyFor: (provider: string | null) => string;
} {
  const nodes = db.query('SELECT id, name FROM providerNodes').all() as NodeRow[];
  const connections = db
    .query('SELECT id, provider, name FROM providerConnections')
    .all() as ConnectionRow[];

  const nodeNames = new Map<string, string>();
  for (const node of nodes) {
    if (node.name) nodeNames.set(node.id, node.name);
  }

  for (const connection of connections) {
    for (const candidate of [connection.provider, connection.id]) {
      if (nodeNames.has(candidate) && !nodeNames.has(connection.provider)) {
        nodeNames.set(connection.provider, nodeNames.get(candidate) ?? '');
      }
    }
  }

  const labels: Record<string, string> = {};
  const keyByRaw = new Map<string, string>();

  for (const [id, name] of nodeNames) {
    if (!name) continue;
    const key = slugify(name);
    keyByRaw.set(id, key);
    labels[key] = name;
  }

  for (const [raw, label] of Object.entries(LABEL_OVERRIDES)) {
    keyByRaw.set(raw, raw);
    labels[raw] = label;
  }

  const keyFor = (provider: string | null): string => {
    const raw = provider ?? 'unknown';
    const mapped = keyByRaw.get(raw);
    if (mapped) return mapped;
    const key = slugify(raw) || 'unknown';
    if (!labels[key]) labels[key] = key === 'unknown' ? 'Unknown' : key;
    return key;
  };

  return { labels, keyFor };
}

/**
 * Aggregates the 9router usage database into a dashboard snapshot.
 *
 * @param dbPath - Absolute path to the SQLite database.
 * @returns Usage snapshot with meta, providers, daily rows, and rhythm cells.
 */
export function buildUsageSnapshot(dbPath: string): UsageSnapshot {
  const db = new Database(dbPath, { readonly: true });

  try {
    const { labels, keyFor } = resolveProviderLabels(db);

    const rows = db
      .query(
        `SELECT timestamp, provider, model, promptTokens, completionTokens, cost, tokens
         FROM usageHistory
         WHERE status = 'ok'
         ORDER BY timestamp ASC`,
      )
      .all() as HistoryRow[];

    const daily = new Map<string, UsageDay>();
    const rhythm: Record<string, Record<string, RhythmCell>> = {};
    const providers = new Map<string, number>();

    let totalRequests = 0;
    let totalCost = 0;
    let totalPromptTokens = 0;
    let totalCompletionTokens = 0;
    let totalCachedTokens = 0;
    let firstSeen = '';
    let lastSeen = '';

    for (const row of rows) {
      const wibStamp = new Date(new Date(row.timestamp).getTime() + WIB_OFFSET_MS);
      const date = wibStamp.toISOString().slice(0, 10);
      const provider = keyFor(row.provider);
      const model = row.model ?? 'unknown';
      const promptTokens = Number(row.promptTokens ?? 0);
      const completionTokens = Number(row.completionTokens ?? 0);
      const cachedTokens = Math.min(parseCachedTokens(row.tokens), promptTokens);
      const cost = Number(row.cost ?? 0);

      providers.set(provider, (providers.get(provider) ?? 0) + cost);

      let day = daily.get(date);
      if (!day) {
        day = createDay(date);
        daily.set(date, day);
      }

      const dayProvider = day.providers[provider] ?? emptyProviderUsage();
      dayProvider.requests += 1;
      dayProvider.promptTokens += promptTokens;
      dayProvider.completionTokens += completionTokens;
      dayProvider.cachedTokens += cachedTokens;
      dayProvider.cost += cost;
      day.providers[provider] = dayProvider;

      const modelKey = `${provider}|${model}`;
      const dayModel = day.models[modelKey] ?? emptyModelUsage(model, provider);
      dayModel.requests += 1;
      dayModel.promptTokens += promptTokens;
      dayModel.completionTokens += completionTokens;
      dayModel.cachedTokens += cachedTokens;
      dayModel.cost += cost;
      day.models[modelKey] = dayModel;

      day.requests += 1;
      day.promptTokens += promptTokens;
      day.completionTokens += completionTokens;
      day.cachedTokens += cachedTokens;
      day.cost += cost;

      const hourKey = String(wibStamp.getUTCHours());
      const dayRhythm = (rhythm[date] ??= {});
      const cell = (dayRhythm[hourKey] ??= {
        cost: 0,
        requests: 0,
        promptTokens: 0,
        completionTokens: 0,
      });
      cell.cost += cost;
      cell.requests += 1;
      cell.promptTokens += promptTokens;
      cell.completionTokens += completionTokens;

      totalRequests += 1;
      totalCost += cost;
      totalPromptTokens += promptTokens;
      totalCompletionTokens += completionTokens;
      totalCachedTokens += cachedTokens;
      if (!firstSeen) firstSeen = row.timestamp;
      lastSeen = row.timestamp;
    }

    const dates = [...daily.keys()].sort();
    const days = dates.map((date) => {
      const day = daily.get(date) as UsageDay;
      day.cost = roundCost(day.cost);
      for (const provider of Object.values(day.providers)) provider.cost = roundCost(provider.cost);
      for (const model of Object.values(day.models)) model.cost = roundCost(model.cost);
      return day;
    });

    for (const dayRhythm of Object.values(rhythm)) {
      for (const cell of Object.values(dayRhythm)) {
        cell.cost = roundCost(cell.cost);
      }
    }

    return {
      meta: {
        source: '9router',
        generatedAt: new Date().toISOString(),
        firstSeen,
        lastSeen,
        firstDate: dates[0] ?? '',
        lastDate: dates[dates.length - 1] ?? '',
        activeDays: days.length,
        totalRequests,
        totalCost: roundCost(totalCost),
        totalPromptTokens,
        totalCompletionTokens,
        totalCachedTokens,
      },
      providers: [...providers.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([id]) => ({ id, label: labels[id] ?? id })),
      daily: days,
      rhythm,
    };
  } finally {
    db.close();
  }
}

/**
 * Writes a snapshot JSON file to disk.
 *
 * @param snapshot - Usage snapshot to serialize.
 * @param outputPath - Destination path; defaults to the bundled snapshot file.
 * @returns Absolute path of the written file.
 */
export function writeUsageSnapshot(snapshot: UsageSnapshot, outputPath?: string): string {
  const output = outputPath ?? resolve(import.meta.dir, '..', 'src', 'data', 'usage.json');
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, JSON.stringify(snapshot));
  return output;
}
