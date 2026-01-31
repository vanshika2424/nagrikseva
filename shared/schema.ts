export * from "./models/auth";
export * from "./models/chat";

import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  userId: text("user_id"), // Can be linked to auth user
  description: text("description").notNull(),
  category: text("category").notNull(), // Waste, Water, Air, Transport, Energy
  location: text("location").notNull(),
  status: text("status").notNull().default("Reported"), // Reported, Forwarded, In Progress, Resolved
  authority: text("authority"),
  imageUrl: text("image_url"),
  aiGuidance: text("ai_guidance"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

// Types for AI Analysis
export type IssueCategory = "Waste" | "Water" | "Air" | "Transport" | "Energy" | "Other";

export interface AIAnalysisResponse {
  category: IssueCategory;
  guidance: string;
  authority: string;
}
