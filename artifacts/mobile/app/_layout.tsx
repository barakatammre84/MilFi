import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { ClerkLoaded, ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@/lib/clerkTokenCache";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  getGetUserProfileQueryKey,
  setAuthTokenGetter,
  useGetUserProfile,
} from "@workspace/api-client-react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { GlassBackground } from "@/components/Glass";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { OfflineBanner } from "@/components/OfflineBanner";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { BudgetProvider, useBudget } from "@/context/BudgetContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { setPlaidAuthTokenGetter } from "@/lib/api";
import { configureApiClient } from "@/lib/apiClientSetup";

SplashScreen.preventAutoHideAsync();

configureApiClient();

const queryClient = new QueryClient();

const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

function AuthTokenBridge() {
  const { getToken } = useAuth();

  useEffect(() => {
    const getter = () => getToken();
    setPlaidAuthTokenGetter(getter);
    setAuthTokenGetter(getter);
    return () => {
      setPlaidAuthTokenGetter(null);
      setAuthTokenGetter(null);
    };
  }, [getToken]);

  return null;
}

/**
 * For signed-in users, ask the server whether they already have a saved
 * profile. If so, mark local onboarding as complete so the modal doesn't show.
 *
 * Only mounts inside `<ClerkProvider>` so it can safely call `useAuth()`.
 */
function ServerProfileBridge() {
  const { isSignedIn } = useAuth();
  const { hasOnboarded, completeOnboarding, isLoading } = useBudget();
  const enabled = isSignedIn === true && !isLoading && !hasOnboarded;
  const { data: profile } = useGetUserProfile({
    query: {
      enabled,
      retry: false,
      staleTime: 60_000,
      queryKey: getGetUserProfileQueryKey(),
    },
  });

  useEffect(() => {
    if (profile && !hasOnboarded) {
      completeOnboarding();
    }
  }, [profile, hasOnboarded, completeOnboarding]);

  return null;
}

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false, headerBackTitle: "Back", contentStyle: { backgroundColor: "transparent" } }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false, presentation: "modal" }} />
      <Stack.Screen name="bah-lookup" options={{ headerShown: false }} />
      <Stack.Screen name="subscriptions" options={{ headerShown: false }} />
      <Stack.Screen name="les-guide" options={{ headerShown: false }} />
      <Stack.Screen name="scra-info" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ headerShown: false }} />
      <Stack.Screen name="dti-calculator" options={{ headerShown: false }} />
      <Stack.Screen name="connected-accounts" options={{ headerShown: false }} />
      <Stack.Screen name="allotments" options={{ headerShown: false }} />
      <Stack.Screen name="deployment-optimizer" options={{ headerShown: false }} />
      <Stack.Screen name="pcs-calculator" options={{ headerShown: false }} />
      <Stack.Screen name="upgrade" options={{ headerShown: false }} />
      <Stack.Screen name="money-setup" options={{ headerShown: false }} />
      <Stack.Screen name="military" options={{ headerShown: false }} />
      <Stack.Screen name="verify-veteran" options={{ headerShown: false }} />
      <Stack.Screen name="verify-documents" options={{ headerShown: false }} />
      <Stack.Screen name="verify-review" options={{ headerShown: false }} />
      <Stack.Screen name="your-money-your-vote" options={{ headerShown: false }} />
    </Stack>
  );
}

function OnboardingGate() {
  const { hasOnboarded, isLoading } = useBudget();
  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    if (!hasOnboarded) setDismissed(false);
  }, [hasOnboarded]);

  if (isLoading) return null;
  if (hasOnboarded || dismissed) return null;

  return <OnboardingFlow visible onClose={() => setDismissed(true)} />;
}

function AppContent({ withClerk }: { withClerk?: boolean }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BudgetProvider>
          <GestureHandlerRootView>
            <KeyboardProvider>
              <GlassBackground />
              <OfflineBanner />
              {withClerk && <AuthTokenBridge />}
              {withClerk && <ServerProfileBridge />}
              <RootLayoutNav />
              <OnboardingGate />
            </KeyboardProvider>
          </GestureHandlerRootView>
        </BudgetProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  if (!clerkPublishableKey) {
    return (
      <SafeAreaProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <ClerkProvider publishableKey={clerkPublishableKey} tokenCache={tokenCache}>
          <ClerkLoaded>
            <AppContent withClerk />
          </ClerkLoaded>
        </ClerkProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
