// What an import does to one provider's models, decided without touching a
// file: which to add, update, remove or leave, from the three sides of
// src/scout/merge.ts.
import type { ModelEntry } from "../schema/model.js";
import { same, byCodePoint } from "../data/files.js";
import { type Conflict, mergeFields } from "./merge.js";

export type Action =
  /** New on the scout's side: a file is written. */
  | { kind: "added"; slug: string }
  /** The scout's news went in; `kept` fields stay a person's. */
  | { kind: "updated"; slug: string; changed: string[]; kept: string[]; conflicts: Conflict[] }
  /** A person's edit stands against the scout's new value: nothing written, someone should look. */
  | { kind: "conflict"; slug: string; conflicts: Conflict[] }
  /** The scout no longer lists it and nobody edited it: the file goes. */
  | { kind: "removed"; slug: string }
  /** The scout no longer lists it but its shutdown day has passed: it stays, as history. */
  | { kind: "retired"; slug: string }
  /** The scout no longer lists it but a person edited it: it stays, as theirs. */
  | { kind: "adopted"; slug: string }
  /** A person deleted the file: it stays deleted. */
  | { kind: "stays_deleted"; slug: string };

export interface ProviderPlan {
  /** Files to write, by slug. */
  writes: Map<string, ModelEntry>;
  /** Files to remove. */
  removes: string[];
  /** How many of `removes` have a shutdown day: the facts an import can lose. */
  datedRemovals: number;
  /** The scout's side to remember for the next import, by slug. */
  base: Record<string, ModelEntry>;
  actions: Action[];
}

export interface Sides {
  base: Record<string, ModelEntry>;
  ours: Map<string, ModelEntry>;
  theirs: Map<string, ModelEntry>;
  /** Slugs the scout sent in a shape the catalogue refuses: left exactly as they are. */
  rejected: ReadonlySet<string>;
  /** The day of the import (YYYY-MM-DD): a shutdown before it is history. */
  today: string;
}

function listed(plan: ProviderPlan, slug: string, { base, ours, theirs }: Sides): void {
  const t = theirs.get(slug) as ModelEntry;
  const o = ours.get(slug);
  const b = base[slug];
  plan.base[slug] = t;
  if (!o) {
    if (!b) {
      plan.writes.set(slug, t);
      plan.actions.push({ kind: "added", slug });
    } else plan.actions.push({ kind: "stays_deleted", slug });
    return;
  }
  const merged = mergeFields(b, o, t);
  if (!same(merged.value, o)) {
    plan.writes.set(slug, merged.value);
    plan.actions.push({
      kind: "updated",
      slug,
      changed: merged.changed,
      kept: merged.kept,
      conflicts: merged.conflicts,
    });
  } else if (merged.conflicts.length)
    plan.actions.push({ kind: "conflict", slug, conflicts: merged.conflicts });
}

/**
 * A model the scout no longer lists. A shutdown that has happened stays true,
 * so its file stays; an undated or future one was withdrawn, so it goes.
 */
function unlisted(plan: ProviderPlan, slug: string, { base, ours, today }: Sides): void {
  const o = ours.get(slug);
  const b = base[slug];
  if (!b || !o) return; // a person's own file, or one already gone on both sides
  if (!same(o, b)) {
    plan.actions.push({ kind: "adopted", slug });
  } else if (o.shutdown_on && o.shutdown_on < today) {
    plan.base[slug] = b;
    plan.actions.push({ kind: "retired", slug });
  } else {
    plan.removes.push(slug);
    if (o.shutdown_on) plan.datedRemovals += 1;
    plan.actions.push({ kind: "removed", slug });
  }
}

/** The plan for one provider. A rejected slug keeps its file and its base as they are. */
export function planProvider(sides: Sides): ProviderPlan {
  const plan: ProviderPlan = {
    writes: new Map(),
    removes: [],
    datedRemovals: 0,
    base: {},
    actions: [],
  };
  const slugs = new Set([...Object.keys(sides.base), ...sides.ours.keys(), ...sides.theirs.keys()]);
  for (const slug of [...slugs].sort(byCodePoint)) {
    if (sides.rejected.has(slug)) {
      const kept = sides.base[slug];
      if (kept) plan.base[slug] = kept;
    } else if (sides.theirs.has(slug)) listed(plan, slug, sides);
    else unlisted(plan, slug, sides);
  }
  return plan;
}

/** The share of a provider's known models an import may remove before it is refused. */
export const MAX_REMOVED_SHARE = 0.1;
/** Removals always allowed, whatever the share: a small provider loses models one by one. */
export const MIN_REMOVALS_ALLOWED = 3;

/**
 * Why this plan removes too many dated shutdowns to be a fact rather than a
 * broken read; null when it is fine. Undated notices do not count: no search
 * engine sees their pages, and a broken read brings them back the next day.
 */
export function refusal(provider: string, plan: ProviderPlan, known: number): string | null {
  const limit = Math.max(MIN_REMOVALS_ALLOWED, Math.floor(known * MAX_REMOVED_SHARE));
  if (plan.datedRemovals <= limit) return null;
  return `${provider}: the scout no longer lists ${plan.datedRemovals} of its ${known} models (at most ${limit} dated ones may go in one import)`;
}
