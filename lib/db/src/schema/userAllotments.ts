import { pgTable, text, serial, integer, timestamp, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { userProfilesTable } from "./userProfiles";

export const userAllotmentsTable = pgTable("user_allotments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  recipient: text("recipient").notNull(),
  type: text("type").notNull(),
  dateStarted: text("date_started"),
  isActive: boolean("is_active").notNull().default(true),
  flaggedPredatory: boolean("flagged_predatory").notNull().default(false),
  flaggedOrphaned: boolean("flagged_orphaned").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserAllotmentSchema = createInsertSchema(userAllotmentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserAllotment = z.infer<typeof insertUserAllotmentSchema>;
export type UserAllotment = typeof userAllotmentsTable.$inferSelect;
