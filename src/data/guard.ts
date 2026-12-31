// npm run guard:data -- <base ref>
// What a pull request by a person must respect, checked against the branch it
// targets: `data/.scout/` is the scout's memory and is never edited by hand, and a
// model's file whose facts change moves its `updated_at` forward, so sites
// know the page changed. The scout's own import skips this (SCOUT_IMPORT=1).
import { execFileSync } from "node:child_process";
import yaml from "js-yaml";
import { DIRS, META_FILE, same } from "./files.js";

const git = (args: string[]) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });

/** `status\tpath` lines of what changed since `base`. */
export function changedFiles(base: string): Array<{ status: string; path: string }> {
  // `base` comes from the command line: only a plain ref name reaches git, never an option.
  if (!/^[\w][\w./-]*$/.test(base)) throw new Error(`Not a git ref: ${base}`);
  return git(["diff", "--name-status", "--no-renames", `${base}...HEAD`])
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status = "", path = ""] = line.split("\t");
      return { status, path };
    });
}

type Fields = Record<string, unknown>;
const parse = (text: string) => (yaml.load(text, { schema: yaml.CORE_SCHEMA }) ?? {}) as Fields;
const facts = ({ updated_at: _stamp, ...rest }: Fields) => rest;

/** The problem with one model file's change, or null: its facts changed but not its `updated_at`. */
export function staleStamp(path: string, before: string, after: string): string | null {
  const a = parse(before);
  const b = parse(after);
  // a file from before this schema has no stamp to move: nothing to hold it to
  if (a.updated_at === undefined || same(facts(a), facts(b))) return null;
  const moved = Date.parse(String(b.updated_at)) > Date.parse(String(a.updated_at));
  return moved
    ? null
    : `${path}: its facts changed, so set updated_at to now (it still says ${String(a.updated_at)})`;
}

function exists(read: () => string): boolean {
  try {
    read();
    return true;
  } catch {
    return false;
  }
}

/** Every problem of the changes since `base`. */
export function guard(
  base: string,
  read = (ref: string, path: string) => git(["show", `${ref}:${path}`]),
): string[] {
  const problems: string[] = [];
  // a base without the scout's memory predates it: this change is the one that brings it
  const hasMemory = exists(() => read(base, META_FILE));
  for (const { status, path } of changedFiles(base)) {
    if (path.startsWith(`${DIRS.scout}/`)) {
      if (hasMemory)
        problems.push(`${path}: ${DIRS.scout}/ is the scout's memory, never edited by hand`);
    } else if (status === "M" && path.startsWith(`${DIRS.models}/`) && path.endsWith(".yaml")) {
      const problem = staleStamp(path, read(base, path), read("HEAD", path));
      if (problem) problems.push(problem);
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.env.SCOUT_IMPORT === "1") process.exit(0);
  const problems = guard(process.argv[2] ?? "origin/main");
  for (const p of problems) console.error(`- ${p}`);
  process.exit(problems.length ? 1 : 0);
}
