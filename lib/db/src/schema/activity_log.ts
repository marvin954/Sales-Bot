import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { leads } from "./leads";

export const activityLog = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id, { onDelete: "set null" }),
  type: text("type").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ActivityLog = typeof activityLog.$inferSelect;
