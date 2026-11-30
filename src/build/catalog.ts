// dist/catalog.json: the small public file a program reads to know whether a
// model is going away: one line per model, with its page. Manifest's gateway
// reads it; its shape is a contract (version 1), so fields are only added.
import type { Catalog, LoadedModel } from "../data/load.js";
import { pagePath } from "./snapshot.js";

export const CATALOG_VERSION = 1;

export interface CatalogModel {
  provider: string;
  model: string;
  outcome: "fails" | "redirected";
  announced_on: string | null;
  shutdown_on: string | null;
  replacement: string | null;
  url: string;
}

/** Of two files naming one model, the one whose shutdown comes first; a dated one before an undated one. */
function sooner(a: LoadedModel, b: LoadedModel): LoadedModel {
  const day = (m: LoadedModel) => m.entry.shutdown_on ?? "9999";
  return day(b) < day(a) ? b : a;
}

/** One entry per provider and model id (lower case), in the order of the files. */
export function uniqueModels(models: LoadedModel[]): LoadedModel[] {
  const byId = new Map<string, LoadedModel>();
  for (const m of models) {
    const key = `${m.provider}\n${m.entry.model.toLowerCase()}`;
    const first = byId.get(key);
    byId.set(key, first ? sooner(first, m) : m);
  }
  return [...byId.values()];
}

export function catalogOf(catalog: Catalog, generatedAt: string) {
  const site = catalog.config.site_url.replace(/\/$/, "");
  const used = new Set(catalog.models.map((m) => m.provider));
  const models: CatalogModel[] = uniqueModels(catalog.models).map((m) => ({
    provider: m.provider,
    model: m.entry.model,
    outcome: m.entry.outcome,
    announced_on: m.entry.announced_on ?? null,
    shutdown_on: m.entry.shutdown_on ?? null,
    replacement: m.entry.replacement ?? null,
    url: `${site}${pagePath(m.provider, m.slug)}`,
  }));
  return {
    version: CATALOG_VERSION,
    generated_at: generatedAt,
    imminent_days: catalog.config.imminent_days,
    providers: [...catalog.providers.values()]
      .filter((p) => used.has(p.slug))
      .map((p) => ({
        slug: p.slug,
        name: p.entry.name,
        aliases: p.entry.aliases,
        url: `${site}/models/${p.slug}/`,
      })),
    models,
  };
}
