// dist/shutdowns.ics: every dated shutdown as an all-day event, so a person
// can subscribe to the catalogue in their calendar. One event per row of the
// README (a provider's ids that go on one day for one replacement), from
// 90 days back on.
import type { Catalog } from "../data/load.js";
import { type BoardRow, allRows } from "../readme/board.js";
import { mainIds } from "../readme/cells.js";

const SHOWN_IDS = 3;
/** How far back the calendar keeps shutdowns: older ones only weigh it down. */
const KEPT_DAYS = 90;

/** RFC 5545 text: backslash, semicolon, comma and newline escaped. */
const text = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** Lines longer than 75 characters folded, as RFC 5545 asks. */
function fold(line: string): string {
  const parts: string[] = [];
  for (let i = 0; i < line.length; i += i === 0 ? 75 : 74)
    parts.push(line.slice(i, i + (i === 0 ? 75 : 74)));
  return parts.join("\r\n ");
}

const stamp = (instant: string) => instant.replace(/[-:]/g, "").replace(/\.\d+/, "");
const nextDay = (day: string) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

function summaryOf(row: BoardRow): string {
  const { main } = mainIds(row);
  const ids = main.slice(0, SHOWN_IDS).map((m) => m.id);
  const more = row.models.length - ids.length;
  const what = `${ids.join(", ")}${more > 0 ? ` +${more} more` : ""}`;
  const verb = row.outcome === "fails" ? "shut down" : "redirected";
  return `${row.providerName}: ${what} ${verb}`;
}

function eventOf(row: BoardRow, dtstamp: string): string[] {
  const first = row.models[0];
  const lines = [
    row.instead ? `Use instead: ${row.instead}` : "No replacement named by the provider.",
    `Model ids: ${row.models.map((m) => m.id).join(", ")}`,
    first?.url ?? row.providerUrl,
  ];
  return [
    "BEGIN:VEVENT",
    `UID:${row.provider}/${row.day}/${first?.id ?? ""}@model-deprecations`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${row.day.replace(/-/g, "")}`,
    `DTEND;VALUE=DATE:${nextDay(row.day).replace(/-/g, "")}`,
    `SUMMARY:${text(summaryOf(row))}`,
    `DESCRIPTION:${text(lines.join("\n"))}`,
    `URL:${first?.url ?? row.providerUrl}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

export function calendarOf(catalog: Catalog, generatedAt: string): string {
  const dtstamp = stamp(generatedAt);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Manifest//Model deprecations//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:AI model shutdowns",
    "X-WR-CALDESC:Every AI model shutdown in the open catalogue github.com/mnfst/model-deprecations",
    "REFRESH-INTERVAL;VALUE=DURATION:PT12H",
    ...allRows(catalog, generatedAt.slice(0, 10))
      .filter((r) => r.days >= -KEPT_DAYS)
      .flatMap((r) => eventOf(r, dtstamp)),
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
