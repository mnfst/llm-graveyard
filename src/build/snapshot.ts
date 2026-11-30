// dist/snapshot.json: everything a website needs to draw the catalogue's
// pages, in the shape of the scout's own snapshot (so a site built for one
// reads the other), plus what only this repo holds: each provider's intro,
// recorded errors, aliases and logo, and the file a reader would edit.
import { readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { type Catalog, type LoadedModel, type LoadedProvider } from "../data/load.js";
import { indexable, shortfallOf } from "../schema/model.js";

export const SNAPSHOT_VERSION = 1;

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function logoOf(root: string, p: LoadedProvider) {
  if (!p.logo) return null;
  const contentType = TYPES[extname(p.logo)];
  return contentType
    ? { contentType, base64: readFileSync(join(root, p.logo)).toString("base64") }
    : null;
}

function apiOf(root: string, p: LoadedProvider) {
  const e = p.entry;
  return {
    slug: p.slug,
    name: e.name,
    host: e.host,
    site: e.site,
    category: e.category ?? null,
    docsUrl: e.docs_url ?? null,
    changelogUrl: e.changelog_url ?? null,
    sources: e.sources.map((s) => ({ kind: s.kind, url: s.url })),
    logo: logoOf(root, p),
    aliases: e.aliases,
    errors: e.errors.map((x) => ({ status: x.status, note: x.note ?? null, body: x.body })),
    intro: p.intro,
    file: p.file,
  };
}

function changeOf(m: LoadedModel) {
  const e = m.entry;
  return {
    slug: m.slug,
    api: m.provider,
    title: e.title,
    kind: "model_retirement",
    outcome: e.outcome,
    model: e.model,
    announcedAt: e.announced_on ?? null,
    effectiveAt: e.shutdown_on ?? null,
    scope: e.scope ?? null,
    calls: e.calls ?? [`model ${e.model}`],
    method: null,
    path: null,
    source: { url: e.source.url, kind: e.source.kind },
    quote: e.quote ?? null,
    migration: e.replacement ?? null,
    migrationChange: e.replacement_change ?? null,
    needsDecision: e.needs_decision ?? null,
    text: e.summary
      ? { summary: e.summary, migration: e.migration_guide ?? null, by: e.text_by ?? "community" }
      : null,
    indexable: indexable(e),
    shortfall: shortfallOf(e),
    publishedAt: e.published_at,
    updatedAt: e.updated_at,
    file: m.file,
  };
}

export const pagePath = (provider: string, slug: string) => `/models/${provider}/${slug}/`;

export interface Move {
  from: string;
  to: string;
}

/**
 * The moves a site should still answer: none from an address that is a page
 * again, each to a page that exists (followed through other moves), else to
 * its provider's models.
 */
export function settleMoves(
  moves: Move[],
  pages: ReadonlySet<string>,
  providers: ReadonlySet<string>,
): Move[] {
  const next = new Map(moves.map((m) => [m.from, m.to]));
  const settled: Move[] = [];
  for (const { from } of moves) {
    if (pages.has(from)) continue;
    let to = next.get(from) as string;
    for (let hops = 0; !pages.has(to) && next.has(to) && hops < 10; hops++)
      to = next.get(to) as string;
    const provider = /^\/models\/([^/]+)\//.exec(to)?.[1] ?? "";
    if (!pages.has(to)) to = providers.has(provider) ? `/models/${provider}/` : "/models/";
    if (to !== from) settled.push({ from, to });
  }
  return settled;
}

/** The snapshot of `catalog`: only providers that have a model. */
export function snapshotOf(catalog: Catalog, root: string, generatedAt: string, moves: Move[]) {
  const used = new Set(catalog.models.map((m) => m.provider));
  const pages = new Set(catalog.models.map((m) => pagePath(m.provider, m.slug)));
  return {
    version: SNAPSHOT_VERSION,
    generatedAt,
    apis: [...catalog.providers.values()]
      .filter((p) => used.has(p.slug))
      .map((p) => apiOf(root, p)),
    breakingChanges: catalog.models.map(changeOf),
    moved: settleMoves(moves, pages, used),
  };
}
