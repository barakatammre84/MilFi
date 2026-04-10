import { Star, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AffiliateLender } from "@/data/affiliate-lenders";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function trackLenderClick(lenderName: string) {
  fetch(`${API_BASE}/api/analytics/lender-click`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ lenderName }),
  }).catch(() => {});
}

function StarRating({ rating }: { rating: number }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            i < fullStars
              ? "text-[#c9a84c] fill-[#c9a84c]"
              : i === fullStars && hasHalf
                ? "text-[#c9a84c] fill-[#c9a84c]/50"
                : "text-muted-foreground/30"
          }`}
        />
      ))}
      <span className="text-xs font-medium text-muted-foreground ml-1">{rating}</span>
    </div>
  );
}

export function LenderCard({ lender }: { lender: AffiliateLender }) {
  const handleClick = () => {
    trackLenderClick(lender.name);
  };

  return (
    <Card className="border-border/50 bg-[#0a1628] hover:border-[#c9a84c]/40 transition-colors">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-white">{lender.name}</h3>
            <StarRating rating={lender.rating} />
          </div>
          <span className="inline-flex items-center text-[10px] font-semibold bg-[#c9a84c]/15 text-[#c9a84c] px-2 py-1 rounded-full whitespace-nowrap">
            {lender.badge}
          </span>
        </div>

        <p className="text-sm text-gray-400 mb-3 leading-relaxed">
          {lender.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {lender.features.map((feature) => (
            <span
              key={feature}
              className="text-[11px] bg-white/5 text-gray-300 px-2 py-0.5 rounded"
            >
              {feature}
            </span>
          ))}
        </div>

        <a
          href={lender.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
        >
          <Button
            className="w-full font-semibold gap-2 bg-[#c9a84c] hover:bg-[#b8973f] text-[#0a1628]"
            size="sm"
          >
            Check Rates <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </a>
      </CardContent>
    </Card>
  );
}

export function LenderCardsSection() {
  return null;
}

export function AdvertisingDisclosure() {
  return (
    <p className="text-[11px] text-gray-500 leading-relaxed mt-4">
      <span className="font-semibold">Advertising Disclosure:</span> MilFi may receive compensation
      from lenders when you click on links and/or apply for products. This does not influence our
      recommendations or editorial content. MilFi is not a lender or mortgage broker. All loan terms,
      rates, and availability are determined by the individual lender. Please review lender terms
      before applying.
    </p>
  );
}
