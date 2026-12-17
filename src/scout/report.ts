// What an import did, in words: the pull request's description, and the
// counts the workflow reads to decide whether a person must look first.
import { DIRS } from "../data/files.js";
import type { Conflict } from "./merge.js";
import type { ImportResult } from "./apply.js";

export interface Counts {
  providers: number;
  added: number;
  updated: number;
  removed: number;
  conflicts: number;
  adopted: number;
  rejected: number;
}

export function countsOf(result: ImportResult): Counts {
  const all = [...result.providers.values()].flat();
  const of = (kind: string) => all.filter((a) => a.kind === kind).length;
  const conflicts = all.filter(
    (a) => (a.kind === "updated" || a.kind === "conflict") && a.conflicts.length,
  ).length;
  return {
    providers: [...result.providers.values()].filter((actions) =>
      actions.some((a) => a.kind !== "stays_deleted" && a.kind !== "retired"),
    ).length,
    added: of("added"),
    updated: of("updated"),
    removed: of("removed"),
    conflicts,
    adopted: of("adopted"),
    rejected: result.rejected.length,
  };
}

/** Whether the import changed nothing a person needs to read before it is merged. */
export const needsReview = (c: Counts): boolean =>
  c.conflicts > 0 || c.adopted > 0 || c.rejected > 0;

const show = (v: unknown) => (v === undefined ? "(nothing)" : `\`${JSON.stringify(v)}\``);

function conflictLines(provider: string, slug: string, conflicts: Conflict[]): string[] {
  return conflicts.map(
    (c) =>
      `- \`${DIRS.models}/${provider}/${slug}.yaml\`, \`${c.field}\`: the file says ${show(c.ours)}, the scout now says ${show(c.theirs)} (it said ${show(c.base)}). The file's value was kept.`,
  );
}

const MAX_LISTED = 40;

function listSection(title: string, items: string[]): string[] {
  if (!items.length) return [];
  const more = items.length > MAX_LISTED ? [`- and ${items.length - MAX_LISTED} more`] : [];
  return [
    "",
    `### ${title} (${items.length})`,
    "",
    ...items.slice(0, MAX_LISTED).map((i) => `- \`${i}\``),
    ...more,
  ];
}

/** The report as Markdown. */
export function reportOf(result: ImportResult): string {
  const c = countsOf(result);
  const by = (kind: string) =>
    [...result.providers].flatMap(([provider, actions]) =>
      actions.filter((a) => a.kind === kind).map((a) => `${provider}/${a.slug}`),
    );
  const conflicts = [...result.providers].flatMap(([provider, actions]) =>
    actions.flatMap((a) =>
      a.kind === "updated" || a.kind === "conflict"
        ? conflictLines(provider, a.slug, a.conflicts)
        : [],
    ),
  );
  const lines = [
    `Scout import of ${result.generatedAt.slice(0, 10)}: ${c.added} added, ${c.updated} updated, ${c.removed} removed, on ${c.providers} providers.`,
    ...(conflicts.length
      ? ["", `### A person's edit and the scout disagree (${conflicts.length})`, "", ...conflicts]
      : []),
    ...listSection(
      "No longer listed by the scout, kept because a person edited them",
      by("adopted"),
    ),
    ...(result.rejected.length
      ? [
          "",
          `### Left untouched (${result.rejected.length})`,
          "",
          ...result.rejected.map((r) => `- \`${r.provider}/${r.slug}\`: ${r.problem}`),
        ]
      : []),
    ...listSection("Added", by("added")),
    ...listSection("Removed", by("removed")),
    ...listSection("Updated", by("updated")),
  ];
  return `${lines.join("\n")}\n`;
}
