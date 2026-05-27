import { Router, type IRouter } from "express";
import { sql, desc, eq, lte, gte } from "drizzle-orm";
import { db, leads, conversations } from "@workspace/db";
import { followUps, appointments, outreachMessages, activityLog } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats", async (_req, res): Promise<void> => {
  const now = new Date();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const [totals] = await db
    .select({
      totalLeads: sql<number>`count(*)::int`,
      newLeads: sql<number>`count(*) filter (where status = 'new')::int`,
      qualifiedLeads: sql<number>`count(*) filter (where status = 'qualified')::int`,
      hotLeads: sql<number>`count(*) filter (where status = 'hot_lead')::int`,
      closedWon: sql<number>`count(*) filter (where status = 'closed_won')::int`,
      closedLost: sql<number>`count(*) filter (where status = 'closed_lost')::int`,
      appointmentBooked: sql<number>`count(*) filter (where status = 'appointment_booked')::int`,
    })
    .from(leads);

  const [convCount] = await db
    .select({ totalConversations: sql<number>`count(*)::int` })
    .from(conversations);

  const [followUpsDueCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(followUps)
    .where(sql`status = 'pending' and due_date <= ${endOfToday}`);

  const [appointmentsCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(appointments)
    .where(eq(appointments.status, "scheduled"));

  const [outreachCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(outreachMessages);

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

  const recentActivity = await db
    .select({ log: activityLog, lead: leads })
    .from(activityLog)
    .leftJoin(leads, eq(activityLog.leadId, leads.id))
    .orderBy(desc(activityLog.createdAt))
    .limit(10);

  const total = totals?.totalLeads ?? 0;
  const won = totals?.closedWon ?? 0;
  const lost = totals?.closedLost ?? 0;
  const conversionRate = total > 0 ? Math.round((won / (won + lost || 1)) * 100) : 0;

  res.json({
    totalLeads: total,
    newLeads: totals?.newLeads ?? 0,
    qualifiedLeads: totals?.qualifiedLeads ?? 0,
    hotLeads: totals?.hotLeads ?? 0,
    closedWon: won,
    closedLost: lost,
    appointmentBooked: totals?.appointmentBooked ?? 0,
    totalConversations: convCount?.totalConversations ?? 0,
    followUpsDue: followUpsDueCount?.count ?? 0,
    appointmentsScheduled: appointmentsCount?.count ?? 0,
    outreachSent: outreachCount?.count ?? 0,
    conversionRate,
    leadsByStatus: statusCounts,
    recentLeads: recentLeads.map((l) => ({ ...l, conversationCount: 0 })),
    recentActivity: recentActivity.map(r => ({ ...r.log, lead: r.lead })),
  });
});

export default router;
