import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { settings } from "@workspace/db";
import { z } from "zod";

const router: IRouter = Router();

router.get("/settings", async (_req, res): Promise<void> => {
  const rows = await db.select().from(settings);
  const obj: Record<string, string> = {};
  for (const r of rows) {
    if (r.key && r.value !== null && r.value !== undefined) obj[r.key] = r.value;
  }
  res.json(obj);
});

router.post("/settings", async (req, res): Promise<void> => {
  const body = z.record(z.string(), z.string()).safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }
  for (const [key, value] of Object.entries(body.data)) {
    await db
      .insert(settings)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
  }
  res.json({ ok: true });
});

export default router;
