import assert from "node:assert/strict";
import { test } from "node:test";
import { publishedDetail, publishedList } from "./publications";

test("Only published content reaches the portal, including when list status is missing", async (t) => {
  const article = {
    articles_id: "live",
    status: "PUBLISHED",
    published_date: "2026-01-01",
  };
  const draft = { articles_id: "hidden", status: "DRAFT" };
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.endsWith("articles?page=1&limit=10"))
      return Response.json({
        data: [{ articles_id: "hidden" }, { articles_id: "live" }],
      });
    if (url.endsWith("announcement?page=1&limit=10"))
      return Response.json({ data: [{ id: "a", status: "DRAFT" }] });
    if (url.endsWith("articles?id=live")) return Response.json(article);
    if (
      url.endsWith("articles?id=hidden") ||
      url.endsWith("articles?slug=hidden")
    )
      return Response.json(draft);
    if (url.endsWith("announcement?id=a")) return Response.json({ id: "a" });
    throw Error("Unexpected request");
  });
  assert.deepEqual((await publishedList(true, 1)).items, [article]);
  assert.deepEqual((await publishedList(false, 1)).items, []);
  assert.equal(await publishedDetail(true, "hidden"), null);
  assert.equal(await publishedDetail(false, "a"), null);
});
