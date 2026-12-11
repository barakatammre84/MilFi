/**
 * Sample household used by "Try with sample data", so anyone can see the
 * safe-to-spend home screen before connecting a bank. Made-up numbers.
 */
import type { PaySchedule, RecurringBill } from "./safeToSpend.js";

export interface SampleTransaction {
  id: string;
  merchant: string;
  category: string;
  amount: number;
}

export interface SampleGoal {
  name: string;
  saved: number;
  target: number;
}

export interface SampleMoneyProfile {
  label: string;
  balance: number;
  schedule: PaySchedule;
  bills: RecurringBill[];
  goalSetAside: number;
  cushion: number;
  goal: SampleGoal;
  yesterday: SampleTransaction[];
}

export const SAMPLE_MONEY: SampleMoneyProfile = {
  label: "Sample household, paid on the 1st and 15th",
  balance: 1_180,
  schedule: { kind: "semimonthly", days: [1, 15] },
  bills: [
    { name: "Rent", amount: 1_450, dueDay: 1 },
    { name: "Gym", amount: 30, dueDay: 5 },
    { name: "Phone", amount: 85, dueDay: 12 },
    { name: "Car insurance", amount: 142, dueDay: 13 },
    { name: "Streaming", amount: 16, dueDay: 14 },
    { name: "Electric", amount: 96, dueDay: 20 },
    { name: "Car payment", amount: 389, dueDay: 25 },
  ],
  goalSetAside: 50,
  cushion: 100,
  goal: { name: "Emergency fund", saved: 620, target: 1_000 },
  yesterday: [
    { id: "t1", merchant: "Grocery store", category: "Food", amount: 54.2 },
    { id: "t2", merchant: "Gas station", category: "Car", amount: 38 },
    { id: "t3", merchant: "Coffee shop", category: "Eating out", amount: 6.75 },
  ],
};
