// modeldeprecations.dev, the catalogue's first address, now lives on
// manifest.build. Every URL it ever had redirects for good to the page that
// answers the same question there: a model to that model, a provider to its
// models, the rest to the catalogue's front page. The old paths are a frozen
// list (data/redirects/legacy-map.json); the build checks each target is still a
// page (src/redirects/settle.ts) and writes dist/redirects.json for respond.ts.

/** Provider slugs the old site renamed in its time: the old one is the new one. */
export const RENAMED: Record<string, string> = { amazon: "bedrock", qwen: "alibaba", zai: "z-ai" };

/** The old site's own pages and files, and where the catalogue answers them. */
export const STATIC_TARGETS: Record<string, string> = {
  "/": "/models/",
  "/deprecated": "/models/",
  "/retired": "/models/",
  "/active": "/models/",
  "/about": "/models/",
  "/calendar": "/models/",
  "/calendar.ics": "/models/",
  "/changelog": "/models/",
  "/changelog.xml": "/models/",
  "/api": "/models/catalog.json",
  "/sitemap.xml": "/sitemap-models.xml",
  "/llms.txt": "/llms.txt",
  "/llms-full.txt": "/llms.txt",
};

/** Whole sections of the old site, by prefix. */
const PREFIX_TARGETS: Array<[string, string]> = [
  ["/api/", "/models/catalog.json"],
  ["/badge/", "/models/"],
  ["/assets/", "/models/"],
  ["/shutdowns/", "/models/"],
];

function safeDecode(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

/** A request path as the map keys it: no trailing slash, no `.html`, lower case, old provider slugs renamed. */
export function normalize(pathname: string): string {
  let p = safeDecode(pathname)
    .toLowerCase()
    .replace(/\.html$/, "");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  const [, first = "", ...rest] = p.split("/");
  const renamed = RENAMED[first];
  return renamed ? `/${[renamed, ...rest].join("/")}` : p || "/";
}

/** Where the catalogue answers an old path: the map's page, its provider's models, the front page. */
export function redirectPath(pathname: string, map: Record<string, string>): string {
  const p = normalize(pathname);
  return (
    map[p] ??
    STATIC_TARGETS[p] ??
    PREFIX_TARGETS.find(([prefix]) => p.startsWith(prefix))?.[1] ??
    map[`/${p.split("/")[1] ?? ""}`] ??
    "/models/"
  );
}
