// modeldeprecations.dev on Vercel: Routing Middleware answers every request
// before any file is looked up, the same way the Cloudflare Worker does
// (src/redirects/respond.ts). dist/redirects.json is written by the build.
import { respond } from "./src/redirects/respond.js";

export default function middleware(request: Request): Response {
  return respond(request);
}
