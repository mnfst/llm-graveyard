// The README's countdown and the calendar: what they pick, how they group it,
// how it reads.
import { describe, expect, it } from "vitest";
import { calendarOf } from "../src/build/calendar.js";
import type { Catalog, LoadedModel } from "../src/data/load.js";
import { boardOf, daysBetween } from "../src/readme/board.js";
import { END, START, spliceBoard } from "../src/readme/generate.js";
import { SHOWN_LINES, renderBoard } from "../src/readme/render.js";
import { shortReplacement } from "../src/readme/replacement.js";
import type { ModelEntry, ProviderEntry } from "../src/schema/model.js";

const TODAY = "2026-12-02";

function model(provider: string, id: string, over: Partial<ModelEntry> = {}): LoadedModel {
  const slug = id.toLowerCase().replace(/:/g, "-");
  return {
    provider,
    slug,
    file: `data/models/${provider}/${slug}.yaml`,
    entry: {
      model: id,
      title: `${id} stops working`,
      outcome: "fails",
      shutdown_on: "2026-12-11",
      replacement: "Move to next-1, recommended by Them.",
      source: { url: "https://example.com/deprecations", kind: "model_deprecations" },
      published_at: "2026-10-01T00:00:00Z",
      updated_at: "2026-10-01T00:00:00Z",
      ...over,
    },
  };
}

function provider(slug: string, name: string, policy: string | null = null) {
  const entry: ProviderEntry = {
    name,
    host: `api.${slug}.com`,
    site: `https://${slug}.com`,
    sources: [],
    aliases: [],
    errors: [],
  };
  const intro = policy ? { checked: TODAY, summary: policy, sources: [], body: "" } : null;
  return [slug, { slug, file: `data/providers/${slug}.yaml`, entry, intro, logo: null }] as const;
}

function catalogOf(models: LoadedModel[]): Catalog {
  return {
    config: {
      site_url: "https://manifest.build",
      imminent_days: 30,
      exclude_providers: [],
      featured_providers: ["openai"],
    },
    providers: new Map([
      provider("openai", "OpenAI", "OpenAI gives at least 6 months' notice."),
      provider("router", "Router"),
    ]),
    models,
  };
}

const catalog = catalogOf([
  model("openai", "gpt-5"),
  model("openai", "gpt-5-2025-08-07"),
  model("openai", "gpt-4o", { shutdown_on: "2027-01-14", replacement: undefined }),
  model("openai", "dall-e-2", { shutdown_on: "2026-11-20", outcome: "redirected" }),
  model("openai", "ancient", { shutdown_on: "2024-01-01" }),
  model("openai", "someday", { shutdown_on: undefined }),
  model("router", "openai/gpt-5", {
    replacement: "Router stops serving it: move to another model it lists.",
  }),
]);

describe("shortReplacement", () => {
  it("keeps the models a provider recommends", () => {
    expect(shortReplacement("Move to gpt-6.1-sol, recommended by OpenAI.")).toBe("gpt-6.1-sol");
    expect(shortReplacement("Move to a-1 or b-2, recommended by Google.")).toBe("a-1 or b-2");
    expect(shortReplacement("Recommended by Mistral: Mistral Large 4")).toBe("Mistral Large 4");
  });

  it("keeps the first id of a long sentence, and nothing when none is named", () => {
    const long = `Move to omni-1.2 (Effective December 3, ${"the endpoint is routed ".repeat(5)}).`;
    expect(shortReplacement(long)).toBe("omni-1.2");
    expect(shortReplacement("Router stops serving it: move to another model it lists.")).toBe(
      "another model it lists",
    );
    expect(shortReplacement("No replacement that holds is named.")).toBeNull();
    expect(shortReplacement(undefined)).toBeNull();
  });
});

describe("boardOf", () => {
  const board = boardOf(catalog, TODAY);

  it("counts days in UTC", () => {
    expect(daysBetween(TODAY, "2026-12-11")).toBe(9);
    expect(daysBetween(TODAY, "2026-11-20")).toBe(-12);
  });

  it("groups the ids that go on one day for one replacement", () => {
    expect(board.soon).toHaveLength(1);
    expect(board.soon[0]).toMatchObject({ day: "2026-12-11", days: 9, instead: "next-1" });
    expect(board.soon[0]?.models.map((m) => m.id)).toEqual(["gpt-5", "gpt-5-2025-08-07"]);
    expect(board.soon[0]?.models[0]?.url).toBe("https://manifest.build/models/openai/gpt-5/");
  });

  it("folds providers that are not featured apart, and sorts the rest into windows", () => {
    expect(board.soonElsewhere.map((r) => r.provider)).toEqual(["router"]);
    expect(board.later.map((r) => r.models[0]?.id)).toEqual(["gpt-4o"]);
    expect(board.retired.map((r) => r.models[0]?.id)).toEqual(["dall-e-2"]);
  });

  it("counts every model once", () => {
    expect(board.totals).toEqual({
      tracked: 7,
      scheduled: 4,
      soon: 3,
      retired: 2,
      providers: 2,
    });
  });

  it("lists providers by what goes soonest, with their policy", () => {
    expect(board.providers.map((p) => [p.name, p.soon, p.scheduled, p.next])).toEqual([
      ["OpenAI", 2, 3, "2026-12-11"],
      ["Router", 1, 1, "2026-12-11"],
    ]);
    expect(board.providers[0]?.policy).toContain("6 months");
  });
});

