// The scout's snapshot: what Okapi found on the providers' own pages, as its
// export serves it (GET /api/export/snapshot). This file reads it, keeps the
// retirements of single models on AI providers, and turns each into the
// catalogue's own shape.
import { readFileSync } from "node:fs";
import {
  isModelSlug,
  type ModelEntry,
  type ProviderEntry,
  type Shortfall,
  shortfallOf,
} from "../schema/model.js";
import { same } from "../data/files.js";

export const SNAPSHOT_VERSION = 1;

export interface ScoutApi {
  slug: string;
  name: string;
  host: string;
  site: string;
  category: string | null;
  docsUrl: string | null;
  changelogUrl: string | null;
  sources: Array<{ kind: string; url: string }>;
  logo: { contentType: string; base64: string } | null;
}

export interface ScoutChange {
  slug: string;
  api: string;
  title: string;
  kind: string;
  outcome: "fails" | "redirected";
  model: string | null;
  announcedAt: string | null;
  effectiveAt: string | null;
  scope: string | null;
  calls: string[];
  source: { url: string; kind: string };
  quote: string | null;
  migration: string | null;
  migrationChange: string | null;
  needsDecision: string | null;
  text: { summary: string; migration: string | null; by: "writer" | "team" } | null;
  shortfall: string[];
  publishedAt: string;
  updatedAt: string;
}

export interface ScoutSnapshot {
  version: number;
  generatedAt: string;
  apis: ScoutApi[];
  breakingChanges: ScoutChange[];
  moved?: Array<{ from: string; to: string }>;
}

/** What the scout says of one provider: its facts, its logo and its models by slug. */
export interface ScoutProvider {
  entry: ScoutProviderFields;
  logo: { ext: string; bytes: Buffer } | null;
  models: Map<string, ModelEntry>;
}

/** The provider's fields the scout owns; `aliases` and `errors` are people's. */
export type ScoutProviderFields = Omit<ProviderEntry, "aliases" | "errors">;

export function checkSnapshot(value: unknown): ScoutSnapshot {
  const s = value as Partial<ScoutSnapshot> | null;
  if (!s || s.version !== SNAPSHOT_VERSION)
    throw new Error(`the snapshot's version is ${s?.version}, not ${SNAPSHOT_VERSION}`);
  if (!Array.isArray(s.apis) || !Array.isArray(s.breakingChanges))
    throw new Error("the snapshot has no apis or breakingChanges");
  if (typeof s.generatedAt !== "string" || Number.isNaN(Date.parse(s.generatedAt)))
    throw new Error("the snapshot has no generatedAt");
  return s as ScoutSnapshot;
}

/** The snapshot from a file, or from a URL with the bearer token `OKAPI_SNAPSHOT_TOKEN`. */
export async function readSnapshot(
  from: string,
  token = process.env.OKAPI_SNAPSHOT_TOKEN,
): Promise<ScoutSnapshot> {
  if (!/^https?:\/\//.test(from)) return checkSnapshot(JSON.parse(readFileSync(from, "utf8")));
  if (!token) throw new Error("OKAPI_SNAPSHOT_TOKEN is not set");
  const res = await fetch(from, {
    headers: { authorization: `Bearer ${token}`, accept: "application/json" },
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`the snapshot's server answered ${res.status}`);
  return checkSnapshot(await res.json());
}

/** `value` without its empty fields: a YAML file says nothing rather than null. */
function compact<T extends Record<string, unknown>>(value: T): T {
  const kept = Object.entries(value).filter(([, v]) => v !== null && v !== undefined && v !== "");
  return Object.fromEntries(kept) as T;
}

const SHORTFALLS = new Set<string>(["aggregator_source", "no_date", "no_migration"]);

/** One retirement in the catalogue's shape. */
export function toEntry(c: ScoutChange): ModelEntry {
  const model = c.model ?? "";
  const entry = compact({
    model,
    title: c.title,
    outcome: c.outcome,
    announced_on: c.announcedAt ?? undefined,
    shutdown_on: c.effectiveAt ?? undefined,
    scope: c.scope ?? undefined,
    replacement: c.migration ?? undefined,
    replacement_change: c.migrationChange ?? undefined,
    needs_decision: c.needsDecision ?? undefined,
    summary: c.text?.summary ?? undefined,
    migration_guide: c.text?.migration ?? undefined,
    text_by: c.text?.by ?? undefined,
    quote: c.quote ?? undefined,
    source: { url: c.source.url, kind: c.source.kind },
    calls: same(c.calls, [`model ${model}`]) ? undefined : c.calls,
    published_at: c.publishedAt,
    updated_at: c.updatedAt,
  }) as ModelEntry;
  // the scout's own word on what the page lacks, kept only where the rule would say otherwise
  const shortfall = c.shortfall.filter((s) => SHORTFALLS.has(s)) as Shortfall[];
  return same(shortfallOf(entry), shortfall) ? entry : { ...entry, shortfall };
}

function toProvider(api: ScoutApi): ScoutProviderFields {
  return compact({
    name: api.name,
    host: api.host,
    site: api.site,
    category: api.category ?? undefined,
    docs_url: api.docsUrl ?? undefined,
    changelog_url: api.changelogUrl ?? undefined,
    sources: api.sources.map((s) => ({ url: s.url, kind: s.kind })),
  }) as ScoutProviderFields;
}

const LOGO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/svg+xml": "svg",
  "image/webp": "webp",
};

function logoOf(api: ScoutApi): ScoutProvider["logo"] {
  const ext = api.logo ? LOGO_EXT[api.logo.contentType] : undefined;
  return api.logo && ext ? { ext, bytes: Buffer.from(api.logo.base64, "base64") } : null;
}

/** Whether a change is one model's retirement, with a slug the catalogue can file. */
export const isModel = (c: ScoutChange): boolean => Boolean(c.model) && isModelSlug(c.slug);

/**
 * The providers of the snapshot that retire models, by slug, without the
 * `excluded` ones: each with its models by slug.
 */
export function scoutProviders(
  snapshot: ScoutSnapshot,
  excluded: readonly string[],
): Map<string, ScoutProvider> {
  const apis = new Map(snapshot.apis.map((a) => [a.slug, a]));
  const providers = new Map<string, ScoutProvider>();
  for (const c of snapshot.breakingChanges) {
    const api = apis.get(c.api);
    if (!api || !isModel(c) || excluded.includes(c.api)) continue;
    if (!providers.has(c.api))
      providers.set(c.api, { entry: toProvider(api), logo: logoOf(api), models: new Map() });
    providers.get(c.api)?.models.set(c.slug, toEntry(c));
  }
  return providers;
}

/** The moves between model pages of the providers kept: `[from, to]` paths under /models/. */
export function scoutMoves(
  snapshot: ScoutSnapshot,
  kept: ReadonlySet<string>,
): Array<{ from: string; to: string }> {
  const provider = (path: string) => /^\/models\/([^/]+)\/./.exec(path)?.[1];
  return (snapshot.moved ?? [])
    .filter(
      (m) => kept.has(provider(m.to) ?? "") && provider(m.from) !== undefined && m.from !== m.to,
    )
    .map(({ from, to }) => ({ from, to }))
    .sort((a, b) => (a.from < b.from ? -1 : 1));
}
