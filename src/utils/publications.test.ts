import assert from "node:assert/strict";
import { test } from "node:test";
import { isNotFoundError, UUID_RE } from "./apiClient";
import { publishedDetail, publishedList } from "./publications";

const LIVE_ID = "11111111-1111-4111-8111-111111111111";
const DRAFT_ID = "22222222-2222-4222-8222-222222222222";
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

test("Only published content reaches the portal, including when list status is missing", async (t) => {
  const article = {
    articles_id: LIVE_ID,
    slug: "kegiatan-live",
    status: "PUBLISHED",
    published_date: "2026-01-01",
  };
  const draft = { articles_id: DRAFT_ID, status: "DRAFT" };
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.endsWith("articles?page=1&limit=10"))
      return Response.json({
        data: [{ articles_id: DRAFT_ID }, { articles_id: LIVE_ID }],
      });
    if (url.endsWith("announcement?page=1&limit=10"))
      return Response.json({ data: [{ id: DRAFT_ID, status: "DRAFT" }] });
    if (
      url.endsWith(`articles?id=${LIVE_ID}`) ||
      url.endsWith("articles?slug=kegiatan-live")
    )
      return Response.json(article);
    if (
      url.endsWith(`articles?id=${DRAFT_ID}`) ||
      url.endsWith("articles?slug=hidden")
    )
      return Response.json(draft);
    if (url.endsWith(`announcement?id=${DRAFT_ID}`))
      return Response.json({ id: DRAFT_ID, status: "DRAFT" });
    throw Error("Unexpected request: " + url);
  });
  assert.deepEqual((await publishedList(true, 1)).items, [article]);
  assert.deepEqual((await publishedList(false, 1)).items, []);
  assert.deepEqual(await publishedDetail(true, LIVE_ID), article);
  assert.deepEqual(await publishedDetail(true, "kegiatan-live"), article);
  assert.equal(await publishedDetail(true, "hidden"), null);
  assert.equal(await publishedDetail(false, DRAFT_ID), null);
  assert.equal(await publishedDetail(false, "not-a-uuid"), null);
});

test("Detail lookup maps 404 and endpoint-specific legacy 400 to null, preserving 5xx and other 400s", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.endsWith(`articles?id=${MISSING_ID}`))
      return Response.json({ message: "Article not found" }, { status: 400 });
    if (url.endsWith("articles?slug=missing-slug"))
      return Response.json({ message: "Article not found" }, { status: 400 });
    if (url.endsWith(`announcement?id=${MISSING_ID}`))
      return Response.json(
        { message: "Announcement not found" },
        { status: 400 },
      );
    if (url.endsWith("articles?slug=not-found-404"))
      return Response.json({ message: "Not found" }, { status: 404 });
    if (url.endsWith("articles?slug=bad-400"))
      return Response.json({ message: "Invalid query" }, { status: 400 });
    if (url.endsWith("articles?slug=wrong-entity-400"))
      return Response.json({ message: "Major not found" }, { status: 400 });
    if (url.endsWith("articles?slug=upstream-500"))
      return Response.json({ message: "Server error" }, { status: 500 });
    throw Error("Unexpected request: " + url);
  });

  assert.equal(await publishedDetail(true, MISSING_ID), null);
  assert.equal(await publishedDetail(true, "missing-slug"), null);
  assert.equal(await publishedDetail(false, MISSING_ID), null);
  assert.equal(await publishedDetail(true, "not-found-404"), null);
  await assert.rejects(() => publishedDetail(true, "bad-400"), { status: 400 });
  await assert.rejects(() => publishedDetail(true, "wrong-entity-400"), {
    status: 400,
  });
  await assert.rejects(() => publishedDetail(true, "upstream-500"), {
    status: 500,
  });
  assert.equal(UUID_RE.test(MISSING_ID), true);
  assert.equal(UUID_RE.test("not-a-uuid"), false);
  assert.equal(
    isNotFoundError({ status: 400, message: "Major not found" }, "Major not found"),
    true,
  );
  assert.equal(
    isNotFoundError({ status: 400, message: "Achievement not found" }, "Major not found"),
    false,
  );
  assert.equal(
    isNotFoundError({ status: 500, message: "Major not found" }, "Major not found"),
    false,
  );
});
