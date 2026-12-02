// The shape of the catalogue's files: one model's retirement
// (models/<provider>/<slug>.yaml), one provider (providers/<slug>.yaml) and
// the repo's settings (catalog.config.yaml). The provider and the slug of a
// model are its file's path, never fields.
import { z } from "zod";

export const PROVIDER_SLUG = /^[a-z0-9][a-z0-9-]*$/;
/** A model's slug: lower case, `/` for a maker's prefix (`qwen/qwen3-4b`). */
export const MODEL_SLUG = /^[a-z0-9][a-z0-9._:@+~-]*(\/[a-z0-9][a-z0-9._:@+~-]*)*$/;

/**
 * Endings a slug may not have: a page's address ends with its slug, and a site
 * must tell `/models/openai/gpt-4.1/` (a page) from `/models/catalog.json` (a file).
 */
const FILE_ENDING = /\.(?:md|json|png|jpe?g|svg|webp|xml|txt|html)$/;

/** Whether `slug` can be a model's address. */
export const isModelSlug = (slug: string): boolean =>
  MODEL_SLUG.test(slug) && !FILE_ENDING.test(slug);

function realDay(value: string): boolean {
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

const Day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "a day is written YYYY-MM-DD")
  .refine(realDay, "not a day of the calendar");

const Instant = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "not a date and time");

const Text = (max: number) => z.string().trim().min(1).max(max);

/** What happens to a call once the day has come. */
export const Outcome = z.enum(["fails", "redirected"]);
export type Outcome = z.infer<typeof Outcome>;

/** Why a page stays out of search engines: the facts it lacks. */
export const Shortfall = z.enum(["aggregator_source", "no_date", "no_migration"]);
export type Shortfall = z.infer<typeof Shortfall>;

export const Source = z.object({ url: z.string().url(), kind: Text(60) }).strict();
export type Source = z.infer<typeof Source>;

export const ModelEntry = z
  .object({
    /** The id a caller sends to the provider. */
    model: Text(120),
    /** The page's headline, in the present tense: "gpt-4 stops working". */
    title: Text(160),
    outcome: Outcome,
    /** The day the provider announced it. */
    announced_on: Day.optional(),
    /** The day calls stop working (or start being redirected). */
    shutdown_on: Day.optional(),
    /** Who it hits, when not everyone: "free and developer tiers". */
    scope: Text(300).optional(),
    /** What to use instead, in one sentence. */
    replacement: Text(800).optional(),
    /** What changes besides the model id when moving to the replacement. */
    replacement_change: Text(600).optional(),
    /** A choice the reader must make before migrating. */
    needs_decision: Text(600).optional(),
    /** The page's opening paragraph. */
    summary: Text(900).optional(),
    /** The page's "what to use instead" paragraph. */
    migration_guide: Text(1200).optional(),
    /** Who wrote `summary` and `migration_guide`. */
    text_by: z.enum(["writer", "team", "community"]).optional(),
    /** The provider's own words, verbatim. */
    quote: Text(1000).optional(),
    /** The provider's page that says it. */
    source: Source,
    /** The calls it hits, when more than `model <model>`. */
    calls: z.array(Text(200)).min(1).optional(),
    shortfall: z.array(Shortfall).optional(),
    published_at: Instant,
    updated_at: Instant,
  })
  .strict()
  .superRefine((m, ctx) => {
    if (m.announced_on && m.shutdown_on && m.announced_on > m.shutdown_on) {
      ctx.addIssue({
        code: "custom",
        path: ["shutdown_on"],
        message: "the shutdown is before its announcement",
      });
    }
    if (m.migration_guide && !m.summary) {
      ctx.addIssue({
        code: "custom",
        path: ["summary"],
        message: "a migration guide needs a summary",
      });
    }
  });
export type ModelEntry = z.infer<typeof ModelEntry>;

/** The body a provider answers a call to a model it no longer serves. */
export const RecordedError = z
  .object({
    status: z.number().int().min(400).max(599),
    /** When this body is the one a caller gets, if there are several. */
    note: Text(120).optional(),
    /** The body, `{model}` for the model's id and `{date}` for its shutdown day. */
    body: Text(2000),
  })
  .strict();
export type RecordedError = z.infer<typeof RecordedError>;

export const ProviderEntry = z
  .object({
    name: Text(80),
    host: Text(200),
    site: z.string().url(),
    category: Text(40).optional(),
    docs_url: z.string().url().optional(),
    changelog_url: z.string().url().optional(),
    sources: z.array(Source).default([]),
    /** The ids other catalogues give this provider (Manifest's gateway, modelparams.dev). */
    aliases: z.array(z.string().regex(PROVIDER_SLUG)).default([]),
    /** What its API answers once a model is gone, recorded from real responses. */
    errors: z.array(RecordedError).default([]),
  })
  .strict();
export type ProviderEntry = z.infer<typeof ProviderEntry>;

export const CatalogConfig = z
  .object({
    /** Where the pages live: the catalogue's URLs are built on it. */
    site_url: z.string().url(),
    /**
     * Where the old domain's redirects point, when not yet at `site_url`: the
     * address that has the pages until the site above does.
     */
    redirect_site_url: z.string().url().optional(),
    /** A shutdown this many days away, or fewer, is imminent. */
    imminent_days: z.number().int().min(1).max(365),
    /** Providers of the scout that are not AI model providers: never imported. */
    exclude_providers: z.array(z.string().regex(PROVIDER_SLUG)).default([]),
    /**
     * Providers whose shutdowns lead the README, in its main tables: the labs
     * that make the models and the clouds most people call them on. Gateways
     * and resellers, which repeat those same models, go in a folded section.
     */
    featured_providers: z.array(z.string().regex(PROVIDER_SLUG)).default([]),
  })
  .strict();
export type CatalogConfig = z.infer<typeof CatalogConfig>;

/** The facts a model's page lacks, when its file does not say. */
export function shortfallOf(m: ModelEntry): Shortfall[] {
  if (m.shortfall) return m.shortfall;
  const missing: Shortfall[] = [];
  if (m.source.kind === "models_dev") missing.push("aggregator_source");
  if (!m.shutdown_on) missing.push("no_date");
  if (!m.replacement) missing.push("no_migration");
  return missing;
}

/** Whether a search engine may index the model's page: every fact and its text. */
export function indexable(m: ModelEntry): boolean {
  return shortfallOf(m).length === 0 && Boolean(m.summary);
}
