import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { userProfilesTable } from "./userProfiles";

/**
 * Military status documents waiting for a person to review them by hand.
 * The files are deleted (set to null) as soon as they are reviewed, and
 * after 30 days if nobody reviews them.
 */
export const militaryVerificationsTable = pgTable("military_verifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  /** "orders_or_les" (serving) or "dd214" (veteran). */
  kind: text("kind").notNull(),
  documentMime: text("document_mime"),
  documentBase64: text("document_base64"),
  photoIdMime: text("photo_id_mime"),
  photoIdBase64: text("photo_id_base64"),
  /** "pending" | "approved" | "denied" | "expired" */
  status: text("status").notNull().default("pending"),
  reviewNote: text("review_note"),
  reviewedBy: text("reviewed_by"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MilitaryVerification = typeof militaryVerificationsTable.$inferSelect;
