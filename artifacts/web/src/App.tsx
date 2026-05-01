import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from '@clerk/react';
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from 'wouter';
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/error-boundary";

// Pages
import { LandingPage } from "./pages/landing";
import { DashboardPage } from "./pages/dashboard";
import { PayCalculatorPage } from "./pages/pay-calculator";
import { BahLookupPage } from "./pages/bah-lookup";
import { PricingPage } from "./pages/pricing";
import { SuccessPage } from "./pages/success";
import { CancelPage } from "./pages/cancel";
import { DeploymentOptimizerPage } from "./pages/deployment-optimizer";
import { LesDecoderPage } from "./pages/les-decoder";
import { ScraMonitorPage } from "./pages/scra-monitor";
import { PCSCalculatorPage } from "./pages/pcs-calculator";
import { JoinPage } from "./pages/join";
import { HouseholdDashboardPage } from "./pages/household-dashboard";
import { DeploymentManagerPage } from "./pages/deployment-manager";
import { SpouseToolsPage } from "./pages/spouse-tools";
import { SpouseOnboardingPage } from "./pages/spouse-onboarding";
import { OnboardingPage } from "./pages/onboarding";
import { AllotmentAuditorPage } from "./pages/allotment-auditor";
import { DtiCalculatorPage } from "./pages/dti-calculator";
import { PrivacyPage } from "./pages/privacy";
import { TermsPage } from "./pages/terms";
import NotFound from "@/pages/not-found";
import { Layout } from "./components/layout";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

function SignInPage() {
  // To update login providers, app branding, or OAuth settings use the Auth
  // pane in the workspace toolbar. More information can be found in the Replit docs.
  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-100px)] py-12">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  // To update login providers, app branding, or OAuth settings use the Auth
  // pane in the workspace toolbar. More information can be found in the Replit docs.
  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-100px)] py-12">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <LandingPage />
      </Show>
    </>
  );
}

function ProtectedDashboard() {
  return (
    <>
      <Show when="signed-in">
        <DashboardPage />
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkQueryClientCacheInvalidator />
          <Layout>
            <Switch>
              <Route path="/" component={HomeRedirect} />
              <Route path="/sign-in/*?" component={SignInPage} />
              <Route path="/sign-up/*?" component={SignUpPage} />
              <Route path="/join" component={JoinPage} />
              <Route path="/dashboard/deployment" component={DeploymentOptimizerPage} />
              <Route path="/dashboard/les" component={LesDecoderPage} />
              <Route path="/dashboard/scra" component={ScraMonitorPage} />
              <Route path="/dashboard/pcs" component={PCSCalculatorPage} />
              <Route path="/dashboard/household" component={HouseholdDashboardPage} />
              <Route path="/dashboard/deployment-manager" component={DeploymentManagerPage} />
              <Route path="/dashboard/spouse" component={SpouseToolsPage} />
              <Route path="/dashboard/spouse-onboarding" component={SpouseOnboardingPage} />
              <Route path="/dashboard/onboarding" component={OnboardingPage} />
              <Route path="/dashboard/allotments">{() => (<><Show when="signed-in"><AllotmentAuditorPage /></Show><Show when="signed-out"><Redirect to="/" /></Show></>)}</Route>
              <Route path="/dashboard/dti" component={DtiCalculatorPage} />
              <Route path="/dashboard" component={ProtectedDashboard} />
              <Route path="/pay-calculator" component={PayCalculatorPage} />
              <Route path="/bah-lookup" component={BahLookupPage} />
              <Route path="/pricing" component={PricingPage} />
              <Route path="/success" component={SuccessPage} />
              <Route path="/cancel" component={CancelPage} />
              <Route path="/privacy" component={PrivacyPage} />
              <Route path="/terms" component={TermsPage} />
              <Route component={NotFound} />
            </Switch>
          </Layout>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <WouterRouter base={basePath}>
        <ClerkProviderWithRoutes />
      </WouterRouter>
    </ErrorBoundary>
  );
}

export default App;
