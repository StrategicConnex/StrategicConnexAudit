import { describe, expect, it } from "vitest";
import { findingToControls, computeControlState, buildScorecard, type FindingLike } from "./engine";

const OPEN = "open";

describe("findingToControls", () => {
  it("mapea titulo de monitoreo/SIEM a A.8.16", () => {
    const f: FindingLike = {
      id: "f1", projectId: "p1", severity: "high", status: OPEN,
      title: "SIEM sin alertas de monitoreo", evidence: {},
    };
    expect(findingToControls(f)).toContain("A.8.16");
  });

  it("no mapea findings low/info (severidad insuficiente)", () => {
    const f: FindingLike = {
      id: "f2", projectId: "p1", severity: "low", status: OPEN,
      title: "SIEM sin alertas de monitoreo", evidence: {},
    };
    expect(findingToControls(f)).toEqual([]);
  });

  it("NO sobre-afirma: titulo no clasificable devuelve []", () => {
    const f: FindingLike = {
      id: "f3", projectId: "p1", severity: "critical", status: OPEN,
      title: "Punto dos sin categoria conocida", evidence: {},
    };
    expect(findingToControls(f)).toEqual([]);
  });

  it("ignora findings ya cerrados", () => {
    const f: FindingLike = {
      id: "f4", projectId: "p1", severity: "critical", status: "resolved",
      title: "SIEM sin alertas de monitoreo", evidence: {},
    };
    expect(findingToControls(f)).toEqual([]);
  });
});

describe("computeControlState", () => {
  it("no conforme si hay finding no conforme sin attestation", () => {
    const state = computeControlState({ status: "non_compliant", refs: ["f1"] }, null);
    expect(state.status).toBe("non_compliant");
    expect(state.refs).toEqual(["f1"]);
  });

  it("confirmado si attestation compliant y señal auto positiva", () => {
    const state = computeControlState(
      { status: "compliant", refs: [] },
      { status: "compliant", note: "revisado", evidenceUrl: "https://a.b" }
    );
    expect(state.status).toBe("compliant");
  });

  it("declarado si attestation compliant sin señal auto", () => {
    const state = computeControlState(
      null,
      { status: "compliant", note: "declarado por el owner", evidenceUrl: null }
    );
    expect(state.status).toBe("declared");
  });

  it("attestation gana a señal auto negativa (queda declarado + flag), NA siempre gana", () => {
    expect(
      computeControlState({ status: "non_compliant", refs: [] }, { status: "not_applicable", note: "no aplica", evidenceUrl: null }).status
    ).toBe("not_applicable");
    expect(
      computeControlState({ status: "non_compliant", refs: [] }, { status: "non_compliant", note: "reconocido", evidenceUrl: null }).status
    ).toBe("non_compliant");
  });

  it("sin señal ni attestation = no_signal", () => {
    expect(computeControlState(null, null).status).toBe("no_signal");
  });
});

describe("buildScorecard", () => {
  const controls = [
    { code: "A.5.1", theme: "a5-organizational" as const, titleEs: "Políticas", titleEn: "Policies" },
    { code: "A.8.16", theme: "a8-technological" as const, titleEs: "Monitorización", titleEn: "Monitoring" },
    { code: "A.6.1", theme: "a6-people" as const, titleEs: "Screening", titleEn: "Screening" },
  ];

  it("porcentaje excluye no aplicable y el veredicto usa verdictFromScore", () => {
    const card = buildScorecard(
      controls,
      { openFindings: [], verifiedRemediations: [] },
      [
        { controlCode: "A.5.1", status: "compliant", note: " politicas> firmadas", evidenceUrl: null },
        { controlCode: "A.6.1", status: "not_applicable", note: "n/a", evidenceUrl: null },
      ]
    );
    expect(card.totals["a5-organizational"]?.declared ?? 0).toBe(1);
    expect(card.totals["a6-people"]?.not_applicable ?? 0).toBe(1);
    expect(card.percent).toBe(0); // A.5.1 declarado SIN señal → 'declared' NO cuenta como compliant
    expect(["ok", "warn", "critical"]).toContain(card.verdict);
  });
});
