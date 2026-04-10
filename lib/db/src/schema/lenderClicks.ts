import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { userProfilesTable } from "./userProfiles";

export const lenderClicksTable = pgTable("lender_clicks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => userProfilesTable.id, { onDelete: "set null" }),
  lenderName: text("lender_name").notNull(),
  clickedAt: timestamp("clicked_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertLenderClickSchema = createInsertSchema(lenderClicksTable).omit({ id: true, clickedAt: true });
export type InsertLenderClick = z.infer<typeof insertLenderClickSchema>;
export type LenderClick = typeof lenderClicksTable.$inferSelect;
