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

/**
 * GitHub draws a table only as wide as its text. An invisible image, wider than
 * the page, in two headers stretches the table to the README's full width, and
 * the room goes to the two columns that hold the longest text.
 */
const spacer = (width: number) =>
  `<br><img src="media/spacer.png" width="${width}" height="1" alt="">`;
const [THIN, WIDE] = [spacer(1), spacer(1000)];

/**
 * "Provider", followed by spaces that do not break: they hold the column wide
 * enough for the longest name and its logo, so a logo never sits above its name
 * when GitHub squeezes the table. Widths are those of GitHub's fonts, rounded up.
 */
function providerHead(names: string[]): string {
  const longest = Math.max(0, ...names.map((n) => n.length));
  const needed = longest * 6.6 + 30;
  const pad = Math.max(0, Math.ceil((needed - 70) / 4.2));
  return `Provider${"&nbsp;".repeat(pad)}`;
}

const head = (names: string[]) => [
  `| Shutdown${THIN} | Model${WIDE} | ${providerHead(names)}${THIN} | Event${THIN} | Use instead${WIDE} |`,
  "| :-- | :-- | :-- | :-- | :-- |",
];

/** GitHub drops styles from a README: `<sub>` is its one way to write smaller. */
const small = (text: string) => `<sub>${text}</sub>`;
const line = (cells: string[]) => `| ${cells.map(small).join(" | ")} |`;

/** A row's lines: one per model, regional copies counted under their own id. */
function linesOf(row: BoardRow, today: string): string[] {
  return mainIds(row).main.map((m) =>
    line([
      whenCell(row, today),
      modelCell(row, m),
      providerCell(row),
      OUTCOME[row.outcome],
      cell(insteadCell(row.instead)),
    ]),
  );
}

const table = (lines: string[], names: string[]) => [...head(names), ...lines].join("\n");

function soonSection(board: Board): string {
  // By day; on one day the featured providers lead, so the labs are read first.
  const rows = [
    ...board.soon.map((row) => ({ row, rank: 0 })),
    ...board.soonElsewhere.map((row) => ({ row, rank: 1 })),
  ].sort((a, b) => a.row.day.localeCompare(b.row.day) || a.rank - b.rank);
  const lines = rows.flatMap(({ row }) => linesOf(row, board.today));
  const parts = [`## Shutdowns in the next ${board.imminentDays} days`];
  if (!lines.length) return [...parts, "_No model stops. Enjoy it._"].join("\n\n");
  const names = rows.map(({ row }) => row.providerName);
  parts.push(table(lines.slice(0, SHOWN_LINES), names));
  const more = lines.slice(SHOWN_LINES);
  if (more.length) {
    const summary = `<b>${plural(more.length, "more model shutdown")}</b>`;
    parts.push(`<details>\n<summary>${summary}</summary>\n\n${table(more, names)}\n\n</details>`);
  }
  return parts.join("\n\n");
}

function providersSection(board: Board): string {
  if (!board.providers.length) return "";
  const row = (p: ProviderLine) =>
    line([
      providerLink(p.name, p.url, p.logo),
      String(p.soon || "—"),
      count(p.scheduled),
      p.next ? shortDate(p.next, board.today) : "—",
      cell(p.policy ?? "—"),
    ]);
  const head = [
    `| ${providerHead(board.providers.map((p) => p.name))} | Next ${board.imminentDays} days | All upcoming | Next shutdown | How much notice they give |`,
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
