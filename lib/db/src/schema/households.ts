import { pgTable, text, serial, integer, timestamp, boolean, date, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { userProfilesTable } from "./userProfiles";

export const householdsTable = pgTable("households", {
  id: serial("id").primaryKey(),
  householdName: text("household_name"),
  createdByUserId: integer("created_by_user_id").references(() => userProfilesTable.id, { onDelete: "set null" }),
  planType: text("plan_type").notNull().default("free"),
  subscriptionStatus: text("subscription_status").notNull().default("free"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  deploymentModeActive: boolean("deployment_mode_active").notNull().default(false),
  deploymentStart: date("deployment_start"),
  deploymentEndEstimated: date("deployment_end_estimated"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHouseholdSchema = createInsertSchema(householdsTable).omit({ id: true, createdAt: true });
export type InsertHousehold = z.infer<typeof insertHouseholdSchema>;
export type Household = typeof householdsTable.$inferSelect;

export const householdInvitesTable = pgTable("household_invites", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull().references(() => householdsTable.id, { onDelete: "cascade" }),
  inviterUserId: integer("inviter_user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  inviteEmail: text("invite_email"),
  inviteToken: text("invite_token").notNull().unique(),
  role: text("role").notNull().default("spouse"),
  status: text("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  acceptedByUserId: integer("accepted_by_user_id").references(() => userProfilesTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHouseholdInviteSchema = createInsertSchema(householdInvitesTable).omit({ id: true, createdAt: true });
export type InsertHouseholdInvite = z.infer<typeof insertHouseholdInviteSchema>;
export type HouseholdInvite = typeof householdInvitesTable.$inferSelect;
