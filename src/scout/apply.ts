// An import, from the scout's snapshot to the files: the plan of every
// provider (src/scout/plan.ts), refused whole when one of them would lose too
// many models, then written. `data/.scout/` remembers what the scout said, so the
// next import can tell a person's edit from old scout data.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ModelEntry, ProviderEntry } from "../schema/model.js";
import {
  DIRS,
  META_FILE,
  MOVED_FILE,
  listFiles,
  readJson,
  readYaml,
  removeFile,
  toJson,
  toYaml,
  write,
  byCodePoint,
} from "../data/files.js";
import { loadConfig, logoOf, modelPath } from "../data/load.js";
import { mergeFields } from "./merge.js";
import { type Action, type ProviderPlan, planProvider, refusal } from "./plan.js";
import {
  type ScoutProvider,
  type ScoutProviderFields,
  type ScoutSnapshot,
  scoutMoves,
  scoutProviders,
} from "./snapshot.js";

export const MODEL_ORDER = Object.keys(ModelEntry.innerType().shape);
export const PROVIDER_ORDER = [
  "name",
  "host",
  "site",
  "category",
  "docs_url",
  "changelog_url",
  "aliases",
  "sources",
  "errors",
];

/** What `data/.scout/<provider>.json` holds. */
interface Base {
  provider?: ScoutProviderFields;
  logo: string | null;
  models: Record<string, ModelEntry>;
}

export interface Rejected {
  provider: string;
  slug: string;
  problem: string;
}

export interface ImportResult {
  /** Each provider touched or looked at, with what was done to its models. */
  providers: Map<string, Action[]>;
  rejected: Rejected[];
  generatedAt: string;
}

export class ImportRefused extends Error {
  constructor(public readonly reasons: string[]) {
    super(
      `import refused:\n${reasons.map((r) => `  - ${r}`).join("\n")}\nIf the providers really dropped these models, run again with --allow-removals.`,
    );
  }
}

const baseFile = (root: string, provider: string) => join(root, DIRS.scout, `${provider}.json`);
const modelFile = (root: string, provider: string, slug: string) =>
  join(root, DIRS.models, provider, `${slug}.yaml`);
const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

/** The provider's model files as they are; one the schema refuses is a person's to fix, not the import's. */
function readOurs(
  root: string,
  provider: string,
  rejected: Rejected[],
): { ours: Map<string, ModelEntry>; broken: Set<string> } {
  const ours = new Map<string, ModelEntry>();
  const broken = new Set<string>();
  for (const name of listFiles(join(root, DIRS.models, provider), ".yaml")) {
    const slug = modelPath(`${provider}/${name}`)?.slug;
    if (!slug) continue;
    try {
      ours.set(slug, ModelEntry.parse(readYaml(modelFile(root, provider, slug))));
    } catch (err) {
      broken.add(slug);
      rejected.push({
        provider,
        slug,
        problem: `the file is not valid: ${(err as Error).message.split("\n")[0]}`,
      });
    }
  }
  return { ours, broken };
}

/** The scout's models the schema accepts; the others are reported and left alone. */
function accepted(
  provider: string,
  scout: ScoutProvider | undefined,
  rejected: Rejected[],
): { theirs: Map<string, ModelEntry>; bad: Set<string> } {
  const theirs = new Map<string, ModelEntry>();
  const bad = new Set<string>();
  for (const [slug, entry] of scout?.models ?? []) {
    const parsed = ModelEntry.safeParse(entry);
    if (parsed.success) theirs.set(slug, parsed.data);
    else {
      bad.add(slug);
      const issue = parsed.error.issues[0];
      rejected.push({
        provider,
        slug,
        problem: `the scout's entry is refused: ${issue?.path.join(".")}: ${issue?.message}`,
      });
    }
  }
  return { theirs, bad };
}

interface Planned {
  provider: string;
  scout: ScoutProvider | undefined;
  base: Base;
  plan: ProviderPlan;
}

