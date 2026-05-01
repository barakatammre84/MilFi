import { useLocation } from "wouter";

import {
  RoleAwareOnboardingFlow,
  type RoleAwareOnboardingProfile,
} from "@/components/role-aware-onboarding-flow";

export function OnboardingPage() {
  const [, setLocation] = useLocation();

  const handleComplete = (_profile: RoleAwareOnboardingProfile) => {
    // The dashboard's existing role-aware flow handles persistence; this
    // standalone page is the role-aware entry point that mirrors the mobile
    // OnboardingFlow. Once role data is persisted upstream, drop the user on
    // the dashboard so the rest of the app can take over.
    setLocation("/dashboard");
  };

  const handleSkip = () => {
    setLocation("/dashboard");
  };

  return (
    <RoleAwareOnboardingFlow
      onComplete={handleComplete}
      onSkip={handleSkip}
    />
  );
}
