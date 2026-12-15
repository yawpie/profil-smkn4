import type { NextApiRequest, NextApiResponse } from "next";
import type { ArticleApi, ArticlesApiEnvelope } from "@/types/Article";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ data: ArticleApi[] } | { message: string }>
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ message: "Method not allowed" });
    return;
  }

  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) {
    res.status(200).json({ data: [] });
    return;
  }

  try {
    const listRes = await fetch(`${base}/articles?page=1&limit=10`, {
      headers: { Accept: "application/json" },
    });
    if (!listRes.ok) {
      res.status(200).json({ data: [] });
      return;
    }

    const envelope = (await listRes.json()) as Partial<ArticlesApiEnvelope>;
    const items = Array.isArray(envelope.data) ? envelope.data : [];

    // Backend list omits `status`; verify each item via `?id=` on the server so DRAFT articles never leak.
    const checked = await Promise.all(
      items.map(async (item): Promise<ArticleApi | null> => {
        if (item.status) {
          return item.status === "PUBLISHED" ? item : null;
        }
        try {
          const detailRes = await fetch(
            `${base}/articles?id=${encodeURIComponent(item.articles_id)}`,
            { headers: { Accept: "application/json" } }
          );
          if (!detailRes.ok) return null;
          const detail = (await detailRes.json()) as Partial<ArticleApi>;
          return detail.status === "PUBLISHED" ? { ...item, status: "PUBLISHED" } : null;
        } catch {
          return null;
        }
      })
    );

    const published = checked
      .filter((item): item is ArticleApi => item !== null)
      .sort((a, b) => {
        const timeA = a.published_date ? new Date(a.published_date).getTime() : 0;
        const timeB = b.published_date ? new Date(b.published_date).getTime() : 0;
        return timeB - timeA;
      });

    res.status(200).json({ data: published });
  } catch {
    res.status(200).json({ data: [] });
  }
}
