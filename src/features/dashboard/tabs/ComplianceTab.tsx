"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

type ControlStatus = "compliant" | "non_compliant" | "not_applicable" | "declared" | "no_signal";
type ThemeKind = "a5" | "a6" | "a7" | "a8";

interface ControlRow {
  controlCode: string;
  theme: string;
  titleEs: string;
  titleEn: string;
  status: ControlStatus;
  findingRefs: string[];
}

interface ScorecardResponse {
  scorecard: {
    percent: number;
    verdict: string;
    controls: ControlRow[];
  };
}

const THEME_MAP: Record<string, ThemeKind> = {
  "a5-organizational": "a5",
  "a6-people": "a6",
  "a7-physical": "a7",
  "a8-technological": "a8",
};

export function ComplianceTab({ projectId }: { projectId: string }) {
  const t = useTranslations("compliance");
  const [data, setData] = useState<ScorecardResponse["scorecard"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "compliant" | "non_compliant" | "no_signal">("all");

  useEffect(() => {
    let alive = true;
    fetch(`/api/compliance/iso27001/overview?projectId=${projectId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as ScorecardResponse;
        if (alive) setData(body.scorecard);
      })
      .catch((e: unknown) => {
        if (alive) setError(String((e as Error).message));
      });
    return () => {
      alive = false;
    };
  }, [projectId]);

  const rows = useMemo(() => {
    if (!data) return [];
    const visible =
      filter === "all"
        ? data.controls
        : data.controls.filter((c) =>
            filter === "compliant"
              ? c.status === "compliant" || c.status === "declared"
              : c.status === filter
          );
    return visible;
  }, [data, filter]);

  if (error) return <p className="p-4 text-sm text-red-500">{error}</p>;
  if (!data) return <p className="p-4 text-sm opacity-70">…</p>;

  const chips: Record<ControlStatus, string> = {
    compliant: "bg-emerald-700/30 text-emerald-300",
    declared: "bg-sky-700/30 text-sky-300",
    non_compliant: "bg-red-700/30 text-red-300",
    not_applicable: "bg-stone-700/30 text-stone-300",
    no_signal: "bg-amber-700/30 text-amber-300",
  };

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <span className="text-sm opacity-80">{t("subtitle")}</span>
        <span className="ml-auto text-2xl font-bold">{data.percent}%</span>
        <span className="text-xs uppercase opacity-70">{data.verdict}</span>
      </header>
      <p className="text-xs opacity-70">{t("pendingNotice")}</p>

      <div className="flex gap-2 text-xs">
        {(["all", "compliant", "non_compliant", "no_signal"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded px-2 py-1 ${filter === f ? "bg-primary/20" : ""}`}
          >
            {t(`filter.${f}`)}
          </button>
        ))}
      </div>

      <table className="w-full text-sm">
        <tbody>
          {rows.map((row) => (
            <tr key={row.controlCode} className="border-b border-white/5">
              <td className="py-2 pr-2 font-mono text-xs">{row.controlCode}</td>
              <td className="py-2 pr-2">
                {THEME_MAP[row.theme] ? t(`theme.${THEME_MAP[row.theme]}`) : row.theme}
              </td>
              <td className="py-2 pr-2">{row.titleEs}</td>
              <td className="py-2 pr-2">
                <span className={`rounded px-2 py-0.5 text-xs ${chips[row.status]}`}>
                  {t(`status.${row.status}`)}
                </span>
              </td>
              <td className="py-2 text-right text-xs opacity-70">
                {row.findingRefs.length > 0
                  ? `${row.findingRefs.length} ${t("openFindings")}`
                  : ""}
                <button
                  className="ml-2 rounded border border-white/10 px-2 py-0.5"
                  onClick={async () => {
                    const note =
                      window.prompt(t("attestTitle", { code: row.controlCode })) ?? "";
                    if (!note.trim()) return;
                    const res = await fetch("/api/compliance/iso27001/attestation", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        projectId,
                        controlCode: row.controlCode,
                        status: "compliant",
                        note,
                      }),
                    });
                    if (res.ok) window.location.reload();
                  }}
                >
                  {t("attest")}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
