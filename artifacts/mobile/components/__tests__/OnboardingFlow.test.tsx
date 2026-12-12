import React, { type ReactNode } from "react";
import TestRenderer, { act } from "react-test-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ROLE_OPTIONS,
  type UserRole,
  isMilitaryRole,
  locationCopy,
  onboardingRankCopy,
  stepsForRole,
  summaryCopy,
} from "@workspace/shared";

vi.mock("react-native", () => {
  const ReactLib = require("react") as typeof import("react");
  type AnyProps = Record<string, unknown> & { children?: ReactNode };
  const make =
    (name: string) =>
    ({ children, ...rest }: AnyProps) =>
      ReactLib.createElement(name, rest, children);
  const View = make("View");
  const Text = make("Text");
  const ScrollView = make("ScrollView");
  const TouchableOpacity = make("TouchableOpacity");
  const Modal = ({ visible, children, ...rest }: AnyProps & { visible?: boolean }) =>
    visible === false
      ? null
      : ReactLib.createElement("Modal", rest, children);
  const StyleSheet = {
    create: <T,>(s: T): T => s,
    flatten: (s: unknown) => s,
    hairlineWidth: 1,
    absoluteFill: {},
  };
  const Platform = { OS: "web", select: (s: Record<string, unknown>) => s.web ?? s.default };
  const FlatList = ({ data, renderItem, keyExtractor, ...rest }: AnyProps & {
    data?: readonly unknown[];
    renderItem?: (info: { item: unknown; index: number }) => ReactNode;
    keyExtractor?: (item: unknown, index: number) => string;
  }) => {
    const items = (data ?? []).map((item, index) => {
      const child = renderItem ? renderItem({ item, index }) : null;
      const key = keyExtractor ? keyExtractor(item, index) : String(index);
      return ReactLib.createElement(
        ReactLib.Fragment,
        { key },
        child,
      );
    });
    return ReactLib.createElement("FlatList", rest, items);
  };
  return {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Modal,
    StyleSheet,
    Platform,
    FlatList,
  };
});

// The glass styling pulls in expo-blur / expo-linear-gradient (native code);
// the onboarding logic under test only needs the plain style object.
vi.mock("@/components/Glass", () => ({ glassSurface: {} }));

vi.mock("expo-haptics", () => ({
  impactAsync: vi.fn(),
  notificationAsync: vi.fn(),
  selectionAsync: vi.fn(),
  ImpactFeedbackStyle: { Light: "light" },
  NotificationFeedbackType: { Success: "success" },
}));

vi.mock("@expo/vector-icons", () => {
  const ReactLib = require("react") as typeof import("react");
  const Feather = ({ name }: { name?: string }) =>
    ReactLib.createElement("Icon", { name });
  return { Feather };
});

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

vi.mock("@/hooks/useColors", () => ({
  useColors: () => ({
    background: "#000",
    foreground: "#fff",
    card: "#111",
    border: "#222",
    muted: "#333",
    mutedForeground: "#aaa",
    gold: "#d4af37",
    radius: 8,
  }),
}));

vi.mock("@/context/BudgetContext", () => ({
  useBudget: () => ({
    updateProfile: vi.fn(async () => {}),
    completeOnboarding: vi.fn(async () => {}),
  }),
}));

const upsertMutateAsyncMock = vi.fn(
  async (_args: { data: Record<string, unknown> }) => ({}),
);
vi.mock("@workspace/api-client-react", () => ({
  useUpsertUserProfile: () => ({
    mutateAsync: upsertMutateAsyncMock,
    isPending: false,
  }),
}));

vi.mock("@/components/PickerSelect", () => {
  const ReactLib = require("react") as typeof import("react");
  const PickerSelect = ({ label, value }: { label: string; value: string }) =>
    ReactLib.createElement(
      "PickerSelect",
      { label, value },
      ReactLib.createElement("Text", { testID: "picker-label" }, label),
      ReactLib.createElement("Text", { testID: "picker-value" }, value),
    );
  return { PickerSelect };
});

vi.mock("@/constants/militaryData", () => ({
  ALL_RANKS: [
    { code: "E-4", title: "Specialist" },
    { code: "E-5", title: "Sergeant" },
    { code: "O-3", title: "Captain" },
  ],
  BAH_LOCATIONS: ["Fort Bragg, NC", "Joint Base Lewis-McChord, WA"],
  getBasePay: () => 3000,
  getBAS: () => 460,
  getBAH: () => 1800,
}));

import { OnboardingFlow } from "../OnboardingFlow";

afterEach(() => {
  vi.clearAllMocks();
});

function flattenChildren(children: ReactNode): string {
  if (children == null || typeof children === "boolean") return "";
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(flattenChildren).join("");
  }
  return "";
}

function getAllText(renderer: TestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAllByType("Text" as unknown as React.ComponentType)
    .map((node: TestRenderer.ReactTestInstance) =>
      flattenChildren(node.children as ReactNode),
    );
}

