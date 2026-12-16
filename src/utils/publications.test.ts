import assert from "node:assert/strict";
import { test } from "node:test";
import type { GetServerSidePropsContext } from "next";
import { isNotFoundError, UUID_RE } from "./apiClient";
import { isOutOfRangePage, pageNumber, pageRedirect } from "./portalList";
import {
  publicationProps,
  publishedDetail,
  publishedList,
} from "./publications";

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
    if (url.endsWith("articles?status=PUBLISHED&page=1&limit=10"))
      return Response.json({
        data: [{ articles_id: DRAFT_ID }, { articles_id: LIVE_ID }],
        hasMore: false,
      });
    if (url.endsWith("announcement?status=PUBLISHED&page=1&limit=10"))
      return Response.json({
        data: [{ id: DRAFT_ID, status: "DRAFT" }],
        hasMore: false,
      });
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
  const liveList = await publishedList(true, 1);
  assert.deepEqual(liveList.items, [article]);
  assert.equal(liveList.hasMore, false);
  assert.equal(liveList.total, 1);
  const emptyAnnouncements = await publishedList(false, 1);
  assert.deepEqual(emptyAnnouncements.items, []);
  assert.equal(emptyAnnouncements.hasMore, false);
  assert.equal(emptyAnnouncements.outOfRange, false);
  assert.deepEqual(await publishedDetail(true, LIVE_ID), article);
  assert.deepEqual(await publishedDetail(true, "kegiatan-live"), article);
  assert.equal(await publishedDetail(true, "hidden"), null);
  assert.equal(await publishedDetail(false, DRAFT_ID), null);
  assert.equal(await publishedDetail(false, "not-a-uuid"), null);
});

test("Server-filtered published contract skips detail fetches and reports exact bounds", async (t) => {
  const pubA = {
    articles_id: LIVE_ID,
    slug: "artikel-a",
    title: "A",
    content: "A",
    image_url: null,
    status: "PUBLISHED",
    published_date: "2026-05-01",
  };
  const pubB = {
    articles_id: "33333333-3333-4333-8333-333333333333",
    slug: "artikel-b",
    title: "B",
    content: "B",
    image_url: null,
    status: "PUBLISHED",
    published_date: "2026-05-01",
  };
  const calls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    calls.push(url);
    if (url.endsWith("articles?status=PUBLISHED&page=1&limit=2"))
      return Response.json({
        data: [pubB, pubA],
        total: 3,
        page: 1,
        pageSize: 2,
        hasMore: true,
      });
    if (url.endsWith("articles?status=PUBLISHED&page=3&limit=2"))
      return Response.json({
        data: [],
        total: 3,
        page: 3,
        pageSize: 2,
        hasMore: false,
      });
    throw Error("Unexpected request: " + url);
  });

  const p1 = await publishedList(true, 1, 2);
  assert.deepEqual(
    p1.items.map((x) => ("articles_id" in x ? x.articles_id : x.id)),
    [LIVE_ID, pubB.articles_id],
  );
  assert.equal(p1.hasMore, true);
  assert.equal(p1.total, 3);
  assert.equal(p1.outOfRange, false);
  assert.equal(calls.length, 1);

  const p3 = await publishedList(true, 3, 2);
  assert.deepEqual(p3.items, []);
  assert.equal(p3.hasMore, false);
  assert.equal(p3.outOfRange, true);
});

