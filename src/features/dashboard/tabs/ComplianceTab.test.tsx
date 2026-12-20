import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ComplianceTab } from "./ComplianceTab";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, vars?: Record<string, string>) =>
    vars?.code ? `${key}:${vars.code}` : key,
}));

describe("ComplianceTab", () => {
  it("renderiza el veredicto del scorecard tras fetch exitoso", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              scorecard: {
                percent: 0,
                verdict: "critical",
                controls: [
                  { controlCode: "A.5.1", theme: "a5-organizational", titleEs: "Políticas", titleEn: "Policies", status: "no_signal", findingRefs: [] },
                ],
              },
            }),
        } as unknown as Response)
      )
    );
    render(<ComplianceTab projectId="p1" />);
    expect(await screen.findByText(/critical/)).toBeTruthy();
  });
});
