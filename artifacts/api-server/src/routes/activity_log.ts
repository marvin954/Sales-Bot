import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, leads } from "@workspace/db";
import { activityLog } from "@workspace/db";
import { z } from "zod";

const router: IRouter = Router();

router.get("/activity-log", async (req, res): Promise<void> => {
  const limit = parseInt(req.query.limit as string) || 20;
  const rows = await db
    .select({ log: activityLog, lead: leads })
    .from(activityLog)
    .leftJoin(leads, eq(activityLog.leadId, leads.id))
    .orderBy(desc(activityLog.createdAt))
    .limit(limit);
  res.json(rows.map(r => ({ ...r.log, lead: r.lead })));
});

router.post("/activity-log", async (req, res): Promise<void> => {
  const body = z.object({
    leadId: z.number().optional(),
    type: z.string(),
    description: z.string(),
  }).safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }
  const [entry] = await db.insert(activityLog).values(body.data).returning();
  res.status(201).json(entry);
});

export default router;
