import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import {
  ROLE_OPTIONS,
  type UserRole,
  eyebrowForRole,
  isMilitaryRole,
  locationCopy,
  onboardingRankCopy,
  stepsForRole,
  summaryCopy,
} from "@workspace/shared";

import { RoleAwareOnboardingFlow } from "../role-aware-onboarding-flow";

function renderFlow() {
  // The flow loads station data via react-query. Tests don't hit the network,
  // so a fresh client with retries off is enough to satisfy the provider.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <RoleAwareOnboardingFlow />
    </QueryClientProvider>,
  );
}

async function selectRole(user: ReturnType<typeof userEvent.setup>, role: UserRole) {
  const opt = ROLE_OPTIONS.find((r) => r.value === role);
  if (!opt) throw new Error(`Unknown role ${role}`);
  const btn = screen.getByTestId(`role-option-${role}`);
  await user.click(btn);
}

async function clickPrimary(user: ReturnType<typeof userEvent.setup>) {
  const btn = screen.getByTestId("onboarding-primary");
  await user.click(btn);
}

function primaryLabel(): string {
  return screen.getByTestId("onboarding-primary").textContent?.trim() ?? "";
}

describe("RoleAwareOnboardingFlow — initial render", () => {
  it("starts on the welcome step", () => {
    renderFlow();
    expect(screen.getByTestId("step-welcome")).toBeInTheDocument();
    expect(
      screen.getByText(/BUILT FOR THOSE WHO SERVE/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Welcome to/)).toBeInTheDocument();
    expect(screen.getByText(/MilFi/)).toBeInTheDocument();
    expect(primaryLabel()).toMatch(/Get Started/);
  });

  it("shows the role picker after Get Started, with all four role options", async () => {
    const user = userEvent.setup();
    renderFlow();
    await clickPrimary(user);

    expect(screen.getByTestId("step-role")).toBeInTheDocument();
    expect(screen.getByText(/FIRST, A QUICK QUESTION/)).toBeInTheDocument();
    expect(screen.getByText(/Who's using MilFi\?/)).toBeInTheDocument();

    expect(ROLE_OPTIONS).toHaveLength(6);
    for (const opt of ROLE_OPTIONS) {
      const node = screen.getByTestId(`role-option-${opt.value}`);
      expect(within(node).getByText(opt.label)).toBeInTheDocument();
      expect(within(node).getByText(opt.sublabel)).toBeInTheDocument();
    }
  });
});

describe.each(["service_member", "spouse", "veteran"] as const)(
  "RoleAwareOnboardingFlow — military flow for %s",
  (role) => {
    it(`walks welcome → role → rank → location → summary and uses ${role}-specific copy`, async () => {
      const user = userEvent.setup();
      renderFlow();

      const expectedSteps = stepsForRole(role);
      expect(expectedSteps).toEqual([
        "welcome",
        "role",
        "rank",
        "location",
        "summary",
      ]);

      // welcome → role
      await clickPrimary(user);
      // pick role
      await selectRole(user, role);
      // role → rank
      await clickPrimary(user);

      const eyebrow = eyebrowForRole(role);
      const rankCopy = onboardingRankCopy(role);
      const rankStep = screen.getByTestId("step-rank");
      expect(within(rankStep).getByText(eyebrow)).toBeInTheDocument();
      expect(within(rankStep).getByText("STEP 2 OF 4")).toBeInTheDocument();
      expect(within(rankStep).getByText(rankCopy.title)).toBeInTheDocument();
      expect(within(rankStep).getByText(rankCopy.body)).toBeInTheDocument();
      expect(
        within(rankStep).getByText(rankCopy.rankLabel),
      ).toBeInTheDocument();
      expect(
        within(rankStep).getByText(rankCopy.yearsLabel),
      ).toBeInTheDocument();

      // rank → location
      await clickPrimary(user);
      const locCopy = locationCopy(role);
      const locStep = screen.getByTestId("step-location");
      expect(within(locStep).getByText(eyebrow)).toBeInTheDocument();
      expect(within(locStep).getByText("STEP 3 OF 4")).toBeInTheDocument();
      expect(within(locStep).getByText(locCopy.title)).toBeInTheDocument();
      expect(within(locStep).getByText(locCopy.body)).toBeInTheDocument();
      expect(
        within(locStep).getByText(locCopy.locationLabel),
      ).toBeInTheDocument();

      // location → summary
      await clickPrimary(user);
      const sumCopy = summaryCopy(role, "E-4");
      const sumStep = screen.getByTestId("step-summary");
      expect(within(sumStep).getByText(eyebrow)).toBeInTheDocument();
      expect(within(sumStep).getByText("STEP 4 OF 4")).toBeInTheDocument();
      expect(within(sumStep).getByText(sumCopy.title)).toBeInTheDocument();
      expect(within(sumStep).getByText(sumCopy.body)).toBeInTheDocument();
      expect(within(sumStep).getByText(sumCopy.totalLabel)).toBeInTheDocument();

      // The military close-out CTA is "Open Dashboard"
      expect(isMilitaryRole(role)).toBe(true);
      expect(primaryLabel()).toMatch(/Open Dashboard/);
    });
  },
);

describe("RoleAwareOnboardingFlow — family (non-military) flow", () => {
  it("walks welcome → role → family-summary and skips rank & location", async () => {
    const user = userEvent.setup();
    renderFlow();

    expect(stepsForRole("family")).toEqual([
      "welcome",
      "role",
      "family-summary",
    ]);

    await clickPrimary(user);
    await selectRole(user, "family");
    await clickPrimary(user);

    expect(screen.getByTestId("step-family-summary")).toBeInTheDocument();
    expect(screen.getByText(/YOU'RE ALL SET/)).toBeInTheDocument();
    expect(screen.getByText("Welcome to the team.")).toBeInTheDocument();
    expect(screen.getByText("Budget & expense tracking")).toBeInTheDocument();
    expect(primaryLabel()).toMatch(/Open MilFi/);

    // Crucially: we must NOT have routed to the rank or location screens.
    expect(screen.queryByTestId("step-rank")).not.toBeInTheDocument();
    expect(screen.queryByTestId("step-location")).not.toBeInTheDocument();
    expect(screen.queryByTestId("step-summary")).not.toBeInTheDocument();
    expect(screen.queryByText("STEP 2 OF 4")).not.toBeInTheDocument();
    expect(screen.queryByText("STEP 3 OF 4")).not.toBeInTheDocument();
    expect(screen.queryByText("STEP 4 OF 4")).not.toBeInTheDocument();
    expect(
      screen.queryByText(onboardingRankCopy("family").body),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(locationCopy("family").body),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("ESTIMATED MONTHLY PAY"),
    ).not.toBeInTheDocument();
  });

  it("never reaches a rank or location screen no matter how many times the primary button is tapped", async () => {
    const user = userEvent.setup();
    renderFlow();
    await clickPrimary(user);
    await selectRole(user, "family");

    // Tap up to 5 times; once we land on the family-summary the CTA flips to
    // "Open MilFi" and we stop. If a regression added rank/location to the
    // family flow we'd see those step containers below.
    for (let i = 0; i < 5; i++) {
      if (primaryLabel().includes("Open MilFi")) break;
      await clickPrimary(user);
    }

    expect(primaryLabel()).toMatch(/Open MilFi/);
    expect(screen.queryByTestId("step-rank")).not.toBeInTheDocument();
    expect(screen.queryByTestId("step-location")).not.toBeInTheDocument();
    expect(screen.queryByTestId("step-summary")).not.toBeInTheDocument();
  });
});

describe("RoleAwareOnboardingFlow — total step count via tap-to-finish", () => {
  it.each([
    ["service_member", 5, "Open Dashboard"],
    ["spouse", 5, "Open Dashboard"],
    ["veteran", 5, "Open Dashboard"],
    ["family", 3, "Open MilFi"],
  ] as const)(
    "%s onboarding takes exactly %d steps and ends with %s",
    async (role, expectedTotal, finalLabel) => {
      const user = userEvent.setup();
      renderFlow();

      // Step 1 is the welcome screen ("Get Started").
      await clickPrimary(user);
      // Step 2 is the role picker. Selecting a role doesn't advance — that's
      // the next "Continue" tap.
      await selectRole(user, role);

      // We've already consumed 1 advance ("Get Started"). The remaining
      // (expectedTotal - 2) intermediate steps each need a "Continue", and
      // the last step shows finalLabel instead of "Continue".
      const continuesNeeded = expectedTotal - 2;
      for (let i = 0; i < continuesNeeded; i++) {
        await clickPrimary(user);
      }

      expect(primaryLabel()).toMatch(new RegExp(finalLabel));
    },
  );
});
