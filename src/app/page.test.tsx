import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { before, describe, test } from "node:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Node can't read CSS Modules. Each class name stands for itself.
registerHooks({
  load: (url, context, nextLoad) =>
    url.endsWith(".css")
      ? {
          format: "commonjs",
          shortCircuit: true,
          source:
            "exports.__esModule = true; exports.default = new Proxy({}, { get: (_, name) => String(name) });",
        }
      : nextLoad(url, context),
});

const COUNT = 24;
const articles = Array.from({ length: COUNT }, (_, index) => ({
  category: { id: "c", isOnigiri: false, name: "特集" },
  categoryId: "c",
  createdAt: new Date("2026-01-01"),
  id: `a${index}`,
  publishedAt: new Date("2026-01-01"),
  thumbnail: `/thumbnails/${index}.jpg`,
  title: `記事${index}`,
  updatedAt: new Date("2026-01-01"),
  url: `https://omocoro.jp/kiji/${index}/`,
  writers: [],
}));

describe("the static HTML of the top page", () => {
  let html = "";

  before(async () => {
    // The test runner compiles JSX to React.createElement, and prisma-client
    // picks up a client that is already on the global object.
    Object.assign(globalThis, {
      prisma: {
        article: {
          count: async () => Promise.resolve(1234),
          findMany: async () => Promise.resolve(articles),
        },
      },
      React,
    });

    const { default: Page } = await import("./page");

    // Neither this test nor the build has a query string for App to read, so
    // React renders the Suspense fallback.
    html = renderToStaticMarkup(await Page());
  });

  test("lists the articles and the count", () => {
    assert.match(html, /1,234件/);

    for (const { title } of articles) {
      assert.ok(html.includes(`>${title}</div>`), title);
    }
  });

  test("loads the thumbnails on the first screen right away, the rest lazily", () => {
    const loading = [...html.matchAll(/<img [^>]*>/g)].map(([img]) => [
      /loading="lazy"/.test(img),
      /fetchPriority="high"/i.test(img),
    ]);

    assert.equal(loading.length, COUNT);
    assert.deepEqual(loading.at(0), [false, true]);
    assert.deepEqual(loading.at(-1), [true, false]);
  });
});
