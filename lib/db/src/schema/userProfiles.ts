import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userProfilesTable = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  clerkId: text("clerk_id").notNull().unique(),
  branch: text("branch"),
  payGrade: text("pay_grade"),
  yearsOfService: integer("years_of_service"),
  dependencyStatus: text("dependency_status"),
  zipCode: text("zip_code"),
  subscriptionStatus: text("subscription_status").notNull().default("free"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  userRole: text("user_role").notNull().default("service_member"),
  householdId: integer("household_id"),
  sharePromptDismissed: text("share_prompt_dismissed"),
  /** When military status was confirmed. null = self-declared only. */
  militaryVerifiedAt: timestamp("military_verified_at", { withTimezone: true }),
  /** How it was confirmed: "va_check" | "document" | "invite". */
  militaryVerifiedVia: text("military_verified_via"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserProfileSchema = createInsertSchema(userProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfilesTable.$inferSelect;
