export interface AffiliateLender {
  id: string;
  name: string;
  description: string;
  badge: string;
  rating: number;
  url: string;
  features: string[];
}

export const affiliateLenders: AffiliateLender[] = [
  {
    id: "veterans-united",
    name: "Veterans United",
    description: "America's #1 VA lender. Specializing exclusively in VA loans with dedicated loan specialists for active duty and veterans.",
    badge: "#1 VA Lender",
    rating: 4.9,
    url: "https://www.cj.com/jump?aId=YOUR_CJ_ID&mId=veterans-united",
    features: ["$0 down payment", "No PMI", "Free credit consulting"],
  },
  {
    id: "navy-federal",
    name: "Navy Federal Credit Union",
    description: "Military-exclusive credit union offering competitive VA loan rates with no origination fees for members.",
    badge: "Military Exclusive",
    rating: 4.8,
    url: "https://www.cj.com/jump?aId=YOUR_CJ_ID&mId=navy-federal",
    features: ["No origination fee", "100% financing", "Military-only membership"],
  },
  {
    id: "usaa",
    name: "USAA",
    description: "Trusted by military families since 1922. Competitive rates and streamlined digital mortgage process.",
    badge: "Trusted Since 1922",
    rating: 4.7,
    url: "https://www.cj.com/jump?aId=YOUR_CJ_ID&mId=usaa",
    features: ["Low closing costs", "Digital-first process", "Bundle discounts"],
  },
  {
    id: "penfed",
    name: "PenFed Credit Union",
    description: "Pentagon Federal Credit Union offers some of the lowest VA loan rates available to military members.",
    badge: "Lowest Rates",
    rating: 4.6,
    url: "https://www.cj.com/jump?aId=YOUR_CJ_ID&mId=penfed",
    features: ["Competitive rates", "Flexible terms", "Open membership"],
  },
];
