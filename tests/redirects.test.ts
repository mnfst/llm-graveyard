import { describe, expect, it } from "vitest";
import { normalize, redirectPath } from "../src/redirects/legacy.js";
import { settle, settleMap, targetsOf } from "../src/redirects/settle.js";

const map = {
  "/openai": "/models/openai/",
  "/openai/gpt-4": "/models/openai/gpt-4/",
  "/openai/gpt-4.md": "/models/openai/gpt-4.md",
  "/bedrock": "/models/amazon-bedrock/",
};

describe("normalize", () => {
  it("lowers the case, drops .html and trailing slashes, renames old provider slugs", () => {
    expect(normalize("/OpenAI/GPT-4.html")).toBe("/openai/gpt-4");
    expect(normalize("/openai/gpt-4/")).toBe("/openai/gpt-4");
    expect(normalize("/amazon/nova")).toBe("/bedrock/nova");
    expect(normalize("/")).toBe("/");
    expect(normalize("/openai/%E0%A4%A")).toBe("/openai/%e0%a4%a");
  });
});

describe("redirectPath", () => {
  it("sends a model to its page and a Markdown copy to its copy", () => {
    expect(redirectPath("/openai/gpt-4", map)).toBe("/models/openai/gpt-4/");
    expect(redirectPath("/openai/gpt-4.md", map)).toBe("/models/openai/gpt-4.md");
  });

  it("sends an unknown model to its provider's models, an unknown provider to the front page", () => {
    expect(redirectPath("/openai/never-existed", map)).toBe("/models/openai/");
    expect(redirectPath("/amazon/x", map)).toBe("/models/amazon-bedrock/");
    expect(redirectPath("/nobody/x", map)).toBe("/models/");
  });

  it("answers the old site's own pages, its API, badges and feeds", () => {
    expect(redirectPath("/", map)).toBe("/models/");
    expect(redirectPath("/shutdowns/2026", map)).toBe("/models/");
    expect(redirectPath("/api/v1/models.json", map)).toBe("/models/catalog.json");
    expect(redirectPath("/api", map)).toBe("/models/catalog.json");
    expect(redirectPath("/badge/openai/gpt-4.json", map)).toBe("/models/");
    expect(redirectPath("/sitemap.xml", map)).toBe("/sitemap-models.xml");
    expect(redirectPath("/llms-full.txt", map)).toBe("/llms.txt");
  });
});

describe("settle", () => {
  const targets = targetsOf(
    new Set(["/models/openai/gpt-4/", "/models/openai/gpt-5/"]),
    new Set(["openai"]),
  );
  const moves = new Map([["/models/openai/gpt-3/", "/models/openai/gpt-4/"]]);

  it("keeps a target that is a page, its copy or a hub", () => {
    expect(settle("/models/openai/gpt-4/", targets, moves)).toBe("/models/openai/gpt-4/");
    expect(settle("/models/openai/gpt-4.md", targets, moves)).toBe("/models/openai/gpt-4.md");
    expect(settle("/models/openai/", targets, moves)).toBe("/models/openai/");
  });

  it("follows a move, a copy to the copy of the page it moved to", () => {
    expect(settle("/models/openai/gpt-3/", targets, moves)).toBe("/models/openai/gpt-4/");
    expect(settle("/models/openai/gpt-3.md", targets, moves)).toBe("/models/openai/gpt-4.md");
  });

  it("falls back to the provider's models, then to the front page", () => {
    expect(settle("/models/openai/gone/", targets, moves)).toBe("/models/openai/");
    expect(settle("/models/nobody/gone/", targets, moves)).toBe("/models/");
  });

  it("settles a whole map", () => {
    const legacy = {
      "/a": "/models/openai/gpt-4/",
      "/b": "/models/openai/gpt-3/",
      "/c": "/models/x/y/",
    };
    expect(
      settleMap(legacy, new Set(["/models/openai/gpt-4/"]), new Set(["openai"]), [
        { from: "/models/openai/gpt-3/", to: "/models/openai/gpt-4/" },
      ]),
    ).toEqual({
      "/a": "/models/openai/gpt-4/",
      "/b": "/models/openai/gpt-4/",
      "/c": "/models/",
    });
  });
});
