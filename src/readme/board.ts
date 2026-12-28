// The README's board: which shutdowns a person sees, and how they are grouped.
// A model often has many ids (dated snapshots, regional copies) that go on the
// same day for the same replacement: those are one row, not twenty.
import { uniqueModels } from "../build/catalog.js";
import { pagePath } from "../build/snapshot.js";
import type { Catalog, LoadedModel } from "../data/load.js";
import type { Outcome } from "../schema/model.js";
import { shortReplacement } from "./replacement.js";

/** How far ahead "later" looks, and how far back "recently retired" does. */
export const LATER_DAYS = 180;
export const RETIRED_DAYS = 30;

export interface BoardModel {
  id: string;
  url: string;
  /** The provider's replacement sentence, whole. */
  replacement: string | null;
  announced: string | null;
}

export interface BoardRow {
  provider: string;
  providerName: string;
  providerUrl: string;
  /** The provider's logo file from the root, or null without one. */
  providerLogo: string | null;
  day: string;
  /** Days from today: 0 today, negative once past. */
  days: number;
  outcome: Outcome;
  models: BoardModel[];
  /** What to use instead, short; null when the provider names nothing. */
  instead: string | null;
}

export interface ProviderLine {
  name: string;
  url: string;
  /** The provider's logo file from the root, or null without one. */
  logo: string | null;
  soon: number;
  scheduled: number;
  next: string | null;
  /** The provider's deprecation policy in one sentence, when written. */
  policy: string | null;
}

export interface Board {
  /** The site's address, without a trailing slash. */
  site: string;
  /** When the scout's data was read: the files' `generated_at`. */
  generatedAt: string;
  today: string;
  imminentDays: number;
  totals: { tracked: number; scheduled: number; soon: number; retired: number; providers: number };
  soon: BoardRow[];
  soonElsewhere: BoardRow[];
  later: BoardRow[];
  retired: BoardRow[];
  providers: ProviderLine[];
}

const DAY_MS = 86_400_000;

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

interface Dated extends LoadedModel {
  day: string;
  days: number;
}

function rowsOf(models: Dated[], catalog: Catalog, site: string): BoardRow[] {
  const rows = new Map<string, BoardRow>();
  for (const m of models) {
    const instead = shortReplacement(m.entry.replacement);
    const key = [m.provider, m.day, m.entry.outcome, instead].join("\n");
    const model = {
      id: m.entry.model,
      url: `${site}${pagePath(m.provider, m.slug)}`,
      replacement: m.entry.replacement ?? null,
      announced: m.entry.announced_on ?? null,
    };
    const row = rows.get(key);
    if (row) row.models.push(model);
    else
      rows.set(key, {
        provider: m.provider,
        providerName: catalog.providers.get(m.provider)?.entry.name ?? m.provider,
        providerUrl: `${site}/models/${m.provider}/`,
        providerLogo: catalog.providers.get(m.provider)?.logo ?? null,
        day: m.day,
        days: m.days,
        outcome: m.entry.outcome,
        models: [model],
        instead,
      });
  }
  for (const row of rows.values()) row.models.sort((a, b) => a.id.length - b.id.length);
  return [...rows.values()].sort(
    (a, b) =>
      a.day.localeCompare(b.day) ||
      a.providerName.localeCompare(b.providerName) ||
      (a.models[0]?.id ?? "").localeCompare(b.models[0]?.id ?? ""),
  );
}

function providerLines(catalog: Catalog, upcoming: Dated[], site: string): ProviderLine[] {
  const lines = new Map<string, ProviderLine>();
  for (const m of upcoming) {
    const p = catalog.providers.get(m.provider);
    const line = lines.get(m.provider) ?? {
      name: p?.entry.name ?? m.provider,
      url: `${site}/models/${m.provider}/`,
      logo: p?.logo ?? null,
      soon: 0,
      scheduled: 0,
      next: null,
      policy: p?.intro?.summary ?? null,
    };
    line.scheduled += 1;
    if (m.days <= catalog.config.imminent_days) line.soon += 1;
    if (!line.next || m.day < line.next) line.next = m.day;
    lines.set(m.provider, line);
  }
  return [...lines.values()].sort(
    (a, b) => b.soon - a.soon || b.scheduled - a.scheduled || a.name.localeCompare(b.name),
  );
}

const siteOf = (catalog: Catalog) => catalog.config.site_url.replace(/\/$/, "");

function datedOf(models: LoadedModel[], today: string): Dated[] {
  return models.flatMap((m) =>
    m.entry.shutdown_on
      ? [{ ...m, day: m.entry.shutdown_on, days: daysBetween(today, m.entry.shutdown_on) }]
      : [],
  );
}

/** Every dated shutdown of every provider, grouped into rows. */
export function allRows(catalog: Catalog, today: string): BoardRow[] {
  return rowsOf(datedOf(uniqueModels(catalog.models), today), catalog, siteOf(catalog));
}

/** The board as it stands on `today` (YYYY-MM-DD, UTC). */
export function boardOf(
  catalog: Catalog,
  today: string,
  generatedAt = `${today}T00:00:00.000Z`,
): Board {
  const site = siteOf(catalog);
  const soonDays = catalog.config.imminent_days;
  const featured = new Set(catalog.config.featured_providers);
  const isFeatured = (p: string) => featured.size === 0 || featured.has(p);
  const models = uniqueModels(catalog.models);
  const dated = datedOf(models, today);
  const upcoming = dated.filter((m) => m.days >= 0);
  const pick = (keep: (m: Dated) => boolean) => rowsOf(dated.filter(keep), catalog, site);
  return {
    site,
    generatedAt,
    today,
    imminentDays: soonDays,
    totals: {
      tracked: models.length,
      scheduled: upcoming.length,
      soon: upcoming.filter((m) => m.days <= soonDays).length,
      retired: dated.length - upcoming.length,
      providers: new Set(models.map((m) => m.provider)).size,
    },
    soon: pick((m) => isFeatured(m.provider) && m.days >= 0 && m.days <= soonDays),
    soonElsewhere: pick((m) => !isFeatured(m.provider) && m.days >= 0 && m.days <= soonDays),
    later: pick((m) => isFeatured(m.provider) && m.days > soonDays && m.days <= LATER_DAYS),
    retired: pick((m) => isFeatured(m.provider) && m.days < 0 && m.days >= -RETIRED_DAYS).reverse(),
    providers: providerLines(catalog, upcoming, site),
  };
}
