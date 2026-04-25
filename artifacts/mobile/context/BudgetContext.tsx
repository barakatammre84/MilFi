import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

import type { UserRole } from "@/constants/userRoles";

export type { UserRole };

export interface BudgetItem {
  id: string;
  category: string;
  label: string;
  amount: number;
  isRecurring: boolean;
  date: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: "monthly" | "yearly";
  nextBillDate: string;
  category: string;
  isActive: boolean;
}

export interface UserProfile {
  rank: string;
  yearsOfService: number;
  location: string;
  hasDependents: boolean;
  role?: UserRole;
}

interface BudgetContextType {
  expenses: BudgetItem[];
  subscriptions: Subscription[];
  profile: UserProfile | null;
  addExpense: (item: Omit<BudgetItem, "id">) => void;
  removeExpense: (id: string) => void;
  addSubscription: (sub: Omit<Subscription, "id">) => void;
  removeSubscription: (id: string) => void;
  toggleSubscription: (id: string) => void;
  updateProfile: (profile: UserProfile) => void;
  isLoading: boolean;
  isPro: boolean;
  setIsPro: (value: boolean) => void;
  loadError: string | null;
  retryLoad: () => void;
  hasOnboarded: boolean;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
}

const BudgetContext = createContext<BudgetContextType | null>(null);

const STORAGE_KEYS = {
  expenses: "@milfi_expenses",
  subscriptions: "@milfi_subscriptions",
  profile: "@milfi_profile",
  isPro: "@milfi_is_pro",
  hasOnboarded: "@milfi_has_onboarded",
};

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<BudgetItem[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isPro, setIsProState] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [expData, subData, profData, proData, onboardedData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.expenses),
        AsyncStorage.getItem(STORAGE_KEYS.subscriptions),
        AsyncStorage.getItem(STORAGE_KEYS.profile),
        AsyncStorage.getItem(STORAGE_KEYS.isPro),
        AsyncStorage.getItem(STORAGE_KEYS.hasOnboarded),
      ]);
      if (expData) setExpenses(JSON.parse(expData));
      if (subData) setSubscriptions(JSON.parse(subData));
      if (profData) setProfile(JSON.parse(profData));
      if (proData) setIsProState(JSON.parse(proData));
      if (onboardedData) {
        setHasOnboarded(JSON.parse(onboardedData));
      } else if (profData) {
        setHasOnboarded(true);
        await AsyncStorage.setItem(STORAGE_KEYS.hasOnboarded, JSON.stringify(true));
      } else {
        setHasOnboarded(false);
      }
    } catch (err) {
      setLoadError("Could not load your saved data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveExpenses = async (items: BudgetItem[]) => {
    await AsyncStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(items));
  };

  const saveSubscriptions = async (items: Subscription[]) => {
    await AsyncStorage.setItem(STORAGE_KEYS.subscriptions, JSON.stringify(items));
  };

  const addExpense = useCallback((item: Omit<BudgetItem, "id">) => {
    const newItem: BudgetItem = {
      ...item,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    setExpenses((prev) => {
      const updated = [newItem, ...prev];
      saveExpenses(updated);
      return updated;
    });
  }, []);

  const removeExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      saveExpenses(updated);
      return updated;
    });
  }, []);

  const addSubscription = useCallback((sub: Omit<Subscription, "id">) => {
    const newSub: Subscription = {
      ...sub,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    setSubscriptions((prev) => {
      const updated = [newSub, ...prev];
      saveSubscriptions(updated);
      return updated;
    });
  }, []);

  const removeSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      saveSubscriptions(updated);
      return updated;
    });
  }, []);

  const toggleSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => {
      const updated = prev.map((s) =>
        s.id === id ? { ...s, isActive: !s.isActive } : s
      );
      saveSubscriptions(updated);
      return updated;
    });
  }, []);

  const updateProfile = useCallback(async (newProfile: UserProfile) => {
    setProfile(newProfile);
    await AsyncStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(newProfile));
  }, []);

  const setIsPro = useCallback(async (value: boolean) => {
    setIsProState(value);
    await AsyncStorage.setItem(STORAGE_KEYS.isPro, JSON.stringify(value));
  }, []);

  const completeOnboarding = useCallback(async () => {
    setHasOnboarded(true);
    await AsyncStorage.setItem(STORAGE_KEYS.hasOnboarded, JSON.stringify(true));
  }, []);

  const resetOnboarding = useCallback(async () => {
    setHasOnboarded(false);
    await AsyncStorage.removeItem(STORAGE_KEYS.hasOnboarded);
  }, []);

  return (
    <BudgetContext.Provider
      value={{
        expenses,
        subscriptions,
        profile,
        addExpense,
        removeExpense,
        addSubscription,
        removeSubscription,
        toggleSubscription,
        updateProfile,
        isLoading,
        isPro,
        setIsPro,
        loadError,
        retryLoad: loadData,
        hasOnboarded,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error("useBudget must be used within a BudgetProvider");
  }
  return context;
}
