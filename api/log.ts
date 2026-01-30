import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const method = req.method || "GET";

  // -------------------------
  // GET: ดึงข้อมูลจาก Sheet
  // -------------------------
  if (method === "GET") {
    const secret = (req.query.secret as string) || "";

    if (secret !== process.env.PFM_SECRET) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const url = new URL(process.env.GSHET_WEBHOOK_URL as string);
      url.searchParams.set("secret", secret);

      const response = await fetch(url.toString(), { method: "GET" });
      const data = await response.json();

      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err) });
    }
  }

  // -------------------------
  // POST: ส่งข้อมูลไปเก็บใน Sheet
  // -------------------------
  if (method === "POST") {
    const { secret, event, value, note } = req.body || {};

    if (secret !== process.env.PFM_SECRET) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const response = await fetch(process.env.GSHET_WEBHOOK_URL as string, {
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
      return res.status(200).json({ ok: true, data });
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err) });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
