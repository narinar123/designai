import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const exportsTable = pgTable("exports", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  framework: text("framework").notNull().default("react"),
  code: text("code").notNull(),
  cssCode: text("css_code"),
  prompt: text("prompt"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertExportSchema = createInsertSchema(exportsTable).omit({ id: true, createdAt: true });
export type InsertExport = z.infer<typeof insertExportSchema>;
export type Export = typeof exportsTable.$inferSelect;
