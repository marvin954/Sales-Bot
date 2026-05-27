import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, leads } from "@workspace/db";
import { followUps, insertFollowUpSchema, updateFollowUpSchema } from "@workspace/db";

const router: IRouter = Router();

router.get("/follow-ups", async (_req, res): Promise<void> => {
  const rows = await db
    .select({ followUp: followUps, lead: leads })
    .from(followUps)
    .leftJoin(leads, eq(followUps.leadId, leads.id))
    .orderBy(followUps.dueDate);
  res.json(rows.map(r => ({ ...r.followUp, lead: r.lead })));
});

router.post("/follow-ups", async (req, res): Promise<void> => {
  const parsed = insertFollowUpSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [followUp] = await db.insert(followUps).values(parsed.data).returning();
  res.status(201).json(followUp);
});

router.patch("/follow-ups/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = updateFollowUpSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [followUp] = await db.update(followUps).set(parsed.data).where(eq(followUps.id, id)).returning();
  if (!followUp) { res.status(404).json({ error: "Follow-up not found" }); return; }
  res.json(followUp);
});

router.delete("/follow-ups/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [followUp] = await db.delete(followUps).where(eq(followUps.id, id)).returning();
  if (!followUp) { res.status(404).json({ error: "Follow-up not found" }); return; }
  res.sendStatus(204);
});

export default router;
