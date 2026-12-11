export const USER_ROLES = [
  "service_member",
  "spouse",
  "solo_spouse",
  "dual_military",
  "veteran",
  "family",
  "military_child",
  "civilian",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type RoleOptionIcon = "star" | "heart" | "shield" | "users" | "book-open" | "user";

export type RoleOption = {
  value: UserRole;
  label: string;
  sublabel: string;
  icon: RoleOptionIcon;
};

export const ROLE_OPTIONS = [
  {
    value: "service_member",
    label: "Active Service Member",
    sublabel: "Active Duty, Reserves, or Guard",
    icon: "star",
  },
  {
    value: "spouse",
    label: "Military Spouse",
    sublabel: "Tracking your household's finances",
    icon: "heart",
  },
  {
    value: "veteran",
    label: "Veteran",
    sublabel: "Separated or retired from service",
    icon: "shield",
  },
  {
    value: "family",
    label: "Family Member",
    sublabel: "Parent, sibling, or other supporter",
    icon: "users",
  },
  {
    value: "military_child",
    label: "Military Kid",
    sublabel: "Son or daughter of a service member or veteran (13 to 25)",
    icon: "book-open",
  },
  {
    value: "civilian",
    label: "No Military Connection",
    sublabel: "Use the everyday money tools",
    icon: "user",
  },
] as const satisfies readonly RoleOption[];

function assertNeverRole(role: never): never {
  throw new Error(`Unhandled role: ${String(role)}`);
}

export function asUserRole(value: string | null | undefined): UserRole | undefined {
  if (!value) return undefined;
  if ((USER_ROLES as readonly string[]).includes(value)) {
    return value as UserRole;
  }
  return undefined;
}

export function isMilitaryRole(role: UserRole): boolean {
  switch (role) {
    case "service_member":
    case "dual_military":
    case "spouse":
    case "solo_spouse":
    case "veteran":
      return true;
    case "family":
    case "military_child":
    case "civilian":
      return false;
  }
  return assertNeverRole(role);
}

export function isSpouseRole(role: UserRole | null | undefined): boolean {
  if (!role) return false;
  switch (role) {
    case "spouse":
    case "solo_spouse":
      return true;
    case "service_member":
    case "dual_military":
    case "veteran":
    case "family":
    case "military_child":
    case "civilian":
      return false;
  }
  return assertNeverRole(role);
}

export function isServiceMemberRole(role: UserRole | null | undefined): boolean {
  if (!role) return false;
  switch (role) {
    case "service_member":
    case "dual_military":
      return true;
    case "spouse":
    case "solo_spouse":
    case "veteran":
    case "family":
    case "military_child":
    case "civilian":
      return false;
  }
  return assertNeverRole(role);
}

export type OnboardingStepName =
  | "welcome"
  | "role"
  | "rank"
  | "location"
  | "summary"
  | "family-summary";

export function stepsForRole(role: UserRole): OnboardingStepName[] {
  switch (role) {
    case "service_member":
    case "dual_military":
    case "spouse":
    case "solo_spouse":
    case "veteran":
      return ["welcome", "role", "rank", "location", "summary"];
    case "family":
    case "military_child":
    case "civilian":
      return ["welcome", "role", "family-summary"];
  }
  return assertNeverRole(role);
}

export function eyebrowForRole(role: UserRole): string {
  switch (role) {
    case "service_member":
    case "dual_military":
      return "MILITARY PROFILE";
    case "spouse":
    case "solo_spouse":
      return "MILITARY SPOUSE PROFILE";
    case "veteran":
      return "VETERAN PROFILE";
    case "family":
      return "FAMILY PROFILE";
    case "military_child":
      return "MILITARY KID PROFILE";
    case "civilian":
      return "YOUR PROFILE";
  }
  return assertNeverRole(role);
}

export type OnboardingRankCopy = {
  title: string;
  body: string;
  rankLabel: string;
  yearsLabel: string;
};

export function onboardingRankCopy(role: UserRole): OnboardingRankCopy {
  switch (role) {
    case "service_member":
    case "dual_military":
      return {
        title: "What's your rank?",
        body: "We'll calculate your base pay automatically using current 2024 pay tables.",
        rankLabel: "Pay Grade",
        yearsLabel: "Years of Service",
      };
    case "spouse":
    case "solo_spouse":
      return {
        title: "Your service member's rank",
        body: "We'll calculate household military pay using current 2024 pay tables.",
        rankLabel: "Their Pay Grade",
        yearsLabel: "Their Years of Service",
      };
    case "veteran":
      return {
        title: "What was your last rank?",
        body: "We use this to estimate historical pay and tailor benefit calculators.",
        rankLabel: "Last Pay Grade",
        yearsLabel: "Years of Service at Separation",
      };
    case "family":
    case "military_child":
    case "civilian":
      return {
        title: "What's your rank?",
        body: "We'll calculate your base pay automatically using current 2024 pay tables.",
        rankLabel: "Pay Grade",
        yearsLabel: "Years of Service",
      };
  }
  return assertNeverRole(role);
}

export type OnboardingLocationCopy = {
  title: string;
  body: string;
  locationLabel: string;
};

export function locationCopy(role: UserRole): OnboardingLocationCopy {
  switch (role) {
    case "service_member":
    case "dual_military":
      return {
        title: "Where are you stationed?",
        body: "We'll pull your BAH rate based on your duty station and dependent status.",
        locationLabel: "Duty Station",
      };
    case "spouse":
    case "solo_spouse":
      return {
        title: "Where is your service member stationed?",
        body: "We'll pull the BAH rate for your duty station and dependent status.",
        locationLabel: "Duty Station",
      };
    case "veteran":
      return {
        title: "Where were you last stationed?",
        body: "Used for historical BAH lookup and PCS history.",
        locationLabel: "Last Duty Station",
      };
    case "family":
    case "military_child":
    case "civilian":
      return {
        title: "Where are you stationed?",
        body: "We'll pull your BAH rate based on your duty station and dependent status.",
        locationLabel: "Duty Station",
      };
  }
  return assertNeverRole(role);
}

export type OnboardingSummaryCopy = {
  title: string;
  body: string;
  totalLabel: string;
};

export function summaryCopy(role: UserRole, rank: string): OnboardingSummaryCopy {
  switch (role) {
    case "service_member":
    case "dual_military":
      return {
        title: `You're all set, ${rank}.`,
        body: "Here's what we estimate you're earning each month based on your profile.",
        totalLabel: "ESTIMATED MONTHLY PAY",
      };
    case "spouse":
    case "solo_spouse":
      return {
        title: "You're all set.",
        body: `Here's what your household earns each month with ${rank} as the service member.`,
        totalLabel: "ESTIMATED HOUSEHOLD MILITARY PAY",
      };
    case "veteran":
      return {
        title: "Welcome back.",
        body: `Here's what ${rank} earned at separation. Use it as a baseline for budgeting and benefit comparisons.`,
        totalLabel: "ESTIMATED PAY AT SEPARATION",
      };
    case "family":
    case "military_child":
    case "civilian":
      return {
        title: `You're all set, ${rank}.`,
        body: "Here's what we estimate you're earning each month based on your profile.",
        totalLabel: "ESTIMATED MONTHLY PAY",
      };
  }
  return assertNeverRole(role);
}

export type ProfileSectionCopy = {
  sectionTitle: string;
  sectionHint: string;
  rankLabel: string;
  yearsLabel: string;
  locationLabel: string;
};

export function profileSectionCopy(role: UserRole): ProfileSectionCopy {
  switch (role) {
    case "service_member":
    case "dual_military":
      return {
        sectionTitle: "Service Details",
        sectionHint: "Powers your dashboard, BAH, and pay calculators.",
        rankLabel: "Pay Grade",
        yearsLabel: "Years of Service",
        locationLabel: "Duty Station",
      };
    case "spouse":
    case "solo_spouse":
      return {
        sectionTitle: "Service Member Details",
        sectionHint:
          "We use these to estimate household military pay and BAH.",
        rankLabel: "Their Pay Grade",
        yearsLabel: "Their Years of Service",
        locationLabel: "Their Duty Station",
      };
    case "veteran":
      return {
        sectionTitle: "Service Details",
        sectionHint:
          "Used for historical pay estimates and benefit calculators.",
        rankLabel: "Last Pay Grade",
        yearsLabel: "Years of Service at Separation",
        locationLabel: "Last Duty Station",
      };
    case "family":
    case "military_child":
    case "civilian":
      return {
        sectionTitle: "Service Details",
        sectionHint: "Powers your dashboard, BAH, and pay calculators.",
        rankLabel: "Pay Grade",
        yearsLabel: "Years of Service",
        locationLabel: "Duty Station",
      };
  }
  return assertNeverRole(role);
}

/**
 * Which version of the free Military section a person sees, from the
 * connection they picked (self-declared, no ID check). null = no section.
 */
export type MilitarySection = "service" | "spouse" | "kid" | "veteran" | "family";

export function militarySectionForRole(role: UserRole | null | undefined): MilitarySection | null {
  if (!role) return null;
  switch (role) {
    case "service_member":
    case "dual_military":
      return "service";
    case "spouse":
    case "solo_spouse":
      return "spouse";
    case "military_child":
      return "kid";
    case "veteran":
      return "veteran";
    case "family":
      return "family";
    case "civilian":
      return null;
  }
  return assertNeverRole(role);
}
