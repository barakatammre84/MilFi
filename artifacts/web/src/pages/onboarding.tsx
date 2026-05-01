import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetUserProfile,
  useUpsertUserProfile,
  getGetUserProfileQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { isMilitaryRole } from "@workspace/shared";

import {
  RoleAwareOnboardingFlow,
  type RoleAwareOnboardingProfile,
} from "@/components/role-aware-onboarding-flow";
import { useToast } from "@/hooks/use-toast";

// Session flag set when the user has seen the role-aware onboarding flow at
// least once in the current Clerk session. The dashboard reads this so that
// users who skip onboarding without persisting a profile aren't pushed
// straight back into the flow on every visit.
export const ONBOARDING_VISITED_SESSION_KEY = "milfi_onboarding_visited";

function markOnboardingVisited() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ONBOARDING_VISITED_SESSION_KEY, "1");
  } catch {
    // sessionStorage can throw in private mode; the dashboard will fall back
    // to its empty state regardless.
  }
}

export function OnboardingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const {
    data: profile,
    isLoading: profileLoading,
    error: profileError,
  } = useGetUserProfile();
  const upsertProfile = useUpsertUserProfile();

  // Users who already have a saved profile/role shouldn't see onboarding again.
  const hasSavedProfile = !!profile && !profileError;

  useEffect(() => {
    if (hasSavedProfile) {
      setLocation("/dashboard");
    }
  }, [hasSavedProfile, setLocation]);

  const handleComplete = (selection: RoleAwareOnboardingProfile) => {
    const data: Parameters<typeof upsertProfile.mutate>[0]["data"] = {
      userRole: selection.role,
    };

    if (isMilitaryRole(selection.role)) {
      if (selection.rank) data.payGrade = selection.rank;
      if (Number.isFinite(selection.yearsOfService)) {
        data.yearsOfService = selection.yearsOfService;
      }
      if (selection.location) data.zipCode = selection.location;
      data.dependencyStatus = selection.hasDependents ? "with_children" : "single";
    }

    upsertProfile.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getGetUserProfileQueryKey(),
          });
          queryClient.invalidateQueries({
            queryKey: getGetDashboardSummaryQueryKey(),
          });
          // Belt-and-suspenders: even if the profile refetch is briefly stale
          // when the dashboard remounts, the session flag prevents the
          // dashboard from bouncing the user back into onboarding.
          markOnboardingVisited();
          setLocation("/dashboard");
        },
        onError: (error: unknown) => {
          const message =
            error instanceof Error
              ? error.message
              : "Could not save your profile. Please try again.";
          toast({
            title: "Couldn't save your profile",
            description: message,
            variant: "destructive",
          });
        },
      },
    );
  };

  const handleSkip = () => {
    // Skip doesn't persist anything, so we rely on the session flag to keep
    // the dashboard from immediately redirecting the user back here.
    markOnboardingVisited();
    setLocation("/dashboard");
  };

  if (profileLoading || hasSavedProfile) {
    return null;
  }

  return (
    <RoleAwareOnboardingFlow
      onComplete={handleComplete}
      onSkip={handleSkip}
      isSubmitting={upsertProfile.isPending}
    />
  );
}
