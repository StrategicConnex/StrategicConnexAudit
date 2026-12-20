import { describe, expect, it } from "vitest";
import { ISO27001_ANNEX_A } from "./iso27001-annex-a";

describe("ISO27001_ANNEX_A", () => {
  it("tiene exactamente 93 controles", () => {
    expect(ISO27001_ANNEX_A.controls).toHaveLength(93);
  });

  it("los códigos son únicos y están en el rango del Anexo A", () => {
    const codes = ISO27001_ANNEX_A.controls.map((c) => c.code);
    expect(new Set(codes).size).toBe(93);
    for (const code of codes) {
      expect(code).toMatch(/^A\.(5|6|7|8)\.\d{1,2}$/);
    }
  });

  it("los totales por tema son 37/8/14/34", () => {
    const byTheme = new Map<string, number>();
    for (const c of ISO27001_ANNEX_A.controls) {
      byTheme.set(c.theme, (byTheme.get(c.theme) ?? 0) + 1);
    }
    expect(byTheme.get("a5-organizational")).toBe(37);
    expect(byTheme.get("a6-people")).toBe(8);
    expect(byTheme.get("a7-physical")).toBe(14);
    expect(byTheme.get("a8-technological")).toBe(34);
  });

  it("cada control tiene título es/en no vacío", () => {
    for (const c of ISO27001_ANNEX_A.controls) {
      expect(c.titleEs.trim()).not.toBe("");
      expect(c.titleEn.trim()).not.toBe("");
    }
  });
});
