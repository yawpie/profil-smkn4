import type { NextApiRequest, NextApiResponse } from "next";

type HealthResponse = {
  status: "ready";
  revision: string;
};

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<HealthResponse | { error: string }>
) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    status: "ready",
    revision: process.env.APP_REVISION || "unknown",
  });
}
