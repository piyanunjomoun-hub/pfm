import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { secret, event, value, note } = req.body || {};

  // ตรวจสอบ secret
  if (secret !== process.env.PFM_SECRET) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const response = await fetch(process.env.GSHEET_WEBHOOK_URL as string, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        event,
        value,
        note,
        userAgent: req.headers["user-agent"],
      }),
    });

    const data = await response.json();

    return res.status(200).json({
      ok: true,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: String(err),
    });
  }
}