function planAll(
  root: string,
  scouts: Map<string, ScoutProvider>,
  excluded: readonly string[],
  rejected: Rejected[],
  today: string,
) {
  const known = listFiles(join(root, DIRS.scout), ".json")
    .filter((f) => !f.startsWith("_"))
    .map((f) => f.replace(/\.json$/, ""));
  const planned: Planned[] = [];
  const refusals: string[] = [];
  for (const provider of [...new Set([...known, ...scouts.keys()])].sort(byCodePoint)) {
    const scout = scouts.get(provider);
    const base = readJson<Base>(baseFile(root, provider), { logo: null, models: {} });
    const { ours, broken } = readOurs(root, provider, rejected);
    const { theirs, bad } = accepted(provider, scout, rejected);
    const plan = planProvider({
      base: base.models,
      ours,
      theirs,
      rejected: new Set([...broken, ...bad]),
      today,
    });
    const why = excluded.includes(provider)
      ? null
      : refusal(provider, plan, Object.keys(base.models).length);
    if (why) refusals.push(why);
    planned.push({ provider, scout, base, plan });
  }
  return { planned, refusals };
}

/** The provider's own file: the scout's fields merged in, a person's (`aliases`, `errors`, edits) kept. */
function writeProvider(root: string, p: Planned): void {
  if (!p.scout) return;
  const file = join(root, DIRS.providers, `${p.provider}.yaml`);
  const ours = existsSync(file) ? (readYaml(file) as Record<string, unknown>) : null;
  const value = ours
    ? mergeFields<Record<string, unknown>>(p.base.provider, ours, p.scout.entry).value
    : { ...p.scout.entry };
  for (const list of ["sources", "aliases", "errors"])
    if (Array.isArray(value[list]) && !(value[list] as unknown[]).length) delete value[list];
  ProviderEntry.parse(value);
  write(file, toYaml(value, PROVIDER_ORDER));
}

/** The scout's logo, unless a person put another file in its place. Returns the hash to remember. */
function writeLogo(root: string, p: Planned): string | null {
  const logo = p.scout?.logo;
  if (!logo) return p.base.logo;
  const current = logoOf(root, p.provider);
  const untouched = !current || sha(readFileSync(join(root, current))) === p.base.logo;
  if (untouched) {
    if (current) removeFile(join(root, current), join(root, DIRS.logos));
    write(join(root, DIRS.logos, `${p.provider}.${logo.ext}`), logo.bytes);
  }
  return sha(logo.bytes);
}

function writePlanned(root: string, p: Planned): void {
  const modelsRoot = join(root, DIRS.models);
  for (const [slug, entry] of p.plan.writes)
    write(modelFile(root, p.provider, slug), toYaml(entry, MODEL_ORDER));
  for (const slug of p.plan.removes) removeFile(modelFile(root, p.provider, slug), modelsRoot);
  if (!p.scout) {
    // the scout no longer has this provider: nothing of it is the scout's any more
    removeFile(baseFile(root, p.provider), join(root, DIRS.scout));
    if (!listFiles(join(modelsRoot, p.provider), ".yaml").length)
      removeFile(join(root, DIRS.providers, `${p.provider}.yaml`), root);
    return;
  }
  writeProvider(root, p);
  const base: Base = { provider: p.scout.entry, logo: writeLogo(root, p), models: p.plan.base };
  write(baseFile(root, p.provider), toJson(base));
}

export interface ImportOptions {
  allowRemovals?: boolean;
  dryRun?: boolean;
  /** The import's day, YYYY-MM-DD (UTC); today when not given. */
  today?: string;
}

/** Runs an import of `snapshot` into the catalogue at `root`. Throws ImportRefused before writing anything. */
export function importSnapshot(
  root: string,
  snapshot: ScoutSnapshot,
  options: ImportOptions = {},
): ImportResult {
  const config = loadConfig(root);
  const rejected: Rejected[] = [];
  const scouts = scoutProviders(snapshot, config.exclude_providers);
  if (!scouts.size) throw new ImportRefused(["the snapshot holds no model retirement at all"]);
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const { planned, refusals } = planAll(root, scouts, config.exclude_providers, rejected, today);
  if (refusals.length && !options.allowRemovals) throw new ImportRefused(refusals);
  if (!options.dryRun) {
    for (const p of planned) writePlanned(root, p);
    write(join(root, MOVED_FILE), toJson(scoutMoves(snapshot, new Set(scouts.keys()))));
    write(join(root, META_FILE), toJson({ generated_at: snapshot.generatedAt }));
  }
  return {
    providers: new Map(planned.map((p) => [p.provider, p.plan.actions])),
    rejected,
    generatedAt: snapshot.generatedAt,
  };
}
