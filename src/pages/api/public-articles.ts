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
  try {
    const { items } = await publishedList(true, 1);
    return res.status(200).json({ data: items });
  } catch {
    return res.status(503).json({ message: "Artikel gagal dimuat." });
  }
}