function findPrimaryButton(renderer: TestRenderer.ReactTestRenderer, label: string) {
  const touchables = renderer.root.findAllByType(
    "TouchableOpacity" as unknown as React.ComponentType,
  );
  for (const touchable of touchables) {
    const textNodes = touchable.findAllByType(
      "Text" as unknown as React.ComponentType,
    );
    for (const t of textNodes) {
      if (flattenChildren(t.children as ReactNode) === label) {
        return touchable;
      }
    }
  }
  throw new Error(`Could not find primary button with label "${label}"`);
}

function selectRole(
  renderer: TestRenderer.ReactTestRenderer,
  role: UserRole,
) {
  const opt = ROLE_OPTIONS.find((r) => r.value === role);
  if (!opt) throw new Error(`Unknown role ${role}`);
  const touchables = renderer.root.findAllByType(
    "TouchableOpacity" as unknown as React.ComponentType,
  );
  for (const touchable of touchables) {
    const textNodes = touchable.findAllByType(
      "Text" as unknown as React.ComponentType,
    );
    const labels = textNodes.map((t: TestRenderer.ReactTestInstance) =>
      flattenChildren(t.children as ReactNode),
    );
    if (labels.includes(opt.label)) {
      act(() => {
        const onPress = touchable.props.onPress as (() => void) | undefined;
        if (onPress) onPress();
      });
      return;
    }
  }
  throw new Error(`Role option "${opt.label}" not found in current view`);
}

function advance(renderer: TestRenderer.ReactTestRenderer, label: string) {
  const btn = findPrimaryButton(renderer, label);
  act(() => {
    const onPress = btn.props.onPress as (() => void) | undefined;
    if (onPress) onPress();
  });
}

function renderFlow(): TestRenderer.ReactTestRenderer {
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(
      React.createElement(OnboardingFlow, { visible: true, onClose: () => {} }),
    );
  });
  return renderer;
}

describe("OnboardingFlow — initial render", () => {
  it("starts on the welcome step", () => {
    const renderer = renderFlow();
    const text = getAllText(renderer).join("\n");
    expect(text).toContain("Welcome to");
    expect(text).toContain("MilFi");
    expect(text).toContain("BUILT FOR THOSE WHO SERVE");
  });

  it("shows the role picker after Get Started, with all four role options", () => {
    const renderer = renderFlow();
    advance(renderer, "Get Started");
    const text = getAllText(renderer).join("\n");
    expect(text).toContain("FIRST, A QUICK QUESTION");
    expect(text).toContain("Who's using MilFi?");
    for (const opt of ROLE_OPTIONS) {
      expect(text).toContain(opt.label);
      expect(text).toContain(opt.sublabel);
    }
  });
});

describe.each(["service_member", "spouse", "veteran"] as const)(
  "OnboardingFlow — military flow for %s",
  (role) => {
    it(`walks welcome → role → rank → location → summary and uses ${role}-specific copy`, () => {
      const renderer = renderFlow();
      const expectedSteps = stepsForRole(role);
      expect(expectedSteps).toEqual([
        "welcome",
        "role",
        "rank",
        "location",
        "summary",
      ]);

      // welcome → role
      advance(renderer, "Get Started");
      // pick role
      selectRole(renderer, role);
      // role → rank
      advance(renderer, "Continue");

      const rankCopy = onboardingRankCopy(role);
      let text = getAllText(renderer).join("\n");
      expect(text).toContain("STEP 2 OF 4");
      expect(text).toContain(rankCopy.title);
      expect(text).toContain(rankCopy.body);
      expect(text).toContain(rankCopy.rankLabel);
      expect(text).toContain(rankCopy.yearsLabel);

      // rank → location
      advance(renderer, "Continue");
      const locCopy = locationCopy(role);
      text = getAllText(renderer).join("\n");
      expect(text).toContain("STEP 3 OF 4");
      expect(text).toContain(locCopy.title);
      expect(text).toContain(locCopy.body);
      expect(text).toContain(locCopy.locationLabel);

      // location → summary
      advance(renderer, "Continue");
      const sumCopy = summaryCopy(role, "E-4");
      text = getAllText(renderer).join("\n");
      expect(text).toContain("STEP 4 OF 4");
      expect(text).toContain(sumCopy.title);
      expect(text).toContain(sumCopy.body);
      expect(text).toContain(sumCopy.totalLabel);
      // The military close-out CTA is "Open Dashboard"
      expect(isMilitaryRole(role)).toBe(true);
      expect(text).toContain("Open Dashboard");
    });
  },
);

