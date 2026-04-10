import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export function CancelPage() {
  return (
    <div className="container mx-auto px-4 py-20 max-w-lg text-center">
      <h1 className="text-3xl font-bold mb-3">Checkout Canceled</h1>
      <p className="text-muted-foreground text-lg mb-8">
        No worries - you can upgrade to Pro anytime.
      </p>
      <div className="flex gap-4 justify-center">
        <Link href="/pricing">
          <Button variant="outline" size="lg" className="font-semibold gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Pricing
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button size="lg" className="font-semibold">
            Go to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