test("Legacy mixed draft/published fallback produces full stable pages without duplicates", async (t) => {
  const sameDate = "2026-06-01";
  const allAnnouncements = [
    { id: "00000000-0000-4000-8000-000000000001", title: "D1", content: "", date: sameDate, image_url: null, status: "DRAFT" },
    { id: "00000000-0000-4000-8000-000000000002", title: "P2", content: "", date: sameDate, image_url: null, status: "PUBLISHED" },
    { id: "00000000-0000-4000-8000-000000000003", title: "D2", content: "", date: sameDate, image_url: null, status: "DRAFT" },
    { id: "00000000-0000-4000-8000-000000000004", title: "P1", content: "", date: sameDate, image_url: null, status: "PUBLISHED" },
    { id: "00000000-0000-4000-8000-000000000005", title: "P3", content: "", date: "2026-05-01", image_url: null, status: "PUBLISHED" },
    { id: "00000000-0000-4000-8000-000000000006", title: "D3", content: "", date: "2026-05-01", image_url: null, status: "DRAFT" },
  ];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    const match = url.match(/announcement\?status=PUBLISHED&page=(\d+)&limit=2$/);
    if (!match) throw Error("Unexpected request: " + url);
    const p = Number(match[1]);
    const slice = allAnnouncements.slice((p - 1) * 2, p * 2);
    return Response.json({
      data: slice,
      total: allAnnouncements.length,
      page: p,
      pageSize: 2,
      hasMore: p * 2 < allAnnouncements.length,
    });
  });

  const p1 = await publishedList(false, 1, 2);
  const p2 = await publishedList(false, 2, 2);
  const p3 = await publishedList(false, 3, 2);
  assert.deepEqual(
    p1.items.map((x) => x.title),
    ["P2", "P1"],
  );
  assert.equal(p1.hasMore, true);
  assert.equal(p1.total, 3);
  assert.deepEqual(
    p2.items.map((x) => x.title),
    ["P3"],
  );
  assert.equal(p2.hasMore, false);
  assert.equal(p2.total, 3);
  assert.equal(p3.outOfRange, true);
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

test("Pagination helpers normalize invalid/first page, bound out-of-range, and preserve upstream 503", async (t) => {
  const ctx = (
    query: Record<string, string | string[]>,
    resolvedUrl: string,
  ) =>
    ({
      query,
      resolvedUrl,
      res: { statusCode: 200 },
    }) as unknown as GetServerSidePropsContext;

  assert.equal(pageNumber(ctx({}, "/artikel")), 1);
  assert.equal(pageNumber(ctx({ page: "2" }, "/artikel?page=2")), 2);
  assert.equal(pageNumber(ctx({ page: "0" }, "/artikel?page=0")), 1);
  assert.equal(pageNumber(ctx({ page: "abc" }, "/artikel?page=abc")), 1);
  assert.equal(pageNumber(ctx({ page: "02" }, "/artikel?page=02")), 1);

  assert.equal(pageRedirect(ctx({}, "/artikel")), null);
  assert.equal(pageRedirect(ctx({ page: "2" }, "/artikel?page=2")), null);
  assert.deepEqual(pageRedirect(ctx({ page: "1" }, "/artikel?page=1")), {
    redirect: { destination: "/artikel", statusCode: 301 },
  });
  assert.deepEqual(
    pageRedirect(
      ctx({ nama: "Budi", page: "0" }, "/daftar-guru?nama=Budi&page=0"),
    ),
    {
      redirect: { destination: "/daftar-guru?nama=Budi", statusCode: 301 },
    },
  );
  assert.deepEqual(
    pageRedirect(ctx({ page: "abc" }, "//evil.com?page=abc")),
    {
      redirect: { destination: "/evil.com", statusCode: 301 },
    },
  );

  assert.equal(isOutOfRangePage(1, { data: [], total: 0, pageSize: 6 }), false);
  assert.equal(isOutOfRangePage(2, { data: [], total: 0, pageSize: 6 }), true);
  assert.equal(isOutOfRangePage(2, { data: [], total: 6, pageSize: 6 }), true);
  assert.equal(
    isOutOfRangePage(2, { data: [{}], total: 12, pageSize: 6 }),
    false,
  );
  assert.equal(
    isOutOfRangePage(999, { data: [], total: 12, pageSize: 6 }),
    true,
  );

  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.endsWith("articles?status=PUBLISHED&page=999&limit=10"))
      return Response.json({
        data: [],
        total: 1,
        page: 999,
        pageSize: 10,
        hasMore: false,
      });
    if (url.endsWith("articles?status=PUBLISHED&page=2&limit=10"))
      return Response.json({ message: "Boom" }, { status: 500 });
    throw Error("Unexpected request: " + url);
  });

  const outOfRange = await publicationProps(true, false)(
    ctx({ page: "999" }, "/artikel?page=999"),
  );
  assert.deepEqual(outOfRange, { notFound: true });

  const errCtx = ctx({ page: "2" }, "/artikel?page=2");
  const errRes = await publicationProps(true, false)(errCtx);
  assert.equal(errCtx.res.statusCode, 503);
  assert.equal("notFound" in errRes, false);
});
