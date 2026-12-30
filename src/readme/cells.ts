// What goes in one cell of the README's tables: a day, a list of model ids,
// a replacement. Short, linked, and the same everywhere.
import type { BoardRow } from "./board.js";

/** Amazon Bedrock's cross-region inference profiles: `us.` + the model's own id. */
const REGION_PREFIX = /^(?:us|eu|apac|ap|au|ca|jp|global|us-gov)\.(.+)$/;

export const at = (day: string) => new Date(`${day}T00:00:00Z`);
export const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ");
/** Text that stays on one line of its cell. */
export const nowrap = (text: string) => text.replace(/ /g, "&nbsp;");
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

export function whenCell(row: BoardRow, today: string): string {
  return `**${nowrap(shortDate(row.day, today))}**`;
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

/** One model of a row, with the regional copies of its id counted under it. */
export function modelCell(row: BoardRow, model: BoardRow["models"][number]): string {
  const copies = row.models.filter((m) => REGION_PREFIX.exec(m.id)?.[1] === model.id).length;
  const link = `[${code(model.id)}](${model.url})`;
  return copies ? `${link}, +${count(copies)} regional` : link;
}

/** A provider's name, linked, after its logo when it has one. */
export function providerLink(name: string, url: string, logo: string | null): string {
  const img = logo
    ? `<img src="${logo}" alt="" width="14" height="14" align="absmiddle">&nbsp;`
    : "";
  return `${img}[${nowrap(cell(name))}](${url})`;
}

export const providerCell = (row: BoardRow) =>
  providerLink(row.providerName, row.providerUrl, row.providerLogo);

export function insteadCell(instead: string | null): string {
  if (!instead) return "—";
  const ids = instead.split(/ or |, /);
  const allIds = ids.every((id) => /^[\w.:@/-]+$/.test(id) && /[\d-]/.test(id));
  return allIds ? ids.map(code).join(" or ") : instead;
}

export const OUTCOME = { fails: "❌&nbsp;fails", redirected: "🔀&nbsp;redirected" } as const;