describe("renderBoard", () => {
  const md = renderBoard(boardOf(catalog, TODAY));

  it("says what stops next, and when", () => {
    expect(md).toContain(
      "| <sub>**Dec&nbsp;11**</sub> | <sub>[`gpt-5`](https://manifest.build/models/openai/gpt-5/)</sub> | <sub>[OpenAI](https://manifest.build/models/openai/)</sub>",
    );
    expect(md).toContain("| <sub>❌&nbsp;fails</sub> | <sub>`next-1`</sub> |");
  });

  it("writes one line per model, every provider in one table", () => {
    expect(md).toContain("## Shutdowns in the next 30 days");
    expect(md).toMatch(
      /\| Shutdown<br><img [^>]+> \| Model<br><img [^>]+> \| Provider(&nbsp;)*<br><img [^>]+> \|/,
    );
    const lines = md.split("\n").filter((l) => l.startsWith("| <sub>**Dec&nbsp;11**"));
    expect(lines).toHaveLength(3);
    expect(lines.filter((l) => l.includes("[OpenAI]"))).toHaveLength(2);
    expect(lines.filter((l) => l.includes("[Router]"))).toHaveLength(1);
    expect(md).not.toContain("more</a>");
  });

  it("leaves out what stops later and what already stopped", () => {
    expect(md).not.toContain("`gpt-4o`");
    expect(md).not.toContain("dall-e-2");
  });

  it("counts the shutdowns of each provider, with its notice", () => {
    expect(md).toContain("## Shutdowns by provider");
    expect(md).toMatch(/\| Provider(&nbsp;)* \| Next 30 days \| All upcoming \| Next shutdown \|/);
    expect(md).toContain(
      "| <sub>[OpenAI](https://manifest.build/models/openai/)</sub> | <sub>2</sub> | <sub>3</sub> | <sub>Dec 11</sub> |",
    );
    expect(md).toContain("6 months");
  });

  it("folds the lines after the first ones", () => {
    const many = Array.from({ length: SHOWN_LINES + 5 }, (_, i) =>
      model("openai", `m-${i}`, { replacement: `Move to n-${i}, recommended by Them.` }),
    );
    const text = renderBoard(boardOf(catalogOf(many), TODAY));
    const [shown = "", folded = ""] = text.split("<details>");
    expect(shown.split("\n").filter((l) => l.startsWith("| <sub>**Dec&nbsp;11**"))).toHaveLength(
      SHOWN_LINES,
    );
    expect(folded).toContain("<b>5 more model shutdowns</b>");
    expect(folded.split("\n").filter((l) => l.startsWith("| <sub>**Dec&nbsp;11**"))).toHaveLength(
      5,
    );
  });

  it("counts regional copies of an id under it", () => {
    const ids = [
      "anthropic.claude-x-v1:0",
      "us.anthropic.claude-x-v1:0",
      "eu.anthropic.claude-x-v1:0",
    ];
    const text = renderBoard(boardOf(catalogOf(ids.map((id) => model("openai", id))), TODAY));
    expect(text).toContain("`anthropic.claude-x-v1:0`");
    expect(text).not.toContain("`us.anthropic");
    expect(text).toContain("+2 regional");
  });
});

describe("the data section", () => {
  const md = renderBoard(boardOf(catalog, TODAY));

  it("follows the table, with the next model to stop as the example", () => {
    expect(md.indexOf("## Shutdowns in the next 30 days")).toBeLessThan(
      md.indexOf("## Use the data"),
    );
    expect(md).toMatch(/curl https:\/\/manifest\.build\/models\/openai\.json +# one provider/);
    expect(md).toMatch(/curl https:\/\/manifest\.build\/models\/openai\/gpt-5\.json +# one model/);
    expect(md).toMatch(/curl https:\/\/manifest\.build\/models\/catalog\.json +# every model/);
    expect(md).toContain('"version": 1');
    expect(md).toContain('"model": "gpt-5"');
    expect(md).toContain('"shutdown_on": "2026-12-11"');
    expect(md).toContain("/dist/shutdowns.ics");
  });
});

describe("spliceBoard", () => {
  it("replaces what is between the markers, and only that", () => {
    const readme = `# Title\n\n${START}\nold\n${END}\n\nRest\n`;
    const once = spliceBoard(readme, "new board");
    expect(once).toContain("new board");
    expect(once).not.toContain("old");
    expect(once.endsWith(`${END}\n\nRest\n`)).toBe(true);
    expect(spliceBoard(once, "new board")).toBe(once);
  });

  it("refuses a README without its markers", () => {
    expect(() => spliceBoard("# Title\n", "board")).toThrow(/markers/);
  });
});

describe("calendarOf", () => {
  const ics = calendarOf(catalog, "2026-12-02T05:17:00.000Z");

  it("is one all-day event per row, from 90 days back", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(4);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261211\r\nDTEND;VALUE=DATE:20261212");
    expect(ics).not.toContain("ancient");
  });

  it("escapes and folds its text as RFC 5545 asks", () => {
    expect(ics).toContain("SUMMARY:OpenAI: gpt-5\\, gpt-5-2025-08-07 shut down");
    for (const line of ics.split("\r\n")) expect(line.length).toBeLessThanOrEqual(75);
  });
});
