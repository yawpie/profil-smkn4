import type { NextApiRequest, NextApiResponse } from "next";
import {
  loadInstagramFeed,
  type InstagramFeedResponse,
} from "@/utils/instagramFeed";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<InstagramFeedResponse | { message: string }>,
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method not allowed" });
  }

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=900, stale-while-revalidate=3600",
  );

  const payload = await loadInstagramFeed();
  return res.status(200).json(payload);
}
