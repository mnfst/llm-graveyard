import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { build } from "../src/build/build.js";
import { settleMoves } from "../src/build/snapshot.js";
import { CatalogError, loadCatalog } from "../src/data/load.js";
import { importSnapshot } from "../src/scout/apply.js";
import { PNG, api, change, emptyRepo, snapshot } from "./helpers.js";

function built() {
  const root = emptyRepo();
  const changes = [
    change("openai", "gpt-4"),
    change("openai", "GPT-4", { slug: "gpt-4-2", effectiveAt: "2026-12-01" }),
    change("openai", "o1", {
      effectiveAt: null,
      migration: null,
      text: null,
      shortfall: ["no_migration"],
    }),
    change("together-ai", "Qwen/Qwen3-4B", {
      slug: "qwen/qwen3-4b",
      calls: ["model Qwen/Qwen3-4B", "model qwen3"],
    }),
  ];
  const apis = [
    api("openai", { logo: { contentType: "image/png", base64: PNG } }),
    api("together-ai"),
    api("idle"),
  ];
  const moved = [
    { from: "/models/openai/old/", to: "/models/openai/gpt-4/" },
    { from: "/models/openai/older/", to: "/models/openai/old/" },
    { from: "/models/openai/lost/", to: "/models/openai/gone/" },
    { from: "/models/openai/gpt-4/", to: "/models/openai/elsewhere/" },
  ];
  importSnapshot(root, snapshot(apis, changes, { moved }));
  const counted = build(root, join(root, "dist"));
  const read = (name: string) => JSON.parse(readFileSync(join(root, "dist", name), "utf8"));
  return {
    root,
    counted,
    snap: read("snapshot.json"),
    cat: read("catalog.json"),
    redirects: read("redirects.json"),
  };
}

describe("build", () => {
  const { counted, snap, cat } = built();

  it("counts what it wrote", () => {
    expect(counted).toEqual({ providers: 2, models: 4, indexable: 3 });
  });

  it("writes the snapshot in the scout's shape, with the file to edit", () => {
    expect(snap.version).toBe(1);
    expect(snap.generatedAt).toBe("2026-11-27T21:00:12.419Z");
    const gpt = snap.breakingChanges.find((c: { slug: string }) => c.slug === "gpt-4");
    expect(gpt).toMatchObject({
      api: "openai",
      kind: "model_retirement",
      model: "gpt-4",
      effectiveAt: "2027-01-06",
      announcedAt: "2026-06-01",
      calls: ["model gpt-4"],
      migration: "Move to next-model.",
      text: {
        summary: "gpt-4 is shut down on January 6, 2027.",
        migration: "Send next-model instead.",
        by: "writer",
      },
      indexable: true,
      shortfall: [],
      file: "data/models/openai/gpt-4.yaml",
    });
  });

  it("keeps the scout's word on what a page lacks, and a nested slug with its own calls", () => {
    const o1 = snap.breakingChanges.find((c: { slug: string }) => c.slug === "o1");
    expect(o1).toMatchObject({
      indexable: false,
      shortfall: ["no_migration"],
      text: null,
      effectiveAt: null,
    });
    const qwen = snap.breakingChanges.find((c: { api: string }) => c.api === "together-ai");
    expect(qwen).toMatchObject({
      slug: "qwen/qwen3-4b",
      calls: ["model Qwen/Qwen3-4B", "model qwen3"],
      file: "data/models/together-ai/qwen/qwen3-4b.yaml",
    });
  });

  it("carries a provider's logo, and leaves out a provider without a model", () => {
    expect(snap.apis.map((a: { slug: string }) => a.slug)).toEqual(["openai", "together-ai"]);
    expect(snap.apis[0].logo).toEqual({ contentType: "image/png", base64: PNG });
    expect(snap.apis[1].logo).toBeNull();
  });

  it("settles the moves on pages that exist", () => {
    expect(snap.moved).toEqual([
      { from: "/models/openai/lost/", to: "/models/openai/" },
      { from: "/models/openai/old/", to: "/models/openai/gpt-4/" },
      { from: "/models/openai/older/", to: "/models/openai/gpt-4/" },
    ]);
  });

  it("lists each model once in the small catalogue, the sooner shutdown of two notices", () => {
    expect(cat).toMatchObject({ version: 1, imminent_days: 30 });
    const gpt = cat.models.filter((m: { model: string }) => m.model.toLowerCase() === "gpt-4");
    expect(gpt).toEqual([
      expect.objectContaining({
        shutdown_on: "2026-12-01",
        url: "https://manifest.build/models/openai/gpt-4-2/",
      }),
    ]);
    expect(cat.models).toHaveLength(3);
    expect(cat.providers[0]).toEqual({
      slug: "openai",
      name: "OPENAI",
      aliases: [],
      url: "https://manifest.build/models/openai/",
    });
  });
});

describe("the old domain's redirects", () => {
  it("point at the site, or at the address that has the pages until it does", () => {
    const { root, redirects } = built();
    expect(redirects.site).toBe("https://manifest.build");
    const config =
      "site_url: https://manifest.build\nredirect_site_url: https://www.okapi.bot/\nimminent_days: 30\n";
    writeFileSync(join(root, "data/catalog.config.yaml"), config);
    build(root, join(root, "dist"));
    const rebuilt = JSON.parse(readFileSync(join(root, "dist/redirects.json"), "utf8"));
    expect(rebuilt.site).toBe("https://www.okapi.bot");
  });
});

describe("settleMoves", () => {
  it("sends a move whose provider is gone to the front page", () => {
    expect(
      settleMoves([{ from: "/models/x/a/", to: "/models/x/b/" }], new Set(), new Set()),
    ).toEqual([{ from: "/models/x/a/", to: "/models/" }]);
  });
});

describe("loadCatalog", () => {
  it("names every file that is wrong", () => {
    const root = emptyRepo();
    importSnapshot(root, snapshot([api("openai")], [change("openai", "gpt-4")]));
    writeFileSync(
      join(root, "data/models/openai/gpt-4.yaml"),
      "model: gpt-4\ntitle: t\noutcome: maybe\nshutdown_on: 2027-02-31\n",
    );
    writeFileSync(join(root, "data/models/openai/Bad Name.yaml"), "model: x\n");
    expect(() => loadCatalog(root)).toThrow(CatalogError);
    try {
      loadCatalog(root);
    } catch (err) {
      const text = (err as CatalogError).problems.join("\n");
      expect(text).toContain("data/models/openai/gpt-4.yaml: outcome");
      expect(text).toContain(
        "data/models/openai/gpt-4.yaml: shutdown_on: not a day of the calendar",
      );
      expect(text).toContain(
        "data/models/openai/Bad Name.yaml: a model's file is data/models/<provider>/<slug>.yaml",
      );
    }
  });

  it("refuses a model whose provider has no file", () => {
    const root = emptyRepo();
    importSnapshot(root, snapshot([api("openai")], [change("openai", "gpt-4")]));
    writeFileSync(join(root, "data/providers/openai.yaml"), "name: [broken");
    expect(() => loadCatalog(root)).toThrow(/no data\/providers\/openai.yaml for its provider/);
  });
});
