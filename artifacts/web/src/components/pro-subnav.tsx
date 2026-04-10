import { Link, useLocation } from "wouter";
import { Rocket, FileText, Shield, Truck, LayoutDashboard } from "lucide-react";

const PRO_NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/deployment", label: "Deployment", icon: Rocket },
  { href: "/dashboard/les", label: "LES Decoder", icon: FileText },
  { href: "/dashboard/scra", label: "SCRA", icon: Shield },
  { href: "/dashboard/pcs", label: "PCS", icon: Truck },
];

export function ProSubnav() {
  const [location] = useLocation();

  return (
    <div className="border-b border-border/50 bg-background/95 backdrop-blur">
      <div className="container mx-auto px-4">
        <nav className="flex gap-1 overflow-x-auto py-2 -mb-px scrollbar-none">
          {PRO_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
