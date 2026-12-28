// The board as Markdown, for the README: one table of the models that stop in
// the coming days, one line per model, every provider together. Every line
// links to the model's page, where the whole story is.
import type { Board, BoardRow, ProviderLine } from "./board.js";
import {
  OUTCOME,
  cell,
  insteadCell,
  mainIds,
  modelCell,
  plural,
  providerCell,
  providerLink,
  count,
  shortDate,
  whenCell,
} from "./cells.js";
import { dataSections } from "./data.js";

/** Lines the table shows before it folds the rest away. */
export const SHOWN_LINES = 30;

const HEAD = [
  "| Shutdown | Provider | Model | Event | Use instead |",
  "| :-- | :-- | :-- | :-- | :-- |",
];

/** A row's lines: one per model, regional copies counted under their own id. */
function linesOf(row: BoardRow, today: string): string[] {
  const rest = `${OUTCOME[row.outcome]} | ${cell(insteadCell(row.instead))} |`;
  return mainIds(row).main.map(
    (m) => `| ${whenCell(row, today)} | ${providerCell(row)} | ${modelCell(row, m)} | ${rest}`,
  );
}

const table = (lines: string[]) => [...HEAD, ...lines].join("\n");

function soonSection(board: Board): string {
  // By day; on one day the featured providers lead, so the labs are read first.
  const rows = [
    ...board.soon.map((row) => ({ row, rank: 0 })),
    ...board.soonElsewhere.map((row) => ({ row, rank: 1 })),
  ].sort((a, b) => a.row.day.localeCompare(b.row.day) || a.rank - b.rank);
  const lines = rows.flatMap(({ row }) => linesOf(row, board.today));
  const parts = [`## Shutdowns in the next ${board.imminentDays} days`];
  if (!lines.length) return [...parts, "_No model stops. Enjoy it._"].join("\n\n");
  parts.push(table(lines.slice(0, SHOWN_LINES)));
  const more = lines.slice(SHOWN_LINES);
  if (more.length) {
    const summary = `<b>${plural(more.length, "more model shutdown")}</b>`;
    parts.push(`<details>\n<summary>${summary}</summary>\n\n${table(more)}\n\n</details>`);
  }
  return parts.join("\n\n");
}

function providersSection(board: Board): string {
  if (!board.providers.length) return "";
  const row = (p: ProviderLine) => {
    const next = p.next ? shortDate(p.next, board.today) : "—";
    return `| ${providerLink(p.name, p.url, p.logo)} | ${p.soon || "—"} | ${count(p.scheduled)} | ${next} | ${cell(p.policy ?? "—")} |`;
  };
  const head = [
    `| Provider | Next ${board.imminentDays} days | All upcoming | Next shutdown | How much notice they give |`,
    "| :-- | --: | --: | :-- | :-- |",
  ];
  return ["## Shutdowns by provider", [...head, ...board.providers.map(row)].join("\n")].join(
    "\n\n",
  );
}

/** The board's Markdown, without the markers around it. */
export function renderBoard(board: Board): string {
  return [soonSection(board), providersSection(board), dataSections(board)]
    .filter(Boolean)
    .join("\n\n");
}
