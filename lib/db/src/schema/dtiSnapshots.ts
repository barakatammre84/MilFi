import { pgTable, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { userProfilesTable } from "./userProfiles";

export const dtiSnapshotsTable = pgTable("dti_snapshots", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  inputs: jsonb("inputs").notNull(),
  results: jsonb("results").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDtiSnapshotSchema = createInsertSchema(dtiSnapshotsTable).omit({ id: true, createdAt: true });
export type InsertDtiSnapshot = z.infer<typeof insertDtiSnapshotSchema>;
export type DtiSnapshot = typeof dtiSnapshotsTable.$inferSelect;
