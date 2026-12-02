// The board as Markdown, for the README: a countdown a person reads in ten
// seconds. Every row links to the model's page, where the whole story is.
import { type Board, type BoardRow, type ProviderLine, RETIRED_DAYS } from "./board.js";
import {
  OUTCOME,
  at,
  badge,
  cell,
  code,
  count,
  insteadCell,
  mainIds,
  modelsCell,
  plural,
  relative,
  shortDate,
  whenCell,
} from "./cells.js";

const LONG_DATE = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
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

/** The day the most ids go, among `rows`, with the providers they are on. */
function biggestDay(rows: BoardRow[]) {
  const days = new Map<string, { ids: number; providers: Set<string> }>();
  for (const r of rows) {
    const day = days.get(r.day) ?? { ids: 0, providers: new Set<string>() };
    day.ids += r.models.length;
    day.providers.add(r.providerName);
    days.set(r.day, day);
  }
  return [...days].sort(([a, x], [b, y]) => y.ids - x.ids || a.localeCompare(b))[0];
}

const listed = (names: string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

function headline(board: Board): string {
  const next = board.soon[0] ?? board.soonElsewhere[0];
  if (!next) return "";
  const first = mainIds(next).main[0] ?? next.models[0];
  const others = next.models.length - 1;
  const what = `[${code(first?.id ?? "")}](${first?.url ?? next.providerUrl})${others ? ` and ${plural(others, "other id")}` : ""}`;
  const lines = [
    `> **Next to go:** ${what} on ${next.providerName}, ${relative(next.days)} (${shortDate(next.day, board.today)}).`,
  ];
  const big = biggestDay([...board.soon, ...board.soonElsewhere]);
  if (big && big[1].ids > 1)
    lines.push(
      `> **Biggest day:** ${shortDate(big[0], board.today)}, ${plural(big[1].ids, "model id")} stop on ${listed([...big[1].providers])}.`,
    );
  return lines.join("<br>\n");
}

function soonSection(board: Board): string {
  const parts = [
    `## ⏳ Shutting down in the next ${board.imminentDays} days`,
    headline(board),
    `<sub>As of ${LONG_DATE.format(at(board.today))}. 🔴 within a week · 🟠 within ${board.imminentDays} days · ❌ calls fail · 🔀 calls go to another model</sub>`,
    board.soon.length
      ? table(board.soon, board.today)
      : "_Nothing from the main providers. Enjoy it._",
  ];
  if (board.soonElsewhere.length) {
    const n = modelsIn(board.soonElsewhere);
    const summary = `<b>On gateways and inference platforms</b>: ${plural(n, "more model id")} in the next ${board.imminentDays} days`;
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
    const title = `<b>${MONTH.format(at(`${month}-01`))}</b>: ${plural(modelsIn(rows), "model id")}`;
    const open = i === 0 ? " open" : "";
    return `<details${open}>\n<summary>${title}</summary>\n\n${table(rows, board.today)}\n\n</details>`;
  });
  return ["## 🗓️ Coming up after that", ...folds].join("\n\n");
}

function retiredSection(board: Board): string {
  if (!board.retired.length) return "";
  return [
    "## 🪦 Recently retired",
    `<sub>The last ${RETIRED_DAYS} days. Still calling one of these? Your requests fail, or another model answers them.</sub>`,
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
  return ["## 🏢 By provider", [...head, ...board.providers.map(row)].join("\n")].join("\n\n");
}

/** The board's Markdown, without the markers around it. */
export function renderBoard(board: Board): string {
  return [
    badges(board),
    soonSection(board),
    laterSection(board),
    retiredSection(board),
    providersSection(board),
  ]
    .filter(Boolean)
    .join("\n\n");
}
