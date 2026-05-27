import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, leads } from "@workspace/db";
import { appointments, insertAppointmentSchema, updateAppointmentSchema } from "@workspace/db";

const router: IRouter = Router();

router.get("/appointments", async (_req, res): Promise<void> => {
  const rows = await db
    .select({ appointment: appointments, lead: leads })
    .from(appointments)
    .leftJoin(leads, eq(appointments.leadId, leads.id))
    .orderBy(appointments.scheduledAt);
  res.json(rows.map(r => ({ ...r.appointment, lead: r.lead })));
});

router.post("/appointments", async (req, res): Promise<void> => {
  const parsed = insertAppointmentSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [appointment] = await db.insert(appointments).values(parsed.data).returning();
  res.status(201).json(appointment);
});

router.patch("/appointments/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = updateAppointmentSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [appointment] = await db.update(appointments).set(parsed.data).where(eq(appointments.id, id)).returning();
  if (!appointment) { res.status(404).json({ error: "Appointment not found" }); return; }
  res.json(appointment);
});

router.delete("/appointments/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [appointment] = await db.delete(appointments).where(eq(appointments.id, id)).returning();
  if (!appointment) { res.status(404).json({ error: "Appointment not found" }); return; }
  res.sendStatus(204);
});

export default router;
