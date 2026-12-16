// modeldeprecations.dev's Cloudflare Worker, kept until the domain moves to
// Vercel (middleware.ts): the answer itself is src/redirects/respond.ts.
import { respond } from "../redirects/respond.js";

export default {
  async fetch(request: Request): Promise<Response> {
    return respond(request);
  },
};
