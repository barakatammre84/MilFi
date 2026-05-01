import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import {
  SAMPLE_LES_E5_ARMY,
  SAMPLE_LES_FIXTURES,
  parseLesText,
  annotateLes,
} from "@workspace/les-parser";

vi.mock("@workspace/api-client-react", () => ({
  useGetUserProfile: () => ({ data: null }),
}));

vi.mock("@clerk/react", () => ({
  Show: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock("wouter", () => ({
  Link: ({ children, ...props }: { children: ReactNode } & Record<string, unknown>) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock("@/components/pro-subnav", () => ({ ProSubnav: () => null }));

import { LesDecoderPage } from "../les-decoder";

function buildSampleResponse() {
  const parsed = parseLesText(SAMPLE_LES_E5_ARMY.text);
  const annotated = annotateLes(parsed, {
    hasDependents: SAMPLE_LES_E5_ARMY.hasDependents,
    payGrade: "E-5",
  });
  return annotated;
}

describe("LesDecoderPage — Try a sample LES", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === "string" ? input : input.toString();
        if (url.includes("/api/les/parse-text")) {
          return new Response(JSON.stringify(buildSampleResponse()), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        if (url.includes("/api/les/event")) {
          return new Response(JSON.stringify({ success: true }), { status: 200 });
        }
        return new Response("not found", { status: 404 });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("loads the bundled E-5 sample and renders decoded line items inline", async () => {
    const user = userEvent.setup();
    render(<LesDecoderPage />);

    const sampleBtn = await screen.findByTestId("button-try-sample");
    expect(sampleBtn).toBeInTheDocument();

    // Open the picker, then choose the E-5 demo profile.
    await user.click(sampleBtn);
    const e5Item = await screen.findByTestId(`menu-item-sample-${SAMPLE_LES_E5_ARMY.id}`);
    await user.click(e5Item);

    const resultView = await screen.findByTestId("result-view", {}, { timeout: 5000 });
    expect(resultView).toBeInTheDocument();

    expect(await screen.findByTestId("banner-reconciled")).toBeInTheDocument();

    const basePay = within(resultView).getByTestId("line-BASE PAY");
    expect(basePay).toHaveTextContent(/3,390\.90/);
    const bah = within(resultView).getByTestId("line-BAH");
    expect(bah).toHaveTextContent(/1,413\.00/);
    const bas = within(resultView).getByTestId("line-BAS");
    expect(bas).toHaveTextContent(/452\.56/);
    expect(within(resultView).getByTestId("line-FITW")).toHaveTextContent(/254\.32/);
    expect(within(resultView).getByTestId("line-FICA-SS")).toHaveTextContent(/210\.24/);
    expect(within(resultView).getByTestId("line-TSP")).toHaveTextContent(/169\.55/);
    expect(within(resultView).getByTestId("line-SAVINGS")).toHaveTextContent(/300\.00/);

    const fetchMock = (globalThis as { fetch: ReturnType<typeof vi.fn> }).fetch;
    await waitFor(() => {
      const calls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(calls.some((u) => u.includes("/api/les/parse-text"))).toBe(true);
      expect(calls.some((u) => u.includes("/api/les/event"))).toBe(true);
    });
    const parseCall = fetchMock.mock.calls.find((c) =>
      String(c[0]).includes("/api/les/parse-text"),
    );
    const parseBody = JSON.parse(String((parseCall![1] as RequestInit).body));
    expect(parseBody.text).toBe(SAMPLE_LES_E5_ARMY.text);
    expect(parseBody.hasDependents).toBe(true);
    expect(parseBody.payGrade).toBe("E-5");
  });

  it("shows anomaly highlight badges on every sample in the picker before selection", async () => {
    const user = userEvent.setup();
    render(<LesDecoderPage />);

    const sampleBtn = await screen.findByTestId("button-try-sample");
    await user.click(sampleBtn);

    for (const fixture of SAMPLE_LES_FIXTURES) {
      const item = await screen.findByTestId(`menu-item-sample-${fixture.id}`);
      const highlights = within(item).getByTestId(`sample-highlights-${fixture.id}`);
      for (const highlight of fixture.anomalyHighlights) {
        expect(within(highlights).getByText(highlight)).toBeInTheDocument();
      }
    }
  });

  it("renders the DFAS sample PDF reference link in a new tab", async () => {
    render(<LesDecoderPage />);
    const link = await screen.findByTestId("link-what-is-les");
    expect(link).toHaveAttribute("href", expect.stringContaining("sample-les.pdf"));
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});
