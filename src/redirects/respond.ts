// modeldeprecations.dev's answer to any request, wherever it is hosted (the
// Cloudflare Worker in src/worker/, the Vercel middleware in middleware.ts):
// every URL redirects for good to its page on the catalogue's site
// (src/redirects/legacy.ts). Only robots.txt is answered here, so crawlers are
// free to follow the redirects.
import settled from "../../dist/redirects.json";
import { redirectPath } from "./legacy.js";

const { site, map } = settled as { site: string; map: Record<string, string> };

export const ROBOTS = "User-agent: *\nAllow: /\n";

export function respond(request: Request): Response {
  const { pathname } = new URL(request.url);
  if (pathname === "/robots.txt") {
    return new Response(ROBOTS, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(null, {
    status: 301,
    headers: {
      location: `${site}${redirectPath(pathname, map)}`,
      "cache-control": "public, max-age=86400",
    },
  });
}
