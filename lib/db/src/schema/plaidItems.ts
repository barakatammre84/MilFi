import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { userProfilesTable } from "./userProfiles";

export const plaidItemsTable = pgTable("plaid_items", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  accessToken: text("access_token").notNull(),
  itemId: text("item_id").notNull().unique(),
  institutionName: text("institution_name"),
  connectedAt: timestamp("connected_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PlaidItem = typeof plaidItemsTable.$inferSelect;
