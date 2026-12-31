// Reading and writing the catalogue's files, always the same way: YAML keys
// in the schema's order, days kept as text, JSON with sorted keys, so a file
// written twice from the same facts is the same bytes.
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import yaml from "js-yaml";

/** The catalogue's directories and files, under the repo's root: all in `data/`. */
export const DIRS = {
  models: "data/models",
  providers: "data/providers",
  intros: "data/intros",
  logos: "data/logos",
  scout: "data/.scout",
} as const;
export const CONFIG_FILE = "data/catalog.config.yaml";
export const MOVED_FILE = "data/.scout/_moved.json";
export const META_FILE = "data/.scout/_meta.json";
export const LEGACY_FILE = "data/redirects/legacy-map.json";

/** YAML read with days and numbers-looking ids left as the text they are. */
export function readYaml(file: string): unknown {
  return yaml.load(readFileSync(file, "utf8"), { schema: yaml.CORE_SCHEMA, filename: file });
}

/** `value` as YAML, its keys in `order` first, then the others by name. */
export function toYaml(value: Record<string, unknown>, order: readonly string[]): string {
  const rank = (k: string) => (order.includes(k) ? order.indexOf(k) : order.length);
  const sortKeys = (a: string, b: string) => rank(a) - rank(b) || a.localeCompare(b);
  return yaml.dump(value, {
    schema: yaml.CORE_SCHEMA,
    lineWidth: 100,
    noRefs: true,
    sortKeys,
    quotingType: '"',
  });
}

/** Keys sorted at every depth, so JSON diffs follow the facts. */
export function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    return Object.fromEntries(entries.map(([k, v]) => [k, sorted(v)]));
  }
  return value;
}

export const toJson = (value: unknown): string => `${JSON.stringify(sorted(value), null, 2)}\n`;

export function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw new Error(`${file}: ${(err as Error).message}`);
  }
}

export function write(file: string, content: string | Uint8Array): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

/** Removes a file, then every directory it leaves empty, up to `stop`. */
export function removeFile(file: string, stop: string): void {
  rmSync(file, { force: true });
  for (let dir = dirname(file); dir.startsWith(stop) && dir !== stop; dir = dirname(dir)) {
    if (readdirSync(dir).length) break;
    rmSync(dir, { recursive: true });
  }
}

/** Every file under `dir` ending in `ext`, as paths relative to it with `/`, sorted. */
export function listFiles(dir: string, ext: string): string[] {
  const found: string[] = [];
  const walk = (at: string) => {
    for (const name of readdirSync(at)) {
      const full = join(at, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(ext)) found.push(relative(dir, full).split(sep).join("/"));
    }
  };
  try {
    walk(dir);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
  }
  return found.sort(byCodePoint);
}

/** Deep equality of plain data: what two files or two fields say. */
export function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(sorted(a ?? null)) === JSON.stringify(sorted(b ?? null));
}

/** Sorts strings by code point, the order `sort()` uses with no argument, stated outright. */
export function byCodePoint(a: string, b: string): number {
  if (a < b) return -1;
  return a > b ? 1 : 0;
}
