import { describe, expect, it } from "vitest";
import {
  ROLE_OPTIONS,
  type UserRole,
  eyebrowForRole,
  isMilitaryRole,
  locationCopy,
  onboardingRankCopy,
  profileSectionCopy,
  stepsForRole,
  summaryCopy,
  militarySectionForRole,
} from "../userRoles.js";

const ROLE_VALUES = ROLE_OPTIONS.map((r) => r.value) as readonly UserRole[];

const MILITARY_ROLES: readonly UserRole[] = [
  "service_member",
  "spouse",
  "veteran",
];
const FAMILY_ROLES: readonly UserRole[] = [
  "family",
  "military_child",
  "civilian",
];

describe("ROLE_OPTIONS", () => {
  it("exposes the expected roles in a stable order", () => {
    expect(ROLE_VALUES).toEqual([
      "service_member",
      "spouse",
      "veteran",
      "family",
      "military_child",
      "civilian",
    ]);
  });

  it("partitions cleanly into military and family roles", () => {
    expect([...MILITARY_ROLES, ...FAMILY_ROLES].sort()).toEqual(
      [...ROLE_VALUES].sort(),
    );
  });
});

describe("isMilitaryRole", () => {
  it.each(MILITARY_ROLES)("treats %s as military", (role) => {
    expect(isMilitaryRole(role)).toBe(true);
  });

  it.each(FAMILY_ROLES)("treats %s as non-military", (role) => {
    expect(isMilitaryRole(role)).toBe(false);
  });
});

describe("stepsForRole", () => {
  it.each(MILITARY_ROLES)(
    "returns the full military onboarding flow for %s",
    (role) => {
      expect(stepsForRole(role)).toEqual([
        "welcome",
        "role",
        "rank",
        "location",
        "summary",
      ]);
    },
  );

  it("returns the short family onboarding flow for family", () => {
    expect(stepsForRole("family")).toEqual([
      "welcome",
      "role",
      "family-summary",
    ]);
  });

  it("never includes the military summary in the family flow", () => {
    const familySteps = stepsForRole("family");
    expect(familySteps).not.toContain("summary");
    expect(familySteps).not.toContain("rank");
    expect(familySteps).not.toContain("location");
  });
});

describe("eyebrowForRole", () => {
  it("returns the exact eyebrow copy for each role", () => {
    expect(eyebrowForRole("service_member")).toBe("MILITARY PROFILE");
    expect(eyebrowForRole("spouse")).toBe("MILITARY SPOUSE PROFILE");
    expect(eyebrowForRole("veteran")).toBe("VETERAN PROFILE");
    expect(eyebrowForRole("family")).toBe("FAMILY PROFILE");
  });

  it.each(ROLE_VALUES)("returns a non-empty uppercase string for %s", (role) => {
    const eyebrow = eyebrowForRole(role);
    expect(eyebrow.length).toBeGreaterThan(0);
    expect(eyebrow).toBe(eyebrow.toUpperCase());
  });
});

describe("onboardingRankCopy", () => {
  it("uses service-member-focused copy for service_member", () => {
    expect(onboardingRankCopy("service_member")).toEqual({
      title: "What's your rank?",
      body: "We'll calculate your base pay automatically using current 2024 pay tables.",
      rankLabel: "Pay Grade",
      yearsLabel: "Years of Service",
    });
  });

  it("uses spouse-focused copy for spouse", () => {
    expect(onboardingRankCopy("spouse")).toEqual({
      title: "Your service member's rank",
      body: "We'll calculate household military pay using current 2024 pay tables.",
      rankLabel: "Their Pay Grade",
      yearsLabel: "Their Years of Service",
    });
  });

  it("uses past-tense copy for veteran", () => {
    expect(onboardingRankCopy("veteran")).toEqual({
      title: "What was your last rank?",
      body: "We use this to estimate historical pay and tailor benefit calculators.",
      rankLabel: "Last Pay Grade",
      yearsLabel: "Years of Service at Separation",
    });
  });

  it("uses default copy for family", () => {
    expect(onboardingRankCopy("family")).toEqual({
      title: "What's your rank?",
      body: "We'll calculate your base pay automatically using current 2024 pay tables.",
      rankLabel: "Pay Grade",
      yearsLabel: "Years of Service",
    });
  });
});

