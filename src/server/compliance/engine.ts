import type { ControlDefinition, ThemeKind } from "./catalog/iso27001-annex-a";
import { ISO27001_ANNEX_A } from "./catalog/iso27001-annex-a";
import { verdictFromScore } from "@/server/reports/exec-summary";

export type ControlStatus =
  | "compliant" // confirmado por señal auto o attestation con señal positiva
  | "non_compliant" // findings abiertos mapeados (o attestation non_compliant)
  | "not_applicable" // solo attestation
  | "declared" // attestation compliant SIN señal auto
  | "no_signal"; // sin attestation ni señal → pendiente de declaración

export interface FindingLike {
  id: string;
  projectId: string;
  severity: string;
  status: string;
  title: string;
  evidence: unknown;
}

export interface AttestationDTO {
  controlCode: string;
  status: "compliant" | "non_compliant" | "not_applicable";
  note: string | null;
  evidenceUrl: string | null;
}

export interface EvaluationContext {
  openFindings: FindingLike[];
  verifiedRemediations: Array<{
    title: string | null;
    vulnerabilityTitle: string | null;
    assessmentId: string | null;
  }>;
}

type AutoSignal = { status: "compliant" | "non_compliant"; refs: string[] } | null;

// Reglas deterministas RESTRINGIDAS (anti sobre-afirmación; lección B3 de la auditoría).
// Solo matchean cuando la correspondencia es inequívoca. Cambiar aquí = actualizar engine.test.ts.
const RULES: Array<{ code: string; patterns: RegExp[] }> = [
  { code: "A.8.16", patterns: [/\b(si?e?m|monitore[oó]|monitoring|alertas)\b/i] },
  { code: "A.8.15", patterns: [/\b(log(ging)?|registro(s)? de auditor[ií]a)\b/i] },
  { code: "A.8.5", patterns: [/\b(autenticaci[oó]n|mfa|2fa|credencial(es)?)\b/i] },
  { code: "A.8.2", patterns: [/\b(privileg|admin(r)?(istrador)?|root|superuser)\b/i] },
  { code: "A.8.8", patterns: [/\b(vulnerab|cve|parche|patch)\b/i] },
  { code: "A.8.7", patterns: [/\b(malware|virus|troyano|ransomware)\b/i] },
  { code: "A.8.12", patterns: [/\b(fuga|leak|filtraci[oó]n)\b/i] },
  { code: "A.8.13", patterns: [/\b(backup|respaldo|copia de seguridad)\b/i] },
  { code: "A.8.24", patterns: [/\b(tls|ssl|cifra|cifrado|crypto)\b/i] },
  { code: "A.8.28", patterns: [/\b(xss|sql injection|rce|csrf)\b/i] },
  { code: "A.5.15", patterns: [/\b(control de acceso|access control)\b/i] },
  { code: "A.5.16", patterns: [/\b(identidad|identity|usuario(s)? duplicad|sso)\b/i] },
  { code: "A.5.18", patterns: [/\b(permisos|rbac|derechos de acceso)\b/i] },
  { code: "A.8.20", patterns: [/\b(firewall|puerto(s)?|exposici[oó]n de red)\b/i] },
];

const BLOCKING_SEVERITIES = new Set(["medium", "high", "critical"]);
const OPEN_STATUS = "open";

export function findingToControls(finding: FindingLike): string[] {
  if (finding.status !== OPEN_STATUS) return [];
  if (!BLOCKING_SEVERITIES.has(finding.severity)) return [];
  const codes: string[] = [];
  for (const rule of RULES) {
    if (rule.patterns.some((p) => p.test(finding.title))) codes.push(rule.code);
  }
  return codes;
}

