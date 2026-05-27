import { db } from "./index";
import {
  leads,
  campaigns,
  followUps,
  appointments,
  activityLog,
  settings,
} from "./schema";

async function seed() {
  console.log("Seeding database...");

  await db.delete(activityLog);
  await db.delete(appointments);
  await db.delete(followUps);
  await db.delete(campaigns);
  await db.delete(leads);
  await db.delete(settings);

  const now = new Date();
  const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now); nextWeek.setDate(nextWeek.getDate() + 7);
  const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
  const twoDaysAgo = new Date(now); twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

  const seedLeads = await db.insert(leads).values([
    {
      name: "Maria Santos",
      email: "maria@sunshinepharmacy.com",
      company: "Sunshine Pharmacy",
      phone: "(305) 555-0101",
      website: "https://sunshinepharmacy.com",
      industry: "Pharmacy",
      city: "Miami",
      leadSource: "Google Maps",
      leadScore: 88,
      status: "hot_lead",
      notes: "Independent pharmacy, 2 locations, currently using a slow courier that misses deadlines. Very interested in same-day medical delivery.",
      lastContacted: twoDaysAgo,
      nextFollowUp: tomorrow,
    },
    {
      name: "Dr. James Okafor",
      email: "jokafor@fllmedical.com",
      company: "Fort Lauderdale Medical Clinic",
      phone: "(954) 555-0202",
      website: "https://fllmedical.com",
      industry: "Medical Clinic",
      city: "Fort Lauderdale",
      leadSource: "Referral",
      leadScore: 91,
      status: "appointment_booked",
      notes: "Primary care clinic with high lab specimen volume. Needs STAT courier daily. Appointment booked for discovery call.",
      lastContacted: yesterday,
      nextFollowUp: tomorrow,
    },
    {
      name: "Carlos Mendez",
      email: "cmendez@autopartspro.com",
      company: "Auto Parts Pro",
      phone: "(954) 555-0303",
      website: "https://autopartspro.com",
      industry: "Auto Parts",
      city: "Pompano Beach",
      leadSource: "Cold Outreach",
      leadScore: 72,
      status: "contacted",
      notes: "Wholesale auto parts distributor. Ships to garages across Broward. Interested in same-day delivery for urgent orders.",
      lastContacted: twoDaysAgo,
      nextFollowUp: nextWeek,
    },
    {
      name: "Jennifer Walsh",
      email: "jwalsh@walshlaw.com",
      company: "Walsh & Associates Law Firm",
      phone: "(954) 555-0404",
      website: "https://walshlaw.com",
      industry: "Law Firm",
      city: "Coral Springs",
      leadSource: "LinkedIn",
      leadScore: 65,
      status: "qualified",
      notes: "Mid-size litigation firm. Needs reliable courier for time-sensitive court filings and document delivery.",
      lastContacted: yesterday,
      nextFollowUp: nextWeek,
    },
    {
      name: "Tony Reeves",
      email: "tony@hollywoodstorage.com",
      company: "Hollywood Warehouse & Storage",
      phone: "(954) 555-0505",
      website: "https://hollywoodstorage.com",
      industry: "Warehouse",
      city: "Hollywood",
      leadSource: "Trade Show",
      leadScore: 79,
      status: "interested",
      notes: "3PL warehouse fulfilling e-commerce orders. Looking for last-mile delivery partner in Broward. High volume potential.",
      lastContacted: twoDaysAgo,
      nextFollowUp: tomorrow,
    },
    {
      name: "Sophie Laurent",
      email: "sophie@bocafleurs.com",
      company: "Boca Fleurs Florist",
      phone: "(561) 555-0606",
      website: "https://bocafleurs.com",
      industry: "Florist",
      city: "Boca Raton",
      leadSource: "Instagram",
      leadScore: 61,
      status: "new",
      notes: "Upscale florist doing wedding and event deliveries. Peak demand on weekends and holidays. Exploring dedicated courier.",
      nextFollowUp: nextWeek,
    },
  ]).returning();

  const [pharmacy, clinic, autoParts, lawFirm, warehouse, florist] = seedLeads;

  await db.insert(campaigns).values([
    {
      name: "Medical & Pharmacy Outreach Q3",
      targetIndustry: "Medical / Pharmacy",
      messageType: "email",
      subjectLine: "Same-day medical courier for your clinic — ODD Drivers",
      messageBody: "Hi {{name}},\n\nI noticed {{company}} handles time-sensitive medical deliveries. ODD Drivers offers 24/7 same-day courier service across South Florida — HIPAA-aware handling, real-time tracking, and insured drivers.\n\nWould you have 15 minutes this week to explore if we're a fit?\n\nBest,\n[Your Name]\nODD Drivers",
      followUpSchedule: "3 days, 7 days, 14 days",
      status: "active",
    },
    {
      name: "Law Firm Document Courier",
      targetIndustry: "Law Firm",
      messageType: "cold_email",
      subjectLine: "Reliable court filing courier — ODD Drivers South Florida",
      messageBody: "Hi {{name}},\n\nTime-sensitive filings deserve a courier you can count on. ODD Drivers provides same-day document delivery to courthouses, opposing counsel, and clients across Miami-Dade, Broward, and Palm Beach.\n\nLet's schedule a quick call to discuss your needs.\n\nBest,\n[Your Name]",
      followUpSchedule: "5 days, 10 days",
      status: "draft",
    },
    {
      name: "E-Commerce Last Mile - Warehouse",
      targetIndustry: "Warehouse / 3PL",
      messageType: "phone_script",
      subjectLine: null,
      messageBody: "Opening: 'Hi, this is [Name] from ODD Drivers — we help South Florida warehouses with same-day last-mile delivery. Is this a good time?'\n\nKey points:\n- Same-day delivery across tri-county area\n- Real-time tracking for your customers\n- Flexible pricing — per route or monthly contract\n\nClose: 'Could we schedule a 20-minute call this week to see if it's a fit?'",
      followUpSchedule: "7 days",
      status: "active",
    },
  ]);

  await db.insert(followUps).values([
    {
      leadId: pharmacy.id,
      recommendedMessage: "Follow up on the same-day medical delivery proposal. Mention our STAT courier option and ask if they've had any recent missed deadlines with their current provider.",
      dueDate: tomorrow,
      priority: "high",
      status: "pending",
    },
    {
      leadId: warehouse.id,
      recommendedMessage: "Check in on last-mile delivery interest. Share case study of similar warehouse client. Offer a 2-week trial.",
      dueDate: tomorrow,
      priority: "high",
      status: "pending",
    },
    {
      leadId: autoParts.id,
      recommendedMessage: "Follow up after initial contact. Ask about their peak hours and most common delivery zones. Propose a pilot route.",
      dueDate: nextWeek,
      priority: "medium",
      status: "pending",
    },
    {
      leadId: lawFirm.id,
      recommendedMessage: "Send follow-up with pricing sheet for document courier service. Reference the time they mentioned urgent filings.",
      dueDate: nextWeek,
      priority: "medium",
      status: "pending",
    },
    {
      leadId: florist.id,
      recommendedMessage: "Initial outreach. Mention weekend/holiday courier availability and event delivery specialization.",
      dueDate: nextWeek,
      priority: "low",
      status: "pending",
    },
  ]);

  const apptDate = new Date(now); apptDate.setDate(apptDate.getDate() + 2); apptDate.setHours(10, 0, 0, 0);
  const apptDate2 = new Date(now); apptDate2.setDate(apptDate2.getDate() + 5); apptDate2.setHours(14, 0, 0, 0);

  await db.insert(appointments).values([
    {
      leadId: clinic.id,
      scheduledAt: apptDate,
      meetingType: "video_call",
      notes: "Discovery call with Dr. Okafor to discuss STAT specimen courier needs. Confirm daily pickup times and volume.",
      status: "scheduled",
    },
    {
      leadId: pharmacy.id,
      scheduledAt: apptDate2,
      meetingType: "in_person",
      notes: "On-site visit to Sunshine Pharmacy main location. Bring rate sheet and service agreement.",
      status: "scheduled",
    },
  ]);

  await db.insert(activityLog).values([
    { leadId: clinic.id, type: "appointment_booked", description: "Appointment booked: video call discovery session" },
    { leadId: pharmacy.id, type: "status_change", description: "Status updated to Hot Lead after follow-up call" },
    { leadId: pharmacy.id, type: "ai_score", description: "AI scored lead 88/100: Pharmacy with urgent delivery needs in Miami" },
    { leadId: autoParts.id, type: "outreach_sent", description: "Cold email sent via Auto Parts Pro campaign" },
    { leadId: warehouse.id, type: "status_change", description: "Status updated to Interested after phone call" },
    { leadId: lawFirm.id, type: "ai_score", description: "AI scored lead 65/100: Law firm in Coral Springs, good fit for document courier" },
    { leadId: florist.id, type: "lead_created", description: "New lead added from Instagram DM" },
    { leadId: clinic.id, type: "outreach_sent", description: "Follow-up email sent with pricing proposal" },
  ]);

  await db.insert(settings).values([
    { key: "company_name", value: "ODD Drivers" },
    { key: "company_phone", value: "(305) 555-0000" },
    { key: "company_email", value: "sales@odddrivers.com" },
    { key: "company_website", value: "https://odddrivers.com" },
    { key: "service_area", value: "Miami-Dade, Broward, Palm Beach" },
    { key: "main_offer", value: "24/7 same-day courier, medical delivery, cargo delivery, and business logistics across South Florida" },
    { key: "target_industries", value: "Pharmacies, medical clinics, labs, hospitals, law firms, auto parts stores, construction companies, warehouses, florists, print shops, retail stores" },
    { key: "unique_selling_points", value: "24/7 availability, same-day delivery, HIPAA-aware medical handling, insured drivers, real-time GPS tracking, fast business onboarding, no long-term contracts" },
    { key: "ideal_customer", value: "Small to mid-size businesses in South Florida that need reliable, time-sensitive delivery and are frustrated with slow or unreliable couriers" },
    { key: "ai_system_prompt", value: "" },
  ]);

  console.log("✅ Seeded:", seedLeads.length, "leads, 3 campaigns, 5 follow-ups, 2 appointments, 8 activity logs, 6 settings");
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
