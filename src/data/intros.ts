// A provider's deprecation policy in plain words (data/intros/<slug>.md): the
// front matter names the pages the words come from (`sources`), the day they
// were read (`checked`) and the policy in one sentence (`summary`).
import yaml from "js-yaml";

export interface Intro {
  checked: string;
  summary: string | null;
  sources: Array<{ title: string; url: string }>;
  /** The Markdown under the front matter. */
  body: string;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

/** Every URL a Markdown body links to. */
export function bodyLinks(body: string): string[] {
  return [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1] ?? "");
}

function sourcesOf(data: Record<string, unknown>): Intro["sources"] {
  const list = Array.isArray(data.sources) ? data.sources : [];
  return list.map((s) => ({ title: String(s?.title ?? ""), url: String(s?.url ?? "") }));
}

/** One file's intro; throws when its front matter is incomplete or a link is not a source. */
export function parseIntro(raw: string): Intro {
  const parts = FRONT.exec(raw);
  if (!parts) throw new Error("no front matter");
  const data = (yaml.load(parts[1] ?? "", { schema: yaml.CORE_SCHEMA }) ?? {}) as Record<
    string,
    unknown
  >;
  const body = (parts[2] ?? "").trim();
  const checked = String(data.checked ?? "");
  const sources = sourcesOf(data);
  if (!DAY.test(checked)) throw new Error("checked is not a day (YYYY-MM-DD)");
  if (!body) throw new Error("no text under the front matter");
  if (!sources.length || sources.some((s) => !s.title || !/^https:\/\//.test(s.url))) {
    throw new Error("every source needs a title and an https URL");
  }
  const unlisted = bodyLinks(body).filter((url) => !sources.some((s) => s.url === url));
  if (unlisted.length) throw new Error(`${unlisted.join(", ")} is linked but not in sources`);
  return { checked, summary: data.summary ? String(data.summary) : null, sources, body };
}
