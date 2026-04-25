import { Link, useLocation } from "wouter";
import { Star, Menu, X } from "lucide-react";
import { Show, useUser, useClerk } from "@clerk/react";
import { Button } from "./ui/button";
import { OfflineIndicator } from "./offline-indicator";
import { useState } from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      location === href
        ? "text-foreground"
        : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/30">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:text-sm focus:font-semibold focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group outline-none" data-testid="link-home">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Star className="w-[18px] h-[18px] fill-current" />
            </div>
            <span className="font-bold text-xl tracking-tight">MilFi</span>
          </Link>
          
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            <Link href="/pay-calculator" className={`${navLinkClass("/pay-calculator")} px-3 py-2 rounded-lg hover:bg-white/5`} data-testid="link-pay-calculator">
              Pay Calculator
            </Link>
            <Link href="/bah-lookup" className={`${navLinkClass("/bah-lookup")} px-3 py-2 rounded-lg hover:bg-white/5`} data-testid="link-bah-lookup">
              BAH Lookup
            </Link>
            <Link href="/pricing" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors px-3 py-2 rounded-lg hover:bg-primary/5" data-testid="link-pricing">
              Pro
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Show when="signed-out">
              <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block" data-testid="link-signin">
                Sign In
              </Link>
              <Link href="/sign-up" data-testid="link-signup">
                <Button size="sm" className="font-semibold h-9 px-4">Get Started</Button>
              </Link>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard" className={`${navLinkClass("/dashboard")} hidden sm:block`} data-testid="link-dashboard">
                Dashboard
              </Link>
              <Button variant="ghost" size="sm" onClick={() => signOut()} className="text-muted-foreground hover:text-foreground" data-testid="btn-signout">
                Sign Out
              </Button>
            </Show>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/[0.06] bg-background/95 backdrop-blur-xl">
            <nav aria-label="Mobile navigation" className="container mx-auto px-4 py-4 flex flex-col gap-1">
              <Link href="/pay-calculator" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-foreground py-2.5 px-3 rounded-lg hover:bg-white/5">
                Pay Calculator
              </Link>
              <Link href="/bah-lookup" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-foreground py-2.5 px-3 rounded-lg hover:bg-white/5">
                BAH Lookup
              </Link>
              <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-primary py-2.5 px-3 rounded-lg hover:bg-primary/5">
                Pro
              </Link>
              <Show when="signed-in">
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-foreground py-2.5 px-3 rounded-lg hover:bg-white/5">
                  Dashboard
                </Link>
              </Show>
              <Show when="signed-out">
                <div className="border-t border-white/[0.06] mt-2 pt-2">
                  <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-foreground py-2.5 px-3 rounded-lg hover:bg-white/5 block">
                    Sign In
                  </Link>
                  <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)} className="text-sm font-medium text-primary py-2.5 px-3 rounded-lg hover:bg-primary/5 block">
                    Get Started
                  </Link>
                </div>
              </Show>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-white/[0.06] py-10 md:py-14 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                <Star className="w-4 h-4 fill-current" />
              </div>
              <span className="font-bold text-lg">MilFi</span>
            </div>
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 justify-center text-sm text-muted-foreground">
              <Link href="/pay-calculator" className="hover:text-foreground transition-colors">Pay Calculator</Link>
              <Link href="/bah-lookup" className="hover:text-foreground transition-colors">BAH Lookup</Link>
              <Link href="/pricing" className="hover:text-foreground transition-colors">Pro</Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            </nav>
            <p className="text-xs text-muted-foreground text-center md:text-right max-w-sm">
              Military Finance, Simplified. Not affiliated with the Department of Defense.
            </p>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
