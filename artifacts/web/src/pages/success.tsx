import { useEffect } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function SuccessPage() {
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      fetch(`${API_BASE}/api/stripe/sync-subscription`, {
        method: 'POST',
        credentials: 'include',
      }).catch(() => {});
    }
  }, [user]);

  return (
    <div className="container mx-auto px-4 py-20 max-w-lg text-center">
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 flex items-center justify-center">
        <Check className="w-10 h-10 text-green-500" />
      </div>
      <h1 className="text-3xl font-bold mb-3">Welcome to MilFi Pro!</h1>
      <p className="text-muted-foreground text-lg mb-8">
        Your subscription is active. All Pro features are now unlocked.
      </p>
      <Link href="/dashboard">
        <Button size="lg" className="font-semibold gap-2">
          Go to Dashboard <ArrowRight className="w-4 h-4" />
        </Button>
      </Link>
    </div>
  );
}
