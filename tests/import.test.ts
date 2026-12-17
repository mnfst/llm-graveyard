import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { readYaml } from "../src/data/files.js";
import { loadCatalog } from "../src/data/load.js";
import { ImportRefused, importSnapshot } from "../src/scout/apply.js";
import { countsOf, needsReview, reportOf } from "../src/scout/report.js";
import { PNG, api, change, emptyRepo, snapshot } from "./helpers.js";

const file = (root: string, path: string) => join(root, path);
const model = (root: string, path: string) => readYaml(file(root, path)) as Record<string, unknown>;
const edit = (root: string, path: string, from: string, to: string) =>
  writeFileSync(file(root, path), readFileSync(file(root, path), "utf8").replace(from, to));

const GPT = "data/models/openai/gpt-4.yaml";
const first = () =>
  snapshot([api("openai")], [change("openai", "gpt-4"), change("openai", "gpt-3")]);

describe("importSnapshot", () => {
  let root: string;
  beforeEach(() => {
    root = emptyRepo();
    importSnapshot(root, first());
  });

  it("writes one file per model, the provider's file and the scout's memory", () => {
    expect(model(root, GPT)).toMatchObject({
      model: "gpt-4",
      shutdown_on: "2027-01-06",
      replacement: "Move to next-model.",
    });
    expect(model(root, "data/providers/openai.yaml")).toMatchObject({
      name: "OPENAI",
      host: "api.openai.com",
    });
    expect(existsSync(file(root, "data/.scout/openai.json"))).toBe(true);
    expect(loadCatalog(root).models).toHaveLength(2);
  });

  it("changes nothing when run again with the same snapshot", () => {
    const before = readFileSync(file(root, GPT), "utf8");
    const again = importSnapshot(root, first());
    expect(countsOf(again)).toMatchObject({ added: 0, updated: 0, removed: 0, conflicts: 0 });
    expect(readFileSync(file(root, GPT), "utf8")).toBe(before);
  });

  it("brings the scout's new date into a file nobody edited", () => {
    const result = importSnapshot(
      root,
      snapshot(
        [api("openai")],
        [change("openai", "gpt-4", { effectiveAt: "2027-02-01" }), change("openai", "gpt-3")],
      ),
    );
    expect(model(root, GPT).shutdown_on).toBe("2027-02-01");
    expect(countsOf(result)).toMatchObject({ updated: 1, conflicts: 0 });
  });

  it("never overwrites a person's edit, and still takes the scout's news on other fields", () => {
    edit(root, GPT, "shutdown_on: 2027-01-06", "shutdown_on: 2027-03-15");
    const next = snapshot(
      [api("openai")],
      [change("openai", "gpt-4", { quote: "New words." }), change("openai", "gpt-3")],
    );
    const result = importSnapshot(root, next);
    expect(model(root, GPT)).toMatchObject({ shutdown_on: "2027-03-15", quote: "New words." });
    expect(needsReview(countsOf(result))).toBe(false);
  });

  it("reports a conflict once when the scout moves a field a person edited, and keeps the person's value", () => {
    edit(root, GPT, "shutdown_on: 2027-01-06", "shutdown_on: 2027-03-15");
    const next = snapshot(
      [api("openai")],
      [change("openai", "gpt-4", { effectiveAt: "2027-02-01" }), change("openai", "gpt-3")],
    );
    const result = importSnapshot(root, next);
    expect(model(root, GPT).shutdown_on).toBe("2027-03-15");
    expect(countsOf(result).conflicts).toBe(1);
    expect(reportOf(result)).toContain(
      '`shutdown_on`: the file says `"2027-03-15"`, the scout now says `"2027-02-01"`',
    );
    expect(countsOf(importSnapshot(root, next)).conflicts).toBe(0);
    expect(model(root, GPT).shutdown_on).toBe("2027-03-15");
  });

  it("leaves deleted a file a person deleted", () => {
    rmSync(file(root, GPT));
    importSnapshot(
      root,
      snapshot(
        [api("openai")],
        [change("openai", "gpt-4", { effectiveAt: "2027-02-01" }), change("openai", "gpt-3")],
      ),
    );
    expect(existsSync(file(root, GPT))).toBe(false);
  });

  it("never touches a file a person added, and merges once the scout finds the model", () => {
    const mine = "data/models/openai/gpt-2.yaml";
    writeFileSync(
      file(root, mine),
      readFileSync(file(root, GPT), "utf8")
        .replaceAll("gpt-4", "gpt-2")
        .replace("2027-01-06", "2026-12-25"),
    );
    importSnapshot(root, first());
    expect(model(root, mine).shutdown_on).toBe("2026-12-25");
    const found = snapshot(
      [api("openai")],
      [...first().breakingChanges, change("openai", "gpt-2", { scope: "everyone" })],
    );
    const result = importSnapshot(root, found);
    expect(model(root, mine)).toMatchObject({ shutdown_on: "2026-12-25", scope: "everyone" });
    expect(countsOf(result).conflicts).toBe(1);
  });

  it("removes a model the scout withdrew when nobody edited it, keeps it when someone did", () => {
    edit(root, "data/models/openai/gpt-3.yaml", "Move to next-model.", "Move to gpt-4.");
    const result = importSnapshot(
      root,
      snapshot([api("openai"), api("groq")], [change("groq", "llama")]),
      { allowRemovals: true },
    );
    expect(existsSync(file(root, GPT))).toBe(false);
    expect(model(root, "data/models/openai/gpt-3.yaml").replacement).toBe("Move to gpt-4.");
    expect(countsOf(result)).toMatchObject({ removed: 1, adopted: 1, added: 1 });
    expect(existsSync(file(root, "data/.scout/openai.json"))).toBe(false);
    expect(reportOf(result)).toContain("kept because a person edited them");
  });

  it("refuses, before writing anything, an import that drops too many of a provider's models", () => {
    const many = ["a", "b", "c", "d", "e"].map((m) => change("openai", m));
    importSnapshot(root, snapshot([api("openai")], [...first().breakingChanges, ...many]));
    const broken = snapshot(
      [api("openai"), api("groq")],
      [change("openai", "gpt-4"), change("groq", "llama")],
    );
    expect(() => importSnapshot(root, broken)).toThrow(ImportRefused);
    expect(existsSync(file(root, "data/models/openai/a.yaml"))).toBe(true);
    expect(existsSync(file(root, "data/models/groq/llama.yaml"))).toBe(false);
  });

  it("keeps a model whose shutdown has passed when the scout stops listing it", () => {
    const past = snapshot(
      [api("openai")],
      [change("openai", "gpt-4", { effectiveAt: "2026-11-01" }), change("openai", "gpt-3")],
    );
    importSnapshot(root, past, { today: "2026-12-02" });
    const result = importSnapshot(root, snapshot([api("openai")], [change("openai", "gpt-3")]), {
      today: "2026-12-02",
    });
    expect(model(root, GPT).shutdown_on).toBe("2026-11-01");
    expect(countsOf(result)).toMatchObject({ removed: 0, providers: 0 });
    expect(needsReview(countsOf(result))).toBe(false);
  });

  it("lets undated notices go, however many, without refusing the import", () => {
    const undated = ["a", "b", "c", "d", "e"].map((m) =>
      change("openai", m, { effectiveAt: null }),
    );
    importSnapshot(root, snapshot([api("openai")], [...first().breakingChanges, ...undated]));
    const result = importSnapshot(root, first());
    expect(existsSync(file(root, "data/models/openai/a.yaml"))).toBe(false);
    expect(countsOf(result).removed).toBe(5);
  });

  it("refuses a snapshot without a single model", () => {
    expect(() =>
      importSnapshot(root, snapshot([api("openai")], [change("openai", "x", { model: null })])),
    ).toThrow(/no model retirement/);
  });

  it("leaves a provider's aliases and errors, a person's, through every import", () => {
    writeFileSync(
      file(root, "data/providers/openai.yaml"),
      `${readFileSync(file(root, "data/providers/openai.yaml"), "utf8")}aliases:\n  - oai\n`,
    );
    importSnapshot(root, snapshot([api("openai", { name: "OpenAI" })], first().breakingChanges));
    expect(model(root, "data/providers/openai.yaml")).toMatchObject({
      name: "OpenAI",
      aliases: ["oai"],
    });
  });

  it("writes the scout's logo, and leaves one a person replaced", () => {
    const withLogo = snapshot(
      [api("openai", { logo: { contentType: "image/png", base64: PNG } })],
      first().breakingChanges,
    );
    importSnapshot(root, withLogo);
    expect(readFileSync(file(root, "data/logos/openai.png")).toString("base64")).toBe(PNG);
    writeFileSync(file(root, "data/logos/openai.png"), "mine");
    importSnapshot(root, withLogo);
    expect(readFileSync(file(root, "data/logos/openai.png"), "utf8")).toBe("mine");
  });

  it("leaves alone an entry the schema refuses, and reports it", () => {
    const bad = change("openai", "gpt-4", { effectiveAt: "2027-02-31" });
    const result = importSnapshot(
      root,
      snapshot([api("openai")], [bad, change("openai", "gpt-3")]),
    );
    expect(model(root, GPT).shutdown_on).toBe("2027-01-06");
    expect(result.rejected).toEqual([
      expect.objectContaining({ provider: "openai", slug: "gpt-4" }),
    ]);
    expect(needsReview(countsOf(result))).toBe(true);
  });

  it("writes nothing on a dry run", () => {
    const fresh = emptyRepo();
    expect(countsOf(importSnapshot(fresh, first(), { dryRun: true })).added).toBe(2);
    expect(existsSync(file(fresh, "models"))).toBe(false);
  });
});

