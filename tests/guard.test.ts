import { describe, expect, it } from "vitest";
import { staleStamp } from "../src/data/guard.js";
import { bodyLinks, parseIntro } from "../src/data/intros.js";
import { ModelEntry, indexable, shortfallOf } from "../src/schema/model.js";

const before = "model: gpt-4\nshutdown_on: 2027-01-06\nupdated_at: 2026-10-10T10:00:00.000Z\n";

describe("staleStamp", () => {
  it("asks for a new updated_at when a fact changes", () => {
    expect(
      staleStamp(
        "data/models/openai/gpt-4.yaml",
        before,
        before.replace("2027-01-06", "2027-02-01"),
      ),
    ).toContain("set updated_at to now");
  });

  it("is satisfied once updated_at moved forward, or when only the layout changed", () => {
    const after = before.replace("2027-01-06", "2027-02-01").replace("2026-10-10", "2026-11-27");
    expect(staleStamp("f", before, after)).toBeNull();
    expect(
      staleStamp(
        "f",
        before,
        "shutdown_on: 2027-01-06\nmodel: gpt-4\nupdated_at: 2026-10-10T10:00:00.000Z\n",
      ),
    ).toBeNull();
  });

  it("does not judge a file written before the schema had updated_at", () => {
    expect(staleStamp("f", "model: gpt-4\nstatus: retired\n", before)).toBeNull();
  });
});

describe("parseIntro", () => {
  const intro =
    "---\nchecked: 2026-11-05\nsummary: Six months' notice.\nsources:\n  - title: Deprecations\n    url: https://openai.com/d\n---\n\nRead the [page](https://openai.com/d).\n";

  it("reads the front matter and the text", () => {
    expect(parseIntro(intro)).toEqual({
      checked: "2026-11-05",
      summary: "Six months' notice.",
      sources: [{ title: "Deprecations", url: "https://openai.com/d" }],
      body: "Read the [page](https://openai.com/d).",
    });
    expect(bodyLinks("[a](https://a.com) and [b](http://b.com/x)")).toEqual([
      "https://a.com",
      "http://b.com/x",
    ]);
  });

  it("refuses a link that is not a source, a missing day, no source, no text", () => {
    expect(() =>
      parseIntro(intro.replace("(https://openai.com/d)", "(https://other.com)")),
    ).toThrow(/not in sources/);
    expect(() => parseIntro(intro.replace("checked: 2026-11-05", "checked: soon"))).toThrow(
      /not a day/,
    );
    expect(() => parseIntro("---\nchecked: 2026-11-05\n---\ntext")).toThrow(/every source/);
    expect(() => parseIntro("no front matter")).toThrow(/no front matter/);
    expect(() => parseIntro("---\nchecked: 2026-11-05\n---\n")).toThrow(/no text/);
  });
});

describe("ModelEntry", () => {
  const entry = {
    model: "gpt-4",
    title: "gpt-4 stops working",
    outcome: "fails",
    source: { url: "https://openai.com/d", kind: "model_deprecations" },
    published_at: "2026-10-01T10:00:00.000Z",
    updated_at: "2026-10-10T10:00:00.000Z",
  };

  it("says what a page lacks when the file does not", () => {
    const parsed = ModelEntry.parse(entry);
    expect(shortfallOf(parsed)).toEqual(["no_date", "no_migration"]);
    expect(indexable(parsed)).toBe(false);
    expect(
      shortfallOf(
        ModelEntry.parse({
          ...entry,
          source: { ...entry.source, kind: "models_dev" },
          shutdown_on: "2027-01-06",
          replacement: "Move.",
        }),
      ),
    ).toEqual(["aggregator_source"]);
    const full = ModelEntry.parse({
      ...entry,
      shutdown_on: "2027-01-06",
      replacement: "Move.",
      summary: "It goes.",
    });
    expect(indexable(full)).toBe(true);
    expect(shortfallOf(ModelEntry.parse({ ...entry, shortfall: ["no_migration"] }))).toEqual([
      "no_migration",
    ]);
  });

  it("refuses a shutdown before its announcement, a guide without a summary, an unknown field", () => {
    expect(
      ModelEntry.safeParse({ ...entry, announced_on: "2027-02-01", shutdown_on: "2027-01-06" })
        .success,
    ).toBe(false);
    expect(ModelEntry.safeParse({ ...entry, migration_guide: "Do this." }).success).toBe(false);
    expect(ModelEntry.safeParse({ ...entry, status: "retired" }).success).toBe(false);
    expect(ModelEntry.safeParse({ ...entry, updated_at: "yesterday" }).success).toBe(false);
  });
});

describe("isModelSlug", () => {
  it("accepts dotted and nested ids, refuses what a site would read as a file", async () => {
    const { isModelSlug } = await import("../src/schema/model.js");
    for (const slug of ["gpt-4.1", "qwen/qwen3-4b", "claude-3-haiku@20240307", "nova-v1:0"]) {
      expect(isModelSlug(slug), slug).toBe(true);
    }
    for (const slug of ["notes.md", "catalog.json", "og.png", "GPT-4", "a//b", "/a"]) {
      expect(isModelSlug(slug), slug).toBe(false);
    }
  });
});
