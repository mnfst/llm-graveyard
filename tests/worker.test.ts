// The old domain's Worker, run as Cloudflare runs it, over this repository's own build, and
// its Vercel middleware (middleware.ts), which must answer every request the same way.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { build } from "../src/build/build.js";

type Worker = { fetch(request: Request): Promise<Response> };
type Handler = (request: Request) => Response | Promise<Response>;
let worker: Worker;
let middleware: Handler;
let site: string;
let legacy: string[];

beforeAll(async () => {
  build(".", "dist");
  site = JSON.parse(readFileSync("dist/redirects.json", "utf8")).site;
  worker = (await import("../src/worker/index.js")).default;
  middleware = (await import("../middleware.js")).default;
  legacy = Object.keys(JSON.parse(readFileSync("data/redirects/legacy-map.json", "utf8")));
});

const location = async (path: string) => {
  const res = await worker.fetch(new Request(`https://modeldeprecations.dev${path}`));
  return { status: res.status, to: res.headers.get("location") };
};

describe("the Worker of modeldeprecations.dev", () => {
  it("redirects a model's old page for good to its page on the catalogue's site", async () => {
    expect(await location("/openai/gpt-4-32k")).toEqual({
      status: 301,
      to: `${site}/models/openai/gpt-4-32k/`,
    });
    expect(await location("/OpenAI/GPT-4-32k.html")).toEqual({
      status: 301,
      to: `${site}/models/openai/gpt-4-32k/`,
    });
  });

  it("redirects a provider, the front page and the old API", async () => {
    expect((await location("/google")).to).toBe(`${site}/models/gemini-api/`);
    expect((await location("/")).to).toBe(`${site}/models/`);
    expect((await location("/api/v1/models.json")).to).toBe(`${site}/models/catalog.json`);
    expect((await location("/anything/else?x=1")).to).toBe(`${site}/models/`);
  });

  it("answers robots.txt itself, so crawlers may follow the redirects", async () => {
    const res = await worker.fetch(new Request("https://modeldeprecations.dev/robots.txt"));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("User-agent: *\nAllow: /\n");
  });
});

const answer = async (handler: Handler, path: string) => {
  const res = await handler(new Request(`https://modeldeprecations.dev${path}`));
  return { status: res.status, headers: [...res.headers], body: await res.text() };
};

describe("modeldeprecations.dev on Vercel", () => {
  it("answers every old URL, and its variants, as the Worker does", async () => {
    const variants = (p: string) => [p, `${p}/`, `${p}.html`, p.toUpperCase(), `${p}?ref=x`];
    for (const path of legacy.flatMap(variants)) {
      expect(await answer(middleware, path), path).toEqual(
        await answer((r) => worker.fetch(r), path),
      );
    }
  });

  it("answers the front page, robots.txt and unknown paths as the Worker does", async () => {
    for (const path of [
      "/",
      "/robots.txt",
      "/robots.txt/",
      "/nope",
      "/a/b/c/",
      "/%E2%82%AC",
      "/%zz",
    ]) {
      expect(await answer(middleware, path), path).toEqual(
        await answer((r) => worker.fetch(r), path),
      );
    }
    expect((await answer(middleware, "/robots.txt")).body).toBe("User-agent: *\nAllow: /\n");
  });
});
