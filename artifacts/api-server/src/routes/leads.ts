import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, leads, conversations } from "@workspace/db";
import {
  CreateLeadBody,
  GetLeadParams,
  UpdateLeadParams,
  UpdateLeadBody,
  DeleteLeadParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/leads", async (_req, res): Promise<void> => {
  const rows = await db.select().from(leads).orderBy(leads.createdAt);
  const convCounts = await db
    .select({ leadId: conversations.leadId, count: sql<number>`count(*)::int` })
    .from(conversations)
    .groupBy(conversations.leadId);
  const countMap = new Map(convCounts.map((r) => [r.leadId, r.count]));
  const result = rows.map((l) => ({ ...l, conversationCount: countMap.get(l.id) ?? 0 }));
  res.json(result);
});

router.post("/leads", async (req, res): Promise<void> => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lead] = await db.insert(leads).values(parsed.data).returning();
  res.status(201).json({ ...lead, conversationCount: 0 });
});

router.get("/leads/:id", async (req, res): Promise<void> => {
  const params = GetLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [lead] = await db.select().from(leads).where(eq(leads.id, params.data.id));
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  const convs = await db
    .select()
    .from(conversations)
    .where(eq(conversations.leadId, lead.id))
    .orderBy(conversations.createdAt);
  res.json({ ...lead, conversationCount: convs.length, conversations: convs });
});

router.patch("/leads/:id", async (req, res): Promise<void> => {
  const params = UpdateLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lead] = await db
    .update(leads)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(leads.id, params.data.id))
    .returning();
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(conversations)
    .where(eq(conversations.leadId, lead.id));
  res.json({ ...lead, conversationCount: countRow?.count ?? 0 });
});

router.delete("/leads/:id", async (req, res): Promise<void> => {
  const params = DeleteLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [lead] = await db.delete(leads).where(eq(leads.id, params.data.id)).returning();
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/leads/:id/conversations", async (req, res): Promise<void> => {
  const params = GetLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [lead] = await db.select().from(leads).where(eq(leads.id, params.data.id));
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }
  const title = `Conversation with ${lead.name}`;
  const [conv] = await db
    .insert(conversations)
    .values({ title, leadId: lead.id })
    .returning();
  res.status(201).json(conv);
});

export default router;