describe("OnboardingFlow — family (non-military) flow", () => {
  it("walks welcome → role → family-summary and skips rank & location", () => {
    const renderer = renderFlow();
    expect(stepsForRole("family")).toEqual([
      "welcome",
      "role",
      "family-summary",
    ]);

    advance(renderer, "Get Started");
    selectRole(renderer, "family");
    advance(renderer, "Continue");

    const text = getAllText(renderer).join("\n");

    // family-summary content
    expect(text).toContain("YOU'RE ALL SET");
    expect(text).toContain("Welcome to the team.");
    expect(text).toContain("Budget & expense tracking");
    expect(text).toContain("Open MilFi");

    // Crucially: we must NOT have routed to the rank or location screens.
    // Their unique copy from the helpers should be absent.
    const rankCopy = onboardingRankCopy("family");
    const locCopy = locationCopy("family");
    expect(text).not.toContain(rankCopy.body);
    expect(text).not.toContain(locCopy.body);
    expect(text).not.toContain("STEP 2 OF 4");
    expect(text).not.toContain("STEP 3 OF 4");
    expect(text).not.toContain("STEP 4 OF 4");
    expect(text).not.toContain("ESTIMATED MONTHLY PAY");
  });

  it("never reaches a rank or location screen no matter how many times Continue is tapped", () => {
    const renderer = renderFlow();
    advance(renderer, "Get Started");
    selectRole(renderer, "family");

    // Tap "Continue" up to 5 times — once we reach the last step the button
    // becomes "Open MilFi" and findPrimaryButton would throw if we kept asking
    // for "Continue", which is itself a useful guard against any flow regression
    // that adds extra steps.
    for (let i = 0; i < 5; i++) {
      const text = getAllText(renderer).join("\n");
      if (text.includes("Open MilFi")) break;
      advance(renderer, "Continue");
    }

    const finalText = getAllText(renderer).join("\n");
    expect(finalText).toContain("Open MilFi");
    expect(finalText).not.toContain(onboardingRankCopy("family").title);
    expect(finalText).not.toContain(locationCopy("family").title);
  });
});

describe("OnboardingFlow — server profile upsert on finish", () => {
  it("sends payGrade, yearsOfService, and zipCode for a military role", async () => {
    const renderer = renderFlow();
    advance(renderer, "Get Started");
    selectRole(renderer, "service_member");
    advance(renderer, "Continue"); // role -> rank
    advance(renderer, "Continue"); // rank -> location
    advance(renderer, "Continue"); // location -> summary
    await act(async () => {
      const finish = findPrimaryButton(renderer, "Open Dashboard");
      const onPress = finish.props.onPress as (() => Promise<void>) | undefined;
      if (onPress) await onPress();
    });

    expect(upsertMutateAsyncMock).toHaveBeenCalledTimes(1);
    const arg = upsertMutateAsyncMock.mock.calls[0]?.[0] as
      | { data: Record<string, unknown> }
      | undefined;
    expect(arg?.data.userRole).toBe("service_member");
    expect(arg?.data.payGrade).toBe("E-4");
    expect(arg?.data.yearsOfService).toBe(0);
    expect(typeof arg?.data.zipCode).toBe("string");
    expect((arg?.data.zipCode as string).length).toBeGreaterThan(0);
  });

  it("sends only userRole for a non-military role", async () => {
    const renderer = renderFlow();
    advance(renderer, "Get Started");
    selectRole(renderer, "family");
    advance(renderer, "Continue"); // role -> family-summary
    await act(async () => {
      const finish = findPrimaryButton(renderer, "Open MilFi");
      const onPress = finish.props.onPress as (() => Promise<void>) | undefined;
      if (onPress) await onPress();
    });

    expect(upsertMutateAsyncMock).toHaveBeenCalledTimes(1);
    const arg = upsertMutateAsyncMock.mock.calls[0]?.[0] as
      | { data: Record<string, unknown> }
      | undefined;
    expect(arg?.data).toEqual({ userRole: "family" });
  });
});

describe("OnboardingFlow — total step count via tap-to-finish", () => {
  it.each([
    ["service_member", 5, "Open Dashboard"],
    ["spouse", 5, "Open Dashboard"],
    ["veteran", 5, "Open Dashboard"],
    ["family", 3, "Open MilFi"],
  ] as const)(
    "%s onboarding takes exactly %d steps and ends with %s",
    (role, expectedTotal, finalLabel) => {
      const renderer = renderFlow();
      // Step 1 is the welcome screen ("Get Started").
      advance(renderer, "Get Started");
      // Step 2 is the role picker. Selecting a role doesn't advance — that's
      // the "Continue" tap that follows.
      selectRole(renderer, role);

      // We've already consumed 1 advance ("Get Started"). The remaining
      // (expectedTotal - 2) intermediate steps each need a "Continue", and
      // the last step shows finalLabel instead of "Continue".
      const continuesNeeded = expectedTotal - 2;
      for (let i = 0; i < continuesNeeded; i++) {
        advance(renderer, "Continue");
      }
      const text = getAllText(renderer).join("\n");
      expect(text).toContain(finalLabel);
      // And: by this point "Continue" should no longer be the primary CTA.
      expect(() => findPrimaryButton(renderer, "Continue")).toThrow();
    },
  );
});
