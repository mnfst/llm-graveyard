// The frozen list of the old site's paths, each checked against today's
// catalogue: a target that is no longer a page follows the catalogue's moves,
// else falls back to its provider's models, else to the front page. A
// Markdown copy (`.md`) follows its page.
import type { Move } from "../build/snapshot.js";

/** Every address a redirect may point to: the pages, their Markdown copies, the hubs. */
export function targetsOf(pages: ReadonlySet<string>, providers: ReadonlySet<string>): Set<string> {
  const all = new Set<string>(["/models/"]);
  for (const p of providers) all.add(`/models/${p}/`);
  for (const page of pages) {
    all.add(page);
    all.add(`${page.replace(/\/$/, "")}.md`);
  }
  return all;
}

const pageOf = (target: string) => (target.endsWith(".md") ? `${target.slice(0, -3)}/` : target);
const like = (target: string, page: string) =>
  target.endsWith(".md") ? `${page.replace(/\/$/, "")}.md` : page;

/** One target settled on an address that exists. */
export function settle(
  target: string,
  targets: ReadonlySet<string>,
  moves: ReadonlyMap<string, string>,
): string {
  if (targets.has(target)) return target;
  const moved = moves.get(pageOf(target));
  if (moved && targets.has(moved)) return moved.split("/").length > 4 ? like(target, moved) : moved;
  const hub = `/models/${target.split("/")[2] ?? ""}/`;
  return targets.has(hub) ? hub : "/models/";
}

/** The whole map settled. */
export function settleMap(
  legacy: Record<string, string>,
  pages: ReadonlySet<string>,
  providers: ReadonlySet<string>,
  moves: Move[],
): Record<string, string> {
  const targets = targetsOf(pages, providers);
  const moved = new Map(moves.map((m) => [m.from, m.to]));
  return Object.fromEntries(
    Object.entries(legacy).map(([from, to]) => [from, settle(to, targets, moved)]),
  );
}
