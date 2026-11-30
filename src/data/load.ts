// The whole catalogue read from disk and checked: every file against its
// schema, every model under a provider that has a file. Errors name the file,
// so a contributor knows where to look. Two files may name the same model:
// the scout sometimes holds two notices for one (src/build/catalog.ts picks).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ZodError, ZodTypeAny, z } from "zod";
import {
  CatalogConfig,
  isModelSlug,
  ModelEntry,
  PROVIDER_SLUG,
  ProviderEntry,
} from "../schema/model.js";
import { CONFIG_FILE, DIRS, listFiles, readYaml } from "./files.js";
import { type Intro, parseIntro } from "./intros.js";

export interface LoadedModel {
  provider: string;
  slug: string;
  /** The file, from the repo's root: what a contributor edits. */
  file: string;
  entry: ModelEntry;
}

export interface LoadedProvider {
  slug: string;
  file: string;
  entry: ProviderEntry;
  intro: Intro | null;
  /** The logo's file from the root, or null without one. */
  logo: string | null;
}

export interface Catalog {
  config: CatalogConfig;
  providers: Map<string, LoadedProvider>;
  models: LoadedModel[];
}

export class CatalogError extends Error {
  constructor(public readonly problems: string[]) {
    super(
      `${problems.length} problem${problems.length === 1 ? "" : "s"} in the catalogue:\n${problems.map((p) => `  - ${p}`).join("\n")}`,
    );
  }
}

const issues = (file: string, err: ZodError) =>
  err.issues.map((i) => `${file}: ${i.path.join(".") || "(file)"}: ${i.message}`);

function parseFile<S extends ZodTypeAny>(
  root: string,
  file: string,
  schema: S,
  problems: string[],
): z.infer<S> | null {
  let raw: unknown;
  try {
    raw = readYaml(join(root, file));
  } catch (err) {
    problems.push(`${file}: ${(err as Error).message.split("\n")[0]}`);
    return null;
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) problems.push(...issues(file, parsed.error));
  return parsed.success ? parsed.data : null;
}

export function loadConfig(root: string): CatalogConfig {
  const problems: string[] = [];
  const config = parseFile(root, CONFIG_FILE, CatalogConfig, problems);
  if (!config) throw new CatalogError(problems);
  return config;
}

const LOGO_TYPES = ["svg", "png", "jpg", "webp"] as const;

export function logoOf(root: string, slug: string): string | null {
  const found = LOGO_TYPES.map((ext) => `${DIRS.logos}/${slug}.${ext}`).find((f) =>
    existsSync(join(root, f)),
  );
  return found ?? null;
}

function loadProviders(root: string, problems: string[]): Map<string, LoadedProvider> {
  const providers = new Map<string, LoadedProvider>();
  for (const name of listFiles(join(root, DIRS.providers), ".yaml")) {
    const slug = name.replace(/\.yaml$/, "");
    const file = `${DIRS.providers}/${name}`;
    if (!PROVIDER_SLUG.test(slug))
      problems.push(`${file}: a provider's file is named <slug>.yaml, lower case`);
    const entry = parseFile(root, file, ProviderEntry, problems);
    if (!entry) continue;
    const introFile = join(root, DIRS.intros, `${slug}.md`);
    let intro: Intro | null = null;
    try {
      intro = existsSync(introFile) ? parseIntro(readFileSync(introFile, "utf8")) : null;
    } catch (err) {
      problems.push(`${DIRS.intros}/${slug}.md: ${(err as Error).message}`);
    }
    providers.set(slug, { slug, file, entry, intro, logo: logoOf(root, slug) });
  }
  return providers;
}

/** `openai/gpt-4o.yaml` → provider `openai`, slug `gpt-4o`; null for a file that is no model's. */
export function modelPath(name: string): { provider: string; slug: string } | null {
  const at = name.indexOf("/");
  if (at < 0 || !name.endsWith(".yaml")) return null;
  const provider = name.slice(0, at);
  const slug = name.slice(at + 1, -".yaml".length);
  return PROVIDER_SLUG.test(provider) && isModelSlug(slug) ? { provider, slug } : null;
}

function loadModels(
  root: string,
  providers: Map<string, LoadedProvider>,
  problems: string[],
): LoadedModel[] {
  const models: LoadedModel[] = [];
  for (const name of listFiles(join(root, DIRS.models), ".yaml")) {
    const file = `${DIRS.models}/${name}`;
    const at = modelPath(name);
    if (!at) {
      problems.push(`${file}: a model's file is ${DIRS.models}/<provider>/<slug>.yaml, lower case`);
      continue;
    }
    if (!providers.has(at.provider))
      problems.push(`${file}: no ${DIRS.providers}/${at.provider}.yaml for its provider`);
    const entry = parseFile(root, file, ModelEntry, problems);
    if (entry) models.push({ ...at, file, entry });
  }
  return models;
}

/** The catalogue, or a CatalogError listing everything wrong with it. */
export function loadCatalog(root: string): Catalog {
  const problems: string[] = [];
  const config = parseFile(root, CONFIG_FILE, CatalogConfig, problems);
  const providers = loadProviders(root, problems);
  const models = loadModels(root, providers, problems);
  if (problems.length || !config) throw new CatalogError(problems);
  return { config, providers, models };
}
