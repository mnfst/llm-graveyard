// The README's "use the data" section, right under the table. The examples call the next model to go and its provider, and the JSON
// shown is what that model's file answers, so none of it goes stale.
import type { Board, BoardRow } from "./board.js";
import { mainIds } from "./cells.js";

export const CALENDAR_URL =
  "https://raw.githubusercontent.com/mnfst/llm-shutdowns/dist/shutdowns.ics";

/** The example skips a row whose replacement sentence would not fit on a screen. */
const SHORT_REPLACEMENT = 90;

/** `https://manifest.build/models/openai/` gives `https://manifest.build/models/openai.json`. */
const jsonUrl = (page: string) => `${page.replace(/\/$/, "")}.json`;

function examplesOf(row: BoardRow, board: Board): string[] {
  const model = mainIds(row).main[0] ?? row.models[0];
  const url = model?.url ?? row.providerUrl;
  const entry = {
    version: 1,
    generated_at: board.generatedAt,
    provider: row.provider,
    model: model?.id ?? "",
    outcome: row.outcome,
    announced_on: model?.announced ?? null,
    shutdown_on: row.day,
    replacement: model?.replacement ?? null,
    url,
  };
  const calls: Array<[string, string]> = [
    [jsonUrl(row.providerUrl), "one provider"],
    [jsonUrl(url), "one model"],
    [`${board.site}/models/catalog.json`, "every model"],
  ];
  const width = Math.max(...calls.map(([u]) => u.length));
  const lines = calls.map(([u, what]) => `curl ${u.padEnd(width)}  # ${what}`);
  return [
    ["```bash", ...lines, "```"].join("\n"),
    ["```json", JSON.stringify(entry, null, 2), "```"].join("\n"),
  ];
}

export function dataSections(board: Board): string {
  const rows = [...board.soon, ...board.soonElsewhere];
  const readable = (r: BoardRow) => (r.models[0]?.replacement?.length ?? 999) <= SHORT_REPLACEMENT;
  const next = rows.find(readable) ?? rows[0];
  return [
    "## Use the data",
    "Free, no key. Each model's file gives its shutdown date and the model to use instead.",
    ...(next ? examplesOf(next, board) : []),
    "Every shutdown as a calendar event: subscribe to this address in your calendar app.",
    ["```text", CALENDAR_URL, "```"].join("\n"),
  ].join("\n\n");
}
