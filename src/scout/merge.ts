// The three-way merge that keeps a person's edit from being overwritten.
// For each field of a file: `base` is what the scout said at the last import,
// `ours` what the file says now, `theirs` what the scout says today.
//   ours == base: nobody touched it, the scout's value goes in.
//   ours != base: a person changed it, their value stays; when the scout has
//                 moved too, to something else, that is a conflict to look at.
import { same } from "../data/files.js";

export interface Conflict {
  field: string;
  base: unknown;
  ours: unknown;
  theirs: unknown;
}

export interface Merged<T> {
  value: T;
  /** Fields that took the scout's new value. */
  changed: string[];
  /** Fields a person set, kept against the scout's. */
  kept: string[];
  conflicts: Conflict[];
}

type Fields = Record<string, unknown>;

/** The later of two instants; either when the other is missing. */
function later(a: unknown, b: unknown): unknown {
  if (typeof a !== "string") return b;
  if (typeof b !== "string") return a;
  return Date.parse(b) > Date.parse(a) ? b : a;
}

/** Fields whose value is the latest of the two sides, never a conflict. */
const LATEST = new Set(["updated_at"]);

/**
 * `ours` with the scout's news merged in, field by field. `base` is undefined
 * for a file a person wrote before the scout knew the model: every field they
 * set is theirs to keep.
 */
export function mergeFields<T extends object>(
  base: Partial<T> | undefined,
  ours: T,
  theirs: T,
): Merged<T> {
  const b = (base ?? {}) as Fields;
  const o = ours as Fields;
  const t = theirs as Fields;
  const out: Fields = {};
  const merged: Merged<T> = { value: out as T, changed: [], kept: [], conflicts: [] };
  for (const field of new Set([...Object.keys(o), ...Object.keys(t), ...Object.keys(b)])) {
    const untouched = same(o[field], b[field]);
    let value = untouched ? t[field] : o[field];
    if (LATEST.has(field)) value = later(o[field], t[field]);
    else if (untouched && !same(t[field], o[field])) merged.changed.push(field);
    else if (!untouched && !same(o[field], t[field])) {
      merged.kept.push(field);
      if (!same(t[field], b[field]))
        merged.conflicts.push({ field, base: b[field], ours: o[field], theirs: t[field] });
    }
    if (value !== undefined && value !== null) out[field] = value;
  }
  return merged;
}