describe("locationCopy", () => {
  it("asks where the service member is stationed for service_member", () => {
    expect(locationCopy("service_member")).toEqual({
      title: "Where are you stationed?",
      body: "We'll pull your BAH rate based on your duty station and dependent status.",
      locationLabel: "Duty Station",
    });
  });

  it("asks about the service member's station for spouse", () => {
    expect(locationCopy("spouse")).toEqual({
      title: "Where is your service member stationed?",
      body: "We'll pull the BAH rate for your duty station and dependent status.",
      locationLabel: "Duty Station",
    });
  });

  it("asks for the last duty station for veteran", () => {
    expect(locationCopy("veteran")).toEqual({
      title: "Where were you last stationed?",
      body: "Used for historical BAH lookup and PCS history.",
      locationLabel: "Last Duty Station",
    });
  });

  it("uses default location copy for family", () => {
    expect(locationCopy("family")).toEqual({
      title: "Where are you stationed?",
      body: "We'll pull your BAH rate based on your duty station and dependent status.",
      locationLabel: "Duty Station",
    });
  });
});

describe("summaryCopy", () => {
  it("greets the service member by rank", () => {
    expect(summaryCopy("service_member", "E-5")).toEqual({
      title: "You're all set, E-5.",
      body: "Here's what we estimate you're earning each month based on your profile.",
      totalLabel: "ESTIMATED MONTHLY PAY",
    });
  });

  it("frames the summary around the household for spouse", () => {
    expect(summaryCopy("spouse", "O-3")).toEqual({
      title: "You're all set.",
      body: "Here's what your household earns each month with O-3 as the service member.",
      totalLabel: "ESTIMATED HOUSEHOLD MILITARY PAY",
    });
  });

  it("welcomes back veterans with separation copy", () => {
    expect(summaryCopy("veteran", "E-7")).toEqual({
      title: "Welcome back.",
      body: "Here's what E-7 earned at separation. Use it as a baseline for budgeting and benefit comparisons.",
      totalLabel: "ESTIMATED PAY AT SEPARATION",
    });
  });

  it("falls back to the default monthly-pay summary for family", () => {
    expect(summaryCopy("family", "E-5")).toEqual({
      title: "You're all set, E-5.",
      body: "Here's what we estimate you're earning each month based on your profile.",
      totalLabel: "ESTIMATED MONTHLY PAY",
    });
  });

  it.each(ROLE_VALUES)(
    "returns a non-empty totalLabel for %s",
    (role) => {
      expect(summaryCopy(role, "E-1").totalLabel.length).toBeGreaterThan(0);
    },
  );
});

describe("profileSectionCopy", () => {
  it("uses self-focused labels for service_member", () => {
    expect(profileSectionCopy("service_member")).toEqual({
      sectionTitle: "Service Details",
      sectionHint: "Powers your dashboard, BAH, and pay calculators.",
      rankLabel: "Pay Grade",
      yearsLabel: "Years of Service",
      locationLabel: "Duty Station",
    });
  });

  it("uses 'their'-prefixed labels for spouse", () => {
    expect(profileSectionCopy("spouse")).toEqual({
      sectionTitle: "Service Member Details",
      sectionHint: "We use these to estimate household military pay and BAH.",
      rankLabel: "Their Pay Grade",
      yearsLabel: "Their Years of Service",
      locationLabel: "Their Duty Station",
    });
  });

  it("uses past-tense 'last' labels for veteran", () => {
    expect(profileSectionCopy("veteran")).toEqual({
      sectionTitle: "Service Details",
      sectionHint: "Used for historical pay estimates and benefit calculators.",
      rankLabel: "Last Pay Grade",
      yearsLabel: "Years of Service at Separation",
      locationLabel: "Last Duty Station",
    });
  });

  it("falls back to default service details for family", () => {
    expect(profileSectionCopy("family")).toEqual({
      sectionTitle: "Service Details",
      sectionHint: "Powers your dashboard, BAH, and pay calculators.",
      rankLabel: "Pay Grade",
      yearsLabel: "Years of Service",
      locationLabel: "Duty Station",
    });
  });

  it.each(ROLE_VALUES)("returns non-empty labels for %s", (role) => {
    const copy = profileSectionCopy(role);
    expect(copy.sectionTitle.length).toBeGreaterThan(0);
    expect(copy.sectionHint.length).toBeGreaterThan(0);
    expect(copy.rankLabel.length).toBeGreaterThan(0);
    expect(copy.yearsLabel.length).toBeGreaterThan(0);
    expect(copy.locationLabel.length).toBeGreaterThan(0);
  });
});

describe("militarySectionForRole", () => {
  it.each([
    ["service_member", "service"],
    ["dual_military", "service"],
    ["spouse", "spouse"],
    ["solo_spouse", "spouse"],
    ["military_child", "kid"],
    ["veteran", "veteran"],
    ["family", "family"],
    ["civilian", null],
  ] as const)("maps %s to %s", (role, section) => {
    expect(militarySectionForRole(role)).toBe(section);
  });

  it("returns null when no role is picked", () => {
    expect(militarySectionForRole(null)).toBeNull();
    expect(militarySectionForRole(undefined)).toBeNull();
  });
});
