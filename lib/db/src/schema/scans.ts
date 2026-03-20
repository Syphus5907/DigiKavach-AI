import { pgTable, serial, text, integer, real, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scansTable = pgTable("scans", {
  id: serial("id").primaryKey(),
  inputType: text("input_type").notNull(),
  content: text("content").notNull(),
  riskScore: real("risk_score").notNull(),
  trustScore: real("trust_score").notNull(),
  threatLevel: text("threat_level").notNull(),
  scamCategory: text("scam_category").notNull(),
  confidence: real("confidence").notNull(),
  redFlags: jsonb("red_flags").notNull().default([]),
  aiExplanation: text("ai_explanation").notNull(),
  simpleExplanation: text("simple_explanation").notNull(),
  safetyRecommendation: text("safety_recommendation").notNull(),
  safeAlternative: text("safe_alternative"),
  analysisTime: real("analysis_time").notNull(),
  pipeline: jsonb("pipeline").notNull().default([]),
  reasoningTree: jsonb("reasoning_tree").notNull().default([]),
  scamSimulation: jsonb("scam_simulation"),
  googleSafeBrowsingResult: text("google_safe_browsing_result"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertScanSchema = createInsertSchema(scansTable).omit({ id: true, createdAt: true });
export type InsertScan = z.infer<typeof insertScanSchema>;
export type Scan = typeof scansTable.$inferSelect;
