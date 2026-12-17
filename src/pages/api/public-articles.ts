import type { NextApiRequest, NextApiResponse } from "next";
import { publishedList } from "@/utils/publications";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method not allowed" });
  }
  const rawPage = Array.isArray(req.query.page)
    ? req.query.page[0]
    : req.query.page;
  const parsed = rawPage === undefined ? 1 : Number(rawPage);
  const page = Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
  try {
    const { items, hasMore, total, pageSize } = await publishedList(true, page);
    return res.status(200).json({ data: items, page, pageSize, total, hasMore });
  } catch {
    return res.status(503).json({ message: "Artikel gagal dimuat." });
  }
}
