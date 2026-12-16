// npm run build [-- --root dir] [--out dir]
// Checks the catalogue and writes what others read: dist/snapshot.json (the
// websites), dist/catalog.json (programs), dist/schema.json (editors),
// dist/redirects.json (the old domain's redirects) and dist/shutdowns.ics
// (calendars).
import { join, resolve } from "node:path";
import { zodToJsonSchema } from "zod-to-json-schema";
import { META_FILE, MOVED_FILE, readJson, write } from "../data/files.js";
import { type Catalog, CatalogError, loadCatalog } from "../data/load.js";
import { ModelEntry, ProviderEntry } from "../schema/model.js";
import { calendarOf } from "./calendar.js";
import { catalogOf } from "./catalog.js";
import { type Move, pagePath, snapshotOf } from "./snapshot.js";
import { settleMap } from "../redirects/settle.js";

export function schemas() {
  return {
    $schema: "http://json-schema.org/draft-07/schema#",
    title: "Model deprecations catalogue",
    definitions: {
      model: zodToJsonSchema(ModelEntry, { $refStrategy: "none" }),
      provider: zodToJsonSchema(ProviderEntry, { $refStrategy: "none" }),
    },
  };
}

/** The old domain's paths, each settled on a page of today's catalogue. */
function redirectsOf(root: string, catalog: Catalog, moves: Move[]) {
  const legacy = readJson<Record<string, string>>(join(root, "redirects/legacy-map.json"), {});
  const pages = new Set(catalog.models.map((m) => pagePath(m.provider, m.slug)));
  const providers = new Set(catalog.models.map((m) => m.provider));
  const site = (catalog.config.redirect_site_url ?? catalog.config.site_url).replace(/\/$/, "");
  return { site, map: settleMap(legacy, pages, providers, moves) };
}

/** Builds `root`'s catalogue into `out`; returns what it counted. */
export function build(root: string, out: string, now = new Date()) {
  const catalog = loadCatalog(root);
  const meta = readJson<{ generated_at?: string }>(join(root, META_FILE), {});
  const generatedAt = meta.generated_at ?? now.toISOString();
  const snapshot = snapshotOf(
    catalog,
    root,
    generatedAt,
    readJson<Move[]>(join(root, MOVED_FILE), []),
  );
  const small = catalogOf(catalog, generatedAt);
  write(join(out, "snapshot.json"), `${JSON.stringify(snapshot)}\n`);
  write(join(out, "catalog.json"), `${JSON.stringify(small)}\n`);
  write(join(out, "schema.json"), `${JSON.stringify(schemas(), null, 2)}\n`);
  write(join(out, "shutdowns.ics"), calendarOf(catalog, generatedAt));
  write(
    join(out, "redirects.json"),
    `${JSON.stringify(redirectsOf(root, catalog, snapshot.moved))}\n`,
  );
  return {
    providers: snapshot.apis.length,
    models: snapshot.breakingChanges.length,
    indexable: snapshot.breakingChanges.filter((c) => c.indexable).length,
  };
}

function arg(flag: string, fallback: string): string {
  const at = process.argv.indexOf(flag);
  return at >= 0 ? (process.argv[at + 1] ?? fallback) : fallback;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const root = resolve(arg("--root", "."));
    const counted = build(root, resolve(arg("--out", join(root, "dist"))));
    console.log(
      `${counted.models} models (${counted.indexable} with every fact) on ${counted.providers} providers`,
    );
  } catch (err) {
    console.error(err instanceof CatalogError ? err.message : err);
    process.exit(1);
  }
}
