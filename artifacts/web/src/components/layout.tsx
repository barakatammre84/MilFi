import { Link } from "wouter";
import { Star } from "lucide-react";
import { Show, useUser, useClerk } from "@clerk/react";
import { Button } from "./ui/button";
import { OfflineIndicator } from "./offline-indicator";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/30">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group outline-none" data-testid="link-home">
            <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center group-hover:scale-105 transition-transform">
              <Star className="w-5 h-5 fill-current" />
            </div>
            <span className="font-bold text-xl tracking-tight">MilFi</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/pay-calculator" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-pay-calculator">
              Pay Calculator
            </Link>
            <Link href="/bah-lookup" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-bah-lookup">
              BAH Lookup
            </Link>
            <Link href="/pricing" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors" data-testid="link-pricing">
              Pro
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Show when="signed-out">
              <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block" data-testid="link-signin">
                Sign In
              </Link>
              <Link href="/sign-up" data-testid="link-signup">
                <Button size="sm" className="font-semibold">Get Started</Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-dashboard">
                Dashboard
              </Link>
              <Button variant="ghost" size="sm" onClick={() => signOut()} data-testid="btn-signout">
                Sign Out
              </Button>
            </Show>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-border py-8 md:py-12 mt-auto">
        <div className="container mx-auto px-4 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-primary fill-primary" />
            <span className="font-bold">MilFi</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Military Finance, Simplified. Not affiliated with the Department of Defense.
          </p>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
