// The README's "use the data" and calendar sections, right under the first
// table. The JSON example is the next model to go, so it is never stale.
import type { Board, BoardRow } from "./board.js";
import { mainIds } from "./cells.js";

export const CALENDAR_URL =
  "https://raw.githubusercontent.com/mnfst/model-deprecations/dist/shutdowns.ics";

/** The example skips a row whose replacement sentence would not fit on a screen. */
const SHORT_REPLACEMENT = 90;

function exampleOf(row: BoardRow): string {
  const model = mainIds(row).main[0] ?? row.models[0];
  const entry = {
    provider: row.provider,
    model: model?.id ?? "",
    outcome: row.outcome,
    shutdown_on: row.day,
    replacement: model?.replacement ?? null,
    url: model?.url ?? row.providerUrl,
  };
  return ["```json", JSON.stringify(entry, null, 2), "```"].join("\n");
}

export function dataSections(board: Board): string {
  const rows = [...board.soon, ...board.soonElsewhere, ...board.later];
  const readable = (r: BoardRow) => (r.models[0]?.replacement?.length ?? 999) <= SHORT_REPLACEMENT;
  const next = rows.find(readable) ?? rows[0];
  const curl = ["```bash", `curl ${board.site}/models/catalog.json`, "```"].join("\n");
  return [
    "## 🔌 Use the data",
    curl,
    ...(next ? [exampleOf(next)] : []),
    "## 📅 Add the shutdowns to your calendar",
    ["```text", CALENDAR_URL, "```"].join("\n"),
  ].join("\n\n");
}
