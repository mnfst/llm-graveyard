// The repo's own data: it loads, it builds, and every old URL still lands on a page.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { catalogOf } from "../src/build/catalog.js";
import { pagePath } from "../src/build/snapshot.js";
import { loadCatalog } from "../src/data/load.js";
import { redirectPath } from "../src/redirects/legacy.js";
import { settleMap, targetsOf } from "../src/redirects/settle.js";

const catalog = loadCatalog(".");
const legacy = JSON.parse(readFileSync("data/redirects/legacy-map.json", "utf8")) as Record<
  string,
  string
>;
const moves = JSON.parse(readFileSync("data/.scout/_moved.json", "utf8")) as Array<{
  from: string;
  to: string;
}>;

describe("the catalogue", () => {
  it("is valid and not empty", () => {
    expect(catalog.models.length).toBeGreaterThan(1000);
    expect(catalog.providers.size).toBeGreaterThan(30);
  });

  it("holds no provider the settings exclude", () => {
    for (const p of catalog.config.exclude_providers) expect(catalog.providers.has(p)).toBe(false);
  });

  it("features only providers it has", () => {
    for (const p of catalog.config.featured_providers) expect(catalog.providers.has(p)).toBe(true);
  });

  it("gives every alias to one provider only", () => {
    const owners = new Map<string, string>();
    for (const p of catalog.providers.values()) {
      for (const alias of p.entry.aliases) {
        expect(owners.get(alias) ?? p.slug, `alias ${alias}`).toBe(p.slug);
        owners.set(alias, p.slug);
      }
    }
  });

  it("names a provider that exists in every model of the small catalogue", () => {
    const small = catalogOf(catalog, "2026-11-27T00:00:00.000Z");
    const slugs = new Set(small.providers.map((p) => p.slug));
    expect(small.models.every((m) => slugs.has(m.provider))).toBe(true);
  });

  it("sends every old URL to a page that exists", () => {
    const pages = new Set(catalog.models.map((m) => pagePath(m.provider, m.slug)));
    const providers = new Set(catalog.models.map((m) => m.provider));
    const targets = targetsOf(pages, providers);
    const map = settleMap(legacy, pages, providers, moves);
    for (const from of Object.keys(legacy))
      expect(targets.has(redirectPath(from, map)), from).toBe(true);
    const deep = Object.values(map).filter((to) => /^\/models\/[^/]+\/[^/]+/.test(to)).length;
    expect(deep).toBeGreaterThan(500);
  });
});
