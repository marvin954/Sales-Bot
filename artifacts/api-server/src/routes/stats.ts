import { Router, type IRouter } from "express";
import { sql, desc } from "drizzle-orm";
import { db, leads, conversations } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats", async (_req, res): Promise<void> => {
  const [totals] = await db
    .select({
      totalLeads: sql<number>`count(*)::int`,
      newLeads: sql<number>`count(*) filter (where status = 'new')::int`,
      qualifiedLeads: sql<number>`count(*) filter (where status = 'qualified')::int`,
      closedWon: sql<number>`count(*) filter (where status = 'closed_won')::int`,
      closedLost: sql<number>`count(*) filter (where status = 'closed_lost')::int`,
    })
    .from(leads);

  const [convCount] = await db
    .select({ totalConversations: sql<number>`count(*)::int` })
    .from(conversations);

  const statusCounts = await db
    .select({
      status: leads.status,
      count: sql<number>`count(*)::int`,
    })
    .from(leads)
    .groupBy(leads.status);

  const recentLeads = await db
    .select()
    .from(leads)
    .orderBy(desc(leads.createdAt))
    .limit(5);

  const total = totals?.totalLeads ?? 0;
  const won = totals?.closedWon ?? 0;
  const lost = totals?.closedLost ?? 0;
  const conversionRate = total > 0 ? Math.round((won / (won + lost || 1)) * 100) : 0;

  res.json({
    totalLeads: total,
    newLeads: totals?.newLeads ?? 0,
    qualifiedLeads: totals?.qualifiedLeads ?? 0,
    closedWon: won,
    closedLost: lost,
    totalConversations: convCount?.totalConversations ?? 0,
    conversionRate,
    leadsByStatus: statusCounts,
    recentLeads: recentLeads.map((l) => ({ ...l, conversationCount: 0 })),
  });
});

export default router;
