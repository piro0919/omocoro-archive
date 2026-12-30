import { type WorkStore } from "next/dist/server/app-render/work-async-storage.external";
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { after, before, describe, test } from "node:test";

const originalFetch = globalThis.fetch;
const HTML = `<div class="new-entries"><div class="category-inner"><div class="box">
  <div class="image"><a href="https://omocoro.jp/kiji/1/"><img src="https://omocoro.jp/1.jpg"></a></div>
  <div class="title">記事</div><div class="category">特集</div><div class="date">2026.01.01</div>
</div></div></div>`;

before(() => {
  Object.assign(process.env, {
    CRON_SECRET: "secret",
    POSTGRES_PRISMA_URL: "postgresql://localhost/unused",
    POSTGRES_URL_NON_POOLING: "postgresql://localhost/unused",
  });
  // Next looks for AsyncLocalStorage on the global object as it loads, so the
  // test imports everything of Next after this. prisma-client picks up a client
  // that is already there. Every article is a known one, which ends the run
  // after four pages.
  Object.assign(globalThis, {
    AsyncLocalStorage,
    fetch: async () => Promise.resolve(new Response(HTML)),
    prismaDirect: {
      $transaction: async () => Promise.resolve(),
      article: {
        findMany: async () =>
          Promise.resolve([{ url: "https://omocoro.jp/kiji/1/" }]),
      },
      writer: { findMany: async () => Promise.resolve([]) },
    },
  });
});

after(() => {
  globalThis.fetch = originalFetch;
});

describe("GET /api/scrape-newposts", () => {
  test("drops the pages baked from the old articles", async () => {
    const { workAsyncStorage } =
      await import("next/dist/server/app-render/work-async-storage.external");
    const { NextRequest } = await import("next/server");
    const { GET } = await import("./route");
    // Next provides this store to a running route, and revalidatePath notes the
    // tags in it.
    const store = {
      incrementalCache: {},
      route: "/api/scrape-newposts",
    } as unknown as WorkStore;
    const response = await workAsyncStorage.run(store, async () =>
      GET(
        new NextRequest("http://localhost/api/scrape-newposts", {
          headers: { authorization: "Bearer secret" },
        }),
      ),
    );

    assert.equal(response.status, 200);
    assert.ok(
      JSON.stringify(store.pendingRevalidatedTags ?? []).includes(
        "_N_T_/layout",
      ),
    );
  });
});
