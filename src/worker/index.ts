// modeldeprecations.dev's Worker: every URL redirects for good to its page on
// the catalogue's site (src/redirects/legacy.ts). Only robots.txt is answered
// here, so crawlers are free to follow the redirects.
import settled from "../../dist/redirects.json";
import { redirectPath } from "../redirects/legacy.js";

const { site, map } = settled as { site: string; map: Record<string, string> };

export default {
  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\n", {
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
  },
};
