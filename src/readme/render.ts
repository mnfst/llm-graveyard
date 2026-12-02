// The board as Markdown, for the README: a countdown a person reads in ten
// seconds. Every row links to the model's page, where the whole story is.
import { type Board, type BoardRow, type ProviderLine, RETIRED_DAYS } from "./board.js";
import {
  OUTCOME,
  at,
  badge,
  cell,
  count,
  insteadCell,
  modelsCell,
  plural,
  shortDate,
  whenCell,
} from "./cells.js";
import { dataSections } from "./data.js";

const MONTH = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

const modelsIn = (rows: BoardRow[]) => rows.reduce((n, r) => n + r.models.length, 0);

function table(rows: BoardRow[], today: string, whenTitle = "When", afterTitle = "After that") {
  const line = (r: BoardRow) =>
    `| ${whenCell(r, today)} | [${cell(r.providerName)}](${r.providerUrl}) | ${modelsCell(r)} | ${OUTCOME[r.outcome]} | ${cell(insteadCell(r.instead))} |`;
  return [
    `| ${whenTitle} | Provider | Model | ${afterTitle} | Use instead |`,
    "| :-- | :-- | :-- | :-- | :-- |",
    ...rows.map(line),
  ].join("\n");
}

function badges(board: Board): string {
  const t = board.totals;
  return [
    '<p align="center">',
    badge(`next ${board.imminentDays} days`, `${count(t.soon)} shutdowns`, "d73a49"),
    badge("scheduled", `${count(t.scheduled)} models`, "fb8c00"),
    badge("already retired", count(t.retired), "6a737d"),
    badge("providers", count(t.providers), "0366d6"),
    badge("updated", board.today, "2ea44f"),
    "</p>",
  ].join("\n");
}

function soonSection(board: Board): string {
  const parts = [
    `## ⏳ Shutting down in the next ${board.imminentDays} days`,
    board.soon.length
      ? table(board.soon, board.today)
      : "_Nothing from the main providers. Enjoy it._",
  ];
  if (board.soonElsewhere.length) {
    const n = modelsIn(board.soonElsewhere);
    const summary = `<b>On gateways and inference platforms: ${plural(n, "more model")}</b>`;
    parts.push(
      `<details>\n<summary>${summary}</summary>\n\n${table(board.soonElsewhere, board.today)}\n\n</details>`,
    );
  }
  return parts.filter(Boolean).join("\n\n");
}

function laterSection(board: Board): string {
  if (!board.later.length) return "";
  const months = new Map<string, BoardRow[]>();
  for (const row of board.later) {
    const month = row.day.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), row]);
  }
  const folds = [...months].map(([month, rows], i) => {
    const title = `<b>${MONTH.format(at(`${month}-01`))}: ${plural(modelsIn(rows), "model")}</b>`;
    const open = i === 0 ? " open" : "";
    return `<details${open}>\n<summary>${title}</summary>\n\n${table(rows, board.today)}\n\n</details>`;
  });
  return ["## 🗓️ Shutting down later, month by month", ...folds].join("\n\n");
}

function retiredSection(board: Board): string {
  if (!board.retired.length) return "";
  return [
    `## 🪦 Retired in the last ${RETIRED_DAYS} days`,
    table(board.retired, board.today, "Retired", "Now"),
  ].join("\n\n");
}

function providersSection(board: Board): string {
  const row = (p: ProviderLine) => {
    const next = p.next ? shortDate(p.next, board.today) : "—";
    return `| [${cell(p.name)}](${p.url}) | ${p.soon || "—"} | ${count(p.scheduled)} | ${next} | ${cell(p.policy ?? "—")} |`;
  };
  const head = [
    `| Provider | Next ${board.imminentDays} days | Scheduled | Next shutdown | How much notice they give |`,
    "| :-- | --: | --: | :-- | :-- |",
  ];
  return ["## 🏢 Shutdowns by provider", [...head, ...board.providers.map(row)].join("\n")].join(
    "\n\n",
  );
}

/** The board's Markdown, without the markers around it. */
export function renderBoard(board: Board): string {
  return [
    badges(board),
    soonSection(board),
    dataSections(board),
    laterSection(board),
    retiredSection(board),
    providersSection(board),
  ]
    .filter(Boolean)
    .join("\n\n");
}
