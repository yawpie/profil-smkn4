import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FALLBACK_INSTAGRAM_POSTS,
  INSTAGRAM_URL,
  loadInstagramFeed,
  resetInstagramFeedCache,
} from "./instagramFeed";

test("Returns unconfigured fallback posts when Meta credentials are absent", async () => {
  resetInstagramFeedCache();
  const res = await loadInstagramFeed({});
  assert.equal(res.status, "unconfigured");
  assert.equal(res.posts.length, 4);
  assert.deepEqual(res.posts, FALLBACK_INSTAGRAM_POSTS);
  assert.ok(res.posts.every((p) => p.imageUrl.startsWith("/images/portal/")));
});

test("Fetches, normalizes, sanitizes, and caches Meta Graph Instagram media", async (t) => {
  resetInstagramFeedCache();
  let fetchCalls = 0;

  t.mock.method(globalThis, "fetch", async () => {
    fetchCalls += 1;
    return Response.json({
      data: [
        {
          id: "101",
          caption: "Praktik pastry siswa kelas XI. #smkn4mtr #kuliner",
          media_type: "VIDEO",
          media_url: "https://cdninstagram.com/video.mp4",
          thumbnail_url: "https://scontent.cdninstagram.com/thumb.jpg",
          permalink: "https://www.instagram.com/p/ABC123/",
          timestamp: "2026-12-15T08:00:00+0000",
        },
        {
          id: "102",
          caption: "Kunjungan industri perhotelan #lombok",
          media_type: "CAROUSEL_ALBUM",
          media_url: "https://scontent.fbcdn.net/photo.jpg",
          permalink: "javascript:alert(1)",
          timestamp: "2026-12-14T08:00:00+0000",
        },
      ],
    });
  });

  const env = {
    META_IG_USER_ID: "17841400000000000",
    META_PAGE_ACCESS_TOKEN: "test-token",
  };

  const live = await loadInstagramFeed(env);
  assert.equal(live.status, "live");
  assert.equal(fetchCalls, 1);
  assert.equal(live.posts.length, 2);

  assert.equal(live.posts[0].format, "Reel");
  assert.equal(
    live.posts[0].imageUrl,
    "https://scontent.cdninstagram.com/thumb.jpg",
  );
  assert.equal(live.posts[0].title, "Praktik pastry siswa kelas XI");
  assert.equal(live.posts[0].permalink, "https://www.instagram.com/p/ABC123/");

  assert.equal(live.posts[1].format, "Carousel");
  assert.equal(live.posts[1].title, "Kunjungan industri perhotelan");
  assert.equal(live.posts[1].permalink, INSTAGRAM_URL);

  const cached = await loadInstagramFeed(env);
  assert.equal(cached.status, "cached");
  assert.equal(fetchCalls, 1);
  assert.deepEqual(cached.posts, live.posts);
});

test("Falls back gracefully when Meta Graph API request fails and cache is empty", async (t) => {
  resetInstagramFeedCache();
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Network unreachable");
  });

  const res = await loadInstagramFeed({
    META_IG_USER_ID: "17841400000000000",
    META_PAGE_ACCESS_TOKEN: "test-token",
  });

  assert.equal(res.status, "fallback");
  assert.deepEqual(res.posts, FALLBACK_INSTAGRAM_POSTS);
});
