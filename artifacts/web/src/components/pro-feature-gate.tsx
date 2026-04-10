import { Link } from "wouter";
import { Show } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Star, Lock } from "lucide-react";
import { useGetUserProfile } from "@workspace/api-client-react";

export function ProFeatureGate({
  children,
  featureName,
}: {
  children: React.ReactNode;
  featureName: string;
}) {
  return (
    <>
      <Show when="signed-out">
        <PreviewWithOverlay featureName={featureName} signedOut>
          {children}
        </PreviewWithOverlay>
      </Show>
      <Show when="signed-in">
        <ProGateInner featureName={featureName}>{children}</ProGateInner>
      </Show>
    </>
  );
}

function ProGateInner({
  children,
  featureName,
}: {
  children: React.ReactNode;
  featureName: string;
}) {
  const { data: profile, isLoading } = useGetUserProfile();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3 mx-auto" />
          <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
        </div>
      </div>
    );
  }

  const isPro = profile?.subscriptionStatus === "pro";

  if (!isPro) {
    return (
      <PreviewWithOverlay featureName={featureName}>
        {children}
      </PreviewWithOverlay>
    );
  }

  return <>{children}</>;
}

function PreviewWithOverlay({
  children,
  featureName,
  signedOut,
}: {
  children: React.ReactNode;
  featureName: string;
  signedOut?: boolean;
}) {
  return (
    <div className="relative">
      <div
        className="pointer-events-none select-none"
        aria-hidden="true"
        style={{ filter: "blur(3px)", opacity: 0.5, maxHeight: "80vh", overflow: "hidden" }}
      >
        {children}
      </div>

      <div className="absolute inset-0 flex items-start justify-center pt-24 z-20 bg-gradient-to-b from-background/80 via-background/60 to-background/90">
        <div className="text-center max-w-md px-4">
          <div className="w-16 h-16 mx-auto mb-6 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">{featureName}</h2>
          <p className="text-muted-foreground mb-6">
            This is a MilFi Pro feature. Upgrade to unlock {featureName.toLowerCase()} and all other premium tools.
          </p>
          <Link href={signedOut ? "/sign-up" : "/pricing"}>
            <Button className="font-semibold gap-2 px-8" size="lg">
              <Star className="w-4 h-4 fill-current" />
              {signedOut ? "Get Started" : "Upgrade to Pro"}
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground mt-4">
            Starting at $9.99/month
          </p>
        </div>
      </div>
    </div>
  );
}
