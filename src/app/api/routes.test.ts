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
    prisma: { article: { findMany } },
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
