import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, leads } from "@workspace/db";
import { outreachMessages, activityLog, settings } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { z } from "zod";

const router: IRouter = Router();

async function getCompanySettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(settings);
  const map: Record<string, string> = {};
  for (const r of rows) {
    if (r.key && r.value) map[r.key] = r.value;
  }
  return map;
}

function buildCompanyContext(s: Record<string, string>): string {
  const name = s.company_name || "Our company";
  const offer = s.main_offer || "business services";
  const area = s.service_area || "local area";
  const industries = s.target_industries || "";
  const usps = s.unique_selling_points || "";
  const idealCustomer = s.ideal_customer || "";

  let ctx = `${name} provides: ${offer}. Service area: ${area}.`;
  if (usps) ctx += `\n\nKey differentiators: ${usps}`;
  if (industries) ctx += `\n\nBest-fit target industries: ${industries}`;
  if (idealCustomer) ctx += `\n\nIdeal customer: ${idealCustomer}`;
  return ctx;
}

router.post("/ai/lead-score/:leadId", async (req, res): Promise<void> => {
  const id = parseInt(req.params.leadId);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [lead] = await db.select().from(leads).where(eq(leads.id, id));
  if (!lead) { res.status(404).json({ error: "Lead not found" }); return; }

  const s = await getCompanySettings();
  const companyName = s.company_name || "our company";
  const companyContext = buildCompanyContext(s);

  const prompt = `You are a sales qualification expert. Score this lead from 0-100 based on how likely they are to become a customer of ${companyName}.

Company context:
${companyContext}

Lead info:
- Company: ${lead.company || "Unknown"}
- Industry: ${lead.industry || "Unknown"}
- City: ${lead.city || "Unknown"}
- Notes: ${lead.notes || "None"}
- Website: ${lead.website || "None"}

Score based on: industry fit, location fit, signals of urgency or need, how well they match the ideal customer profile.

Respond with ONLY valid JSON like: {"score": 75, "reason": "One sentence explanation"}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
    max_completion_tokens: 200,
  });

  let score = 50;
  let reason = "Scored by AI";
  try {
    const text = response.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    score = Math.min(100, Math.max(0, parseInt(parsed.score)));
    reason = parsed.reason || reason;
  } catch {}

  const [updated] = await db.update(leads).set({ leadScore: score, updatedAt: new Date() }).where(eq(leads.id, id)).returning();
  await db.insert(activityLog).values({ leadId: id, type: "ai_score", description: `AI scored lead ${score}/100: ${reason}` });

  res.json({ ...updated, scoreReason: reason });
});

router.post("/ai/outreach", async (req, res): Promise<void> => {
  const body = z.object({
    leadId: z.number().optional(),
    messageType: z.enum(["cold_email", "sms", "phone_script", "follow_up", "linkedin_dm"]),
    companyName: z.string().optional(),
    contactName: z.string().optional(),
    industry: z.string().optional(),
    notes: z.string().optional(),
  }).safeParse(req.body);

  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const { leadId, messageType, companyName, contactName, industry, notes } = body.data;

  const s = await getCompanySettings();
  const myCompanyName = s.company_name || "our company";
  const companyContext = buildCompanyContext(s);

  const typeLabels: Record<string, string> = {
    cold_email: "cold email",
    sms: "SMS text message (under 160 characters, conversational)",
    phone_script: "phone call script with opening, key points, and closing",
    follow_up: "follow-up message",
    linkedin_dm: "LinkedIn direct message (brief and professional)",
  };

  const prompt = `You are a top B2B sales copywriter for ${myCompanyName}. Write a ${typeLabels[messageType]}.

${companyContext}

Prospect info:
- Company: ${companyName || "the prospect's company"}
- Contact: ${contactName || "the decision maker"}
- Industry: ${industry || "business"}
- Notes: ${notes || "None"}

Tone: Professional, clear, confident — not spammy or pushy.
Include: a compliance reminder note at the end (e.g. "Note: Include opt-out language before sending").
${messageType === "cold_email" ? "Include a subject line on the first line formatted as 'Subject: ...' followed by a blank line then the email body." : ""}

Write ONLY the message content, nothing else.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
    max_completion_tokens: 600,
  });

  const generatedText = response.choices[0]?.message?.content ?? "";

  if (leadId) {
    await db.insert(outreachMessages).values({ leadId, messageType, body: generatedText });
    await db.insert(activityLog).values({ leadId, type: "outreach_generated", description: `Generated ${messageType} message` });
  }

  res.json({ messageType, body: generatedText });
});

router.post("/ai/objection", async (req, res): Promise<void> => {
  const body = z.object({ objection: z.string().min(1) }).safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: body.error.message }); return; }

  const s = await getCompanySettings();
  const myCompanyName = s.company_name || "our company";
  const companyContext = buildCompanyContext(s);

  const prompt = `You are an expert sales coach for ${myCompanyName}. A prospect said: "${body.data.objection}"

${companyContext}

Write a confident, empathetic, professional response that:
1. Acknowledges their concern
2. Reframes it positively
3. Highlights ${myCompanyName}'s relevant strengths
4. Ends with a low-pressure next step

Keep it under 150 words. Write ONLY the response.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
    max_completion_tokens: 300,
  });

  res.json({ reply: response.choices[0]?.message?.content ?? "" });
});

router.post("/leads/import-csv", async (req, res): Promise<void> => {
  const body = z.object({ csv: z.string() }).safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Expected {csv: string}" }); return; }

  const lines = body.data.csv.trim().split("\n");
  if (lines.length < 2) { res.status(400).json({ error: "CSV must have header row and at least one data row" }); return; }

  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g, "_").replace(/"/g, ""));
  const imported: unknown[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map(v => v.trim().replace(/^"|"$/g, ""));
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => { row[h] = values[idx] ?? ""; });

    if (!row.name && !row.contact_name) { errors.push(`Row ${i}: missing name`); continue; }
    if (!row.email) { errors.push(`Row ${i}: missing email`); continue; }

    try {
      const [lead] = await db.insert(leads).values({
        name: row.name || row.contact_name,
        email: row.email,
        company: row.company || row.business_name || undefined,
        phone: row.phone || undefined,
        website: row.website || undefined,
        industry: row.industry || undefined,
        city: row.city || undefined,
        leadSource: row.lead_source || "csv_import",
        notes: row.notes || undefined,
        status: "new",
      }).returning();
      imported.push(lead);
    } catch (e) {
      errors.push(`Row ${i}: ${String(e)}`);
    }
  }

  res.json({ imported: imported.length, errors });
});

export default router;
