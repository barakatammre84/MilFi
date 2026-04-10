import { pgTable, text, serial, integer, timestamp, boolean, decimal, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { userProfilesTable } from "./userProfiles";
import { householdsTable } from "./households";

export const deploymentRecordsTable = pgTable("deployment_records", {
  id: serial("id").primaryKey(),
  householdId: integer("household_id").notNull().references(() => householdsTable.id, { onDelete: "cascade" }),
  serviceMemberUserId: integer("service_member_user_id").notNull().references(() => userProfilesTable.id, { onDelete: "cascade" }),
  deploymentStart: date("deployment_start").notNull(),
  deploymentEndEstimated: date("deployment_end_estimated"),
  deploymentEndActual: date("deployment_end_actual"),
  locationType: text("location_type").notNull().default("conus"),
  spouseFinanceManager: boolean("spouse_finance_manager").notNull().default(false),
  monthlyBudget: decimal("monthly_budget", { precision: 12, scale: 2 }),
  savingsGoal: decimal("savings_goal", { precision: 12, scale: 2 }),
  activatedBy: text("activated_by").notNull().default("service_member"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDeploymentRecordSchema = createInsertSchema(deploymentRecordsTable).omit({ id: true, createdAt: true });
export type InsertDeploymentRecord = z.infer<typeof insertDeploymentRecordSchema>;
export type DeploymentRecord = typeof deploymentRecordsTable.$inferSelect;
