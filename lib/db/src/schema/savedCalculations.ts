import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { userProfilesTable } from "./userProfiles";

export const savedCalculationsTable = pgTable("saved_calculations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  label: text("label").notNull(),
  inputs: jsonb("inputs").notNull(),
  results: jsonb("results").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSavedCalculationSchema = createInsertSchema(savedCalculationsTable).omit({ id: true, createdAt: true });
export type InsertSavedCalculation = z.infer<typeof insertSavedCalculationSchema>;
export type SavedCalculation = typeof savedCalculationsTable.$inferSelect;
