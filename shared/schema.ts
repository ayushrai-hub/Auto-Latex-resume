import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  originalLatex: text("original_latex").notNull(),
  jobDescription: text("job_description").notNull(),
  alignedLatex: text("aligned_latex"),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  feedback: text("feedback"), // specific improvements made
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertResumeSchema = createInsertSchema(resumes).omit({
  id: true,
  alignedLatex: true,
  status: true,
  feedback: true,
  createdAt: true,
});

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
