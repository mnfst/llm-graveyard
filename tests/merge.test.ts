import { describe, expect, it } from "vitest";
import { mergeFields } from "../src/scout/merge.js";

const base = {
  model: "m",
  shutdown_on: "2027-01-06",
  replacement: "Move to n.",
  updated_at: "2026-10-10T10:00:00.000Z",
};

describe("mergeFields", () => {
  it("takes the scout's value for a field nobody touched", () => {
    const merged = mergeFields(base, { ...base }, { ...base, shutdown_on: "2027-02-01" });
    expect(merged.value.shutdown_on).toBe("2027-02-01");
    expect(merged.changed).toEqual(["shutdown_on"]);
    expect(merged.conflicts).toEqual([]);
  });

  it("keeps a person's value against the scout's unchanged one, without a conflict", () => {
    const merged = mergeFields(base, { ...base, shutdown_on: "2027-03-01" }, { ...base });
    expect(merged.value.shutdown_on).toBe("2027-03-01");
    expect(merged.kept).toEqual(["shutdown_on"]);
    expect(merged.conflicts).toEqual([]);
  });

  it("keeps a person's value and reports a conflict when the scout moved elsewhere", () => {
    const merged = mergeFields(
      base,
      { ...base, shutdown_on: "2027-03-01" },
      { ...base, shutdown_on: "2027-02-01" },
    );
    expect(merged.value.shutdown_on).toBe("2027-03-01");
    expect(merged.conflicts).toEqual([
      { field: "shutdown_on", base: "2027-01-06", ours: "2027-03-01", theirs: "2027-02-01" },
    ]);
  });

  it("is quiet when a person and the scout came to the same value", () => {
    const merged = mergeFields(
      base,
      { ...base, shutdown_on: "2027-02-01" },
      { ...base, shutdown_on: "2027-02-01" },
    );
    expect(merged.conflicts).toEqual([]);
    expect(merged.kept).toEqual([]);
  });

  it("drops a field the scout dropped and nobody touched, keeps one a person added", () => {
    const { replacement: _gone, ...theirs } = base;
    const merged = mergeFields<Record<string, unknown>>(
      base,
      { ...base, scope: "free tier" },
      theirs,
    );
    expect(merged.value).not.toHaveProperty("replacement");
    expect(merged.value.scope).toBe("free tier");
  });

  it("keeps every field of a file written before the scout knew the model", () => {
    const ours = { model: "m", shutdown_on: "2027-05-05", updated_at: "2026-11-01T00:00:00.000Z" };
    const merged = mergeFields<Record<string, unknown>>(undefined, ours, base);
    expect(merged.value.shutdown_on).toBe("2027-05-05");
    expect(merged.value.replacement).toBe("Move to n.");
    expect(merged.conflicts.map((c) => c.field)).toEqual(["shutdown_on"]);
  });

  it("takes the later updated_at of the two sides, never as a conflict", () => {
    const ours = { ...base, updated_at: "2026-11-20T00:00:00.000Z" };
    const theirs = { ...base, updated_at: "2026-11-15T00:00:00.000Z" };
    expect(mergeFields(base, ours, theirs).value.updated_at).toBe("2026-11-20T00:00:00.000Z");
    expect(
      mergeFields(base, theirs, { ...base, updated_at: "2026-11-25T00:00:00.000Z" }).value
        .updated_at,
    ).toBe("2026-11-25T00:00:00.000Z");
    expect(mergeFields(base, ours, theirs).conflicts).toEqual([]);
  });

  it("compares nested values by what they say, not by key order", () => {
    const b = { source: { url: "https://a", kind: "x" } };
    const merged = mergeFields(
      b,
      { source: { kind: "x", url: "https://a" } },
      { source: { url: "https://b", kind: "x" } },
    );
    expect(merged.value.source.url).toBe("https://b");
  });
});
