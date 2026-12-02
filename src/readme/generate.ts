// npm run readme [-- --root dir] [--today YYYY-MM-DD] [--check]
// Rewrites the README's board, between its two markers, from the catalogue as
// it stands today. A workflow runs it every day, since a countdown moves even
// when no file does. --check exits 1 when the README is not up to date.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { META_FILE, readJson } from "../data/files.js";
import { CatalogError, loadCatalog } from "../data/load.js";
import { boardOf } from "./board.js";
import { renderBoard } from "./render.js";

export const START =
  "<!-- board:start: written every day by `npm run readme`, edits here are lost -->";
export const END = "<!-- board:end -->";

/** `readme` with the text between its markers replaced by `board`. */
export function spliceBoard(readme: string, board: string): string {
  const from = readme.indexOf(START);
  const to = readme.indexOf(END);
  if (from < 0 || to < from) throw new Error(`README.md: no "${START}" ... "${END}" markers`);
  const body = `<!-- prettier-ignore-start -->\n\n${board}\n\n<!-- prettier-ignore-end -->`;
  return `${readme.slice(0, from + START.length)}\n${body}\n${readme.slice(to)}`;
}

/** The README as it should read on `today`. */
export function readmeOf(root: string, today: string): string {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  const meta = readJson<{ generated_at?: string }>(join(root, META_FILE), {});
  return spliceBoard(readme, renderBoard(boardOf(loadCatalog(root), today, meta.generated_at)));
}

function arg(flag: string): string | undefined {
  const at = process.argv.indexOf(flag);
  return at >= 0 ? process.argv[at + 1] : undefined;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const root = resolve(arg("--root") ?? ".");
    const today = arg("--today") ?? new Date().toISOString().slice(0, 10);
    const file = join(root, "README.md");
    const next = readmeOf(root, today);
    const changed = next !== readFileSync(file, "utf8");
    if (process.argv.includes("--check")) {
      console.log(
        changed ? "README.md is out of date: run npm run readme" : "README.md is up to date",
      );
      process.exit(changed ? 1 : 0);
    }
    if (changed) writeFileSync(file, next);
    console.log(changed ? `README.md: board as of ${today}` : "README.md: already up to date");
  } catch (err) {
    console.error(err instanceof CatalogError ? err.message : err);
    process.exit(1);
  }
}
