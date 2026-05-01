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
