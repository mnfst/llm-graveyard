import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ScoutApi, ScoutChange, ScoutSnapshot } from "../src/scout/snapshot.js";

/** An empty catalogue in a temporary directory. */
export function emptyRepo(exclude: string[] = []): string {
  const root = mkdtempSync(join(tmpdir(), "catalogue-"));
  mkdirSync(join(root, "data"));
  const excluded = exclude.length ? `\n${exclude.map((p) => `  - ${p}`).join("\n")}` : " []";
  writeFileSync(
    join(root, "data/catalog.config.yaml"),
    `site_url: https://manifest.build\nimminent_days: 30\nexclude_providers:${excluded}\n`,
  );
  return root;
}

export const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

export function api(slug: string, over: Partial<ScoutApi> = {}): ScoutApi {
  return {
    slug,
    name: slug.toUpperCase(),
    host: `api.${slug}.com`,
    site: `https://${slug}.com`,
    category: "inference",
    docsUrl: null,
    changelogUrl: null,
    sources: [{ kind: "model_deprecations", url: `https://${slug}.com/deprecations` }],
    logo: null,
    ...over,
  };
}

export function change(
  apiSlug: string,
  model: string,
  over: Partial<ScoutChange> = {},
): ScoutChange {
  return {
    slug: model.toLowerCase(),
    api: apiSlug,
    title: `${model} stops working`,
    kind: "model_retirement",
    outcome: "fails",
    model,
    announcedAt: "2026-06-01",
    effectiveAt: "2027-01-06",
    scope: null,
    calls: [`model ${model}`],
    source: { url: `https://${apiSlug}.com/deprecations`, kind: "model_deprecations" },
    quote: `${model} will be shut down.`,
    migration: "Move to next-model.",
    migrationChange: null,
    needsDecision: null,
    text: {
      summary: `${model} is shut down on January 6, 2027.`,
      migration: "Send next-model instead.",
      by: "writer",
    },
    shortfall: [],
    publishedAt: "2026-10-01T10:00:00.000Z",
    updatedAt: "2026-10-10T10:00:00.000Z",
    ...over,
  };
}

export function snapshot(
  apis: ScoutApi[],
  changes: ScoutChange[],
  over: Partial<ScoutSnapshot> = {},
): ScoutSnapshot {
  return {
    version: 1,
    generatedAt: "2026-11-27T21:00:12.419Z",
    apis,
    breakingChanges: changes,
    moved: [],
    ...over,
  };
}
