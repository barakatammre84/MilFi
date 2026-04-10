import { pgTable, text, serial, integer, timestamp, numeric, boolean } from "drizzle-orm/pg-core";
import { userProfilesTable } from "./userProfiles";

export const plaidLiabilitiesTable = pgTable("plaid_liabilities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  name: text("name").notNull(),
  institution: text("institution"),
  balance: numeric("balance", { precision: 12, scale: 2 }),
  minimumPayment: numeric("minimum_payment", { precision: 12, scale: 2 }),
  apr: numeric("apr", { precision: 6, scale: 4 }),
  isScraEligible: boolean("is_scra_eligible").notNull().default(false),
  scraConfirmedByUser: boolean("scra_confirmed_by_user").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type PlaidLiability = typeof plaidLiabilitiesTable.$inferSelect;