export function computeControlState(
  auto: AutoSignal,
  attestation: AttestationDTO | null
): { status: ControlStatus; refs: string[] } {
  if (attestation?.status === "not_applicable") return { status: "not_applicable", refs: [] };
  if (auto?.status === "non_compliant") return { status: "non_compliant", refs: auto.refs };
  if (attestation?.status === "non_compliant") return { status: "non_compliant", refs: [] };
  if (auto?.status === "compliant") return { status: "compliant", refs: [] };
  if (attestation?.status === "compliant") return { status: "declared", refs: [] };
  return { status: "no_signal", refs: [] };
}

type StatusKey = ControlStatus;

export interface Scorecard {
  frameworkId: string;
  percent: number;
  verdict: string;
  totals: Record<ThemeKind, Partial<Record<StatusKey, number>>>;
  controls: Array<{
    controlCode: string;
    theme: ThemeKind;
    titleEs: string;
    titleEn: string;
    status: ControlStatus;
    findingRefs: string[];
  }>;
}

const THEME_ORDER: ThemeKind[] = ["a5-organizational", "a6-people", "a7-physical", "a8-technological"];

export function buildScorecard(
  controls: ControlDefinition[],
  ctx: EvaluationContext,
  attestations: AttestationDTO[]
): Scorecard {
  const attByCode = new Map(attestations.map((a) => [a.controlCode, a]));

  // señal auto: findings abiertos mapeados → non_compliant;
  // remediation verified con vulnerabilityTitle == titulo de un finding mapeado → compliant SIEMPRE que ese control no tenga findings abiertos.
  const mappedFindings = ctx.openFindings
    .map((f) => ({ id: f.id, codes: findingToControls(f) }))
    .filter((m) => m.codes.length > 0);

  const openByControl = new Map<string, string[]>();
  for (const m of mappedFindings) {
    for (const code of m.codes) {
      openByControl.set(code, [...(openByControl.get(code) ?? []), m.id]);
    }
  }

  const verifiedByControl = new Set<string>();
  const openTitles = new Set(ctx.openFindings.map((f) => f.title.toLowerCase()));
  for (const r of ctx.verifiedRemediations) {
    const title = (r.vulnerabilityTitle ?? r.title)?.toLowerCase();
    if (title && openTitles.has(title)) continue; // hay finding abierto equivalente → la remediación no confirma
    // el remedio verificado solo aporta señal a un control si existe un finding mapeado con ese titulo (cerrado o el propio)
    // implementación MVP: matching por título contra el mapa de reglas del catálogo
    for (const rule of RULES) {
      if (rule.patterns.some((p) => p.test(title ?? ""))) verifiedByControl.add(rule.code);
    }
  }

  const results: Scorecard["controls"] = [];
  for (const control of controls) {
    const openRefs = openByControl.get(control.code) ?? [];
    let auto: AutoSignal = null;
    if (openRefs.length > 0) auto = { status: "non_compliant", refs: openRefs };
    else if (verifiedByControl.has(control.code)) auto = { status: "compliant", refs: [] };
    const state = computeControlState(auto, attByCode.get(control.code) ?? null);
    results.push({
      controlCode: control.code,
      theme: control.theme,
      titleEs: control.titleEs,
      titleEn: control.titleEn,
      status: state.status,
      findingRefs: state.refs,
    });
  }

  const totals = Object.fromEntries(
    THEME_ORDER.map((t) => [t, {} as Partial<Record<StatusKey, number>>])
  ) as Record<ThemeKind, Partial<Record<StatusKey, number>>>;

  let compliant = 0;
  let nonCompliant = 0;
  let noSignal = 0;
  for (const r of results) {
    totals[r.theme][r.status] = (totals[r.theme][r.status] ?? 0) + 1;
    if (r.status === "compliant") compliant += 1;
    else if (r.status === "non_compliant") nonCompliant += 1;
    else if (r.status === "no_signal") noSignal += 1;
  }

  const denominator = compliant + nonCompliant + noSignal;
  const percent = denominator === 0 ? 0 : Math.round((compliant / denominator) * 100);

  return {
    frameworkId: ISO27001_ANNEX_A.id,
    percent,
    verdict: verdictFromScore(percent),
    totals,
    controls: results,
  };
}
