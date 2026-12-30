import { NextRequest } from "next/server";
import assert from "node:assert/strict";
import { before, describe, test } from "node:test";

type FindManyArgs = { orderBy?: unknown };

const calls: FindManyArgs[] = [];

before(() => {
  const findMany = async (args: FindManyArgs): Promise<never[]> => {
    calls.push(args);

    return Promise.resolve([]);
  };

  // prisma-client picks up a client that is already on the global object.
  Object.assign(globalThis, {
    prisma: { article: { findMany }, writer: { findMany } },
  });
});

describe("GET /api/articles", () => {
  test("orders articles of the same day the same way on every page", async () => {
    const { GET } = await import("./articles/route");

    await GET(new NextRequest("http://localhost/api/articles?page=1"));
    assert.deepEqual(calls.at(-1)?.orderBy, [
      { publishedAt: "desc" },
      { id: "desc" },
    ]);
  });
});

describe("GET /api/writers", () => {
  test("lets the CDN keep the response", async () => {
    const { GET } = await import("./writers/route");
    const response = await GET(
      new NextRequest("http://localhost/api/writers?isNotMovie=true"),
    );

    assert.equal(
      response.headers.get("Cache-Control"),
      "public, s-maxage=600, stale-while-revalidate=3600",
    );
  });
});
