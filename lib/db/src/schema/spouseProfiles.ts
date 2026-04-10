import { pgTable, text, serial, integer, timestamp, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { userProfilesTable } from "./userProfiles";

export const spouseProfilesTable = pgTable("spouse_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }).unique(),
  employmentStatus: text("employment_status"),
  monthlyIncome: decimal("monthly_income", { precision: 12, scale: 2 }).notNull().default("0"),
  incomeIsTaxable: boolean("income_is_taxable").notNull().default(true),
  careerField: text("career_field"),
  hasPortableCareer: boolean("has_portable_career"),
  monthsUnemployedAfterLastPcs: integer("months_unemployed_after_last_pcs"),
  partnerPayGrade: text("partner_pay_grade"),
  partnerBranch: text("partner_branch"),
  primaryConcern: text("primary_concern"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSpouseProfileSchema = createInsertSchema(spouseProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSpouseProfile = z.infer<typeof insertSpouseProfileSchema>;
export type SpouseProfile = typeof spouseProfilesTable.$inferSelect;
