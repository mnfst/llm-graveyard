// What goes in one cell of the README's tables: a day, a list of model ids,
// a replacement. Short, linked, and the same everywhere.
import type { BoardRow } from "./board.js";

/** Model ids a row shows before "+N more". */
const SHOWN_IDS = 3;

/** Amazon Bedrock's cross-region inference profiles: `us.` + the model's own id. */
const REGION_PREFIX = /^(?:us|eu|apac|ap|au|ca|jp|global|us-gov)\.(.+)$/;

export const at = (day: string) => new Date(`${day}T00:00:00Z`);
export const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ");
export const code = (text: string) => `\`${text.replace(/`/g, "'")}\``;
export const count = (n: number) => n.toLocaleString("en-US");
export const plural = (n: number, one: string, many = `${one}s`) =>
  `${count(n)} ${n === 1 ? one : many}`;

const SHORT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const WITH_YEAR = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** "Dec 11", or "Oct 1, 2027" when it is not this year. */
export function shortDate(day: string, today: string): string {
  return (day.slice(0, 4) === today.slice(0, 4) ? SHORT : WITH_YEAR).format(at(day));
}

export function relative(days: number): string {
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

function urgency(days: number): string {
  if (days < 0) return "";
  if (days <= 7) return "🔴 ";
  if (days <= 30) return "🟠 ";
  return "🟡 ";
}

export function whenCell(row: BoardRow, today: string): string {
  return `${urgency(row.days)}**${shortDate(row.day, today)}** · ${relative(row.days)}`;
}

/** The row's ids, without the regional copies of an id it already holds. */
export function mainIds(row: BoardRow): { main: BoardRow["models"]; regional: number } {
  const ids = new Set(row.models.map((m) => m.id));
  const isCopy = (id: string) => {
    const own = REGION_PREFIX.exec(id)?.[1];
    return own !== undefined && ids.has(own);
  };
  const main = row.models.filter((m) => !isCopy(m.id));
  return { main, regional: row.models.length - main.length };
}

export function modelsCell(row: BoardRow): string {
  const { main, regional } = mainIds(row);
  const shown = main.slice(0, SHOWN_IDS).map((m) => `[${code(m.id)}](${m.url})`);
  const more = main.length - SHOWN_IDS;
  if (more > 0) shown.push(`[+${count(more)} more](${row.providerUrl})`);
  const copies = regional ? `<br><sub>and ${plural(regional, "regional id")}</sub>` : "";
  return `${shown.join(", ")}${copies}`;
}

export function insteadCell(instead: string | null): string {
  if (!instead) return "—";
  const ids = instead.split(/ or |, /);
  const allIds = ids.every((id) => /^[\w.:@/-]+$/.test(id) && /[\d-]/.test(id));
  return allIds ? ids.map(code).join(" or ") : instead;
}

export const OUTCOME = { fails: "❌ fails", redirected: "🔀 redirected" } as const;

export function badge(label: string, message: string, color: string): string {
  const esc = (s: string) => encodeURIComponent(s.replace(/-/g, "--").replace(/_/g, "__"));
  const src = `https://img.shields.io/badge/${esc(label)}-${esc(message)}-${color}?style=flat-square`;
  return `\t<img alt="${label}: ${message}" src="${src}">`;
}
