// The old domain's Worker, run as Cloudflare runs it, over this repository's own build.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { build } from "../src/build/build.js";

type Worker = { fetch(request: Request): Promise<Response> };
let worker: Worker;
let site: string;

beforeAll(async () => {
  build(".", "dist");
  site = JSON.parse(readFileSync("dist/redirects.json", "utf8")).site;
  worker = (await import("../src/worker/index.js")).default;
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