describe("excluded providers", () => {
  it("are never imported, and their files go once they are excluded", () => {
    const both = snapshot(
      [api("openai"), api("box-api")],
      [change("openai", "gpt-4"), change("box-api", "template")],
    );
    const root = emptyRepo(["box-api"]);
    importSnapshot(root, both);
    expect(existsSync(file(root, "data/models/box-api"))).toBe(false);
    const open = emptyRepo();
    importSnapshot(open, both);
    expect(existsSync(file(open, "data/models/box-api/template.yaml"))).toBe(true);
    writeFileSync(
      file(open, "data/catalog.config.yaml"),
      readFileSync(file(root, "data/catalog.config.yaml")),
    );
    importSnapshot(open, both);
    expect(existsSync(file(open, "data/models/box-api"))).toBe(false);
    expect(existsSync(file(open, "data/providers/box-api.yaml"))).toBe(false);
    expect(loadCatalog(open).providers.size).toBe(1);
  });
});

describe("parseArgs", () => {
  it("reads the snapshot from the flag, then the environment, then Okapi's export", async () => {
    const { DEFAULT_SNAPSHOT_URL, parseArgs } = await import("../src/scout/import.js");
    expect(parseArgs(["--snapshot", "a.json"], {}).snapshot).toBe("a.json");
    expect(parseArgs([], { OKAPI_SNAPSHOT_FILE: "b.json" }).snapshot).toBe("b.json");
    expect(parseArgs([], { OKAPI_SNAPSHOT_URL: "https://x/y" }).snapshot).toBe("https://x/y");
    expect(parseArgs([], { OKAPI_SNAPSHOT_URL: "", OKAPI_SNAPSHOT_FILE: "" }).snapshot).toBe(
      DEFAULT_SNAPSHOT_URL,
    );
    expect(parseArgs(["--allow-removals", "--dry-run"], {})).toMatchObject({
      allowRemovals: true,
      dryRun: true,
    });
  });
});
