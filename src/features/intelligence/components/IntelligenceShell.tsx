"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useIntelligenceStore } from "../stores/intelligence-store";
import { useInvestigationRealtime } from "../hooks/useInvestigationRealtime";
import { useApiHealth } from "../hooks/useApiHealth";
import { useMailHealthStatus } from "../hooks/useMailHealthStatus";
import { useAiChat } from "../hooks/useAiChat";
import GlobalTargetCommand from "./GlobalTargetCommand";
import ToolCatalog from "./ToolCatalog";
import { ApiHealthBadge } from "./ApiHealthBadge";
import { QuickMetricsHud } from "./QuickMetricsHud";
import { MailHealthScorecard } from "./MailHealthScorecard";
import { TelemetryTimeline } from "./TelemetryTimeline";
import { EvidencesList } from "./EvidencesList";
import { AiCopilotSidebar } from "./AiCopilotSidebar";
import { Terminal, ArrowLeft, Download, Sparkles, Menu, X, Loader2 } from "lucide-react";
import { LiveMetricsBar } from "@/features/dashboard/LiveMetricsBar";

const TopologyView = dynamic(
  () => import("./TopologyView").then((mod) => ({ default: mod.TopologyView })),
  {
    loading: () => (
      <div className="space-y-4 animate-pulse">
        <div className="h-4 w-64 bg-surface-muted rounded" />
        <div className="h-[600px] bg-surface-muted rounded-xl" />
      </div>
    ),
  }
);

// ─── Tab Types ──────────────────────────────────────────────────────────────

type TabId = "telemetry" | "evidence" | "topology";

const TABS: { id: TabId; label: string; countKey?: "events" | "findings" }[] = [
  { id: "telemetry", label: "Línea de Tiempo y Eventos", countKey: "events" },
  { id: "evidence", label: "Evidencias Encontradas", countKey: "findings" },
  { id: "topology", label: "Superficie de Ataque" },
];

// ─── Component ──────────────────────────────────────────────────────────────

interface IntelligenceShellProps {
  projectId?: string;
}

export default function IntelligenceShell({ projectId }: IntelligenceShellProps) {
  // State from Zustand
  const {
    activeInvestigationId, aiSidebarOpen, toggleAiSidebar,
    selectedToolId, selectedEvidenceId, selectEvidence,
  } = useIntelligenceStore();

  // Custom hooks
  const { investigation, findings, events } = useInvestigationRealtime(activeInvestigationId);
  const { health: apiHealth, loading: healthLoading, refresh: refreshHealth } = useApiHealth();
  const mailStatus = useMailHealthStatus(findings, activeInvestigationId);
  const {
    messages,
    isGenerating,
    suggestion,
    sendMessage,
    requestRemediationPlan,
    stopGenerating,
    clearChat,
    addAssistantMessage,
    dismissSuggestion,
  } = useAiChat({
    projectId,
    investigationId: activeInvestigationId,
  });

  // Local state
  const [aiMessage, setAiMessage] = useState("");
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("telemetry");
  const [isMobileCatalogOpen, setIsMobileCatalogOpen] = useState(false);

  // Auto-respond when a tool is selected
  useEffect(() => {
    if (selectedToolId) {
      addAssistantMessage(
        `Has seleccionado la herramienta \`${selectedToolId}\`. Si tienes un objetivo ingresado, esta prueba pasiva recopilará metadatos valiosos.`
      );
    }
  }, [selectedToolId, addAssistantMessage]);

  // ─── Handlers ──────────────────────────────────────────────────────────

  const handleExportPdf = useCallback(async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      // Dynamic imports: modern-screenshot + jsPDF only load when the user
      // actually exports - keeps them out of the /intelligence route bundle.
      const { exportIntelligenceToPdf } = await import("@/shared/utils/exportIntelligencePdf");
      const targetName = investigation?.target || "Onboarding-Demo";
      const filename = `Reporte-Seguridad-${targetName}-${new Date().toISOString().split("T")[0]}.pdf`;
      const success = await exportIntelligenceToPdf("intelligence-report-content", filename, targetName);
      if (!success) alert("Error al exportar el reporte PDF.");
    } catch (e) {
      console.error("PDF Export Error:", e);
    } finally {
      setIsExportingPdf(false);
    }
  }, [isExportingPdf, investigation]);

  const handleSendAi = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!aiMessage.trim()) return;
      void sendMessage(aiMessage);
      setAiMessage("");
    },
    [aiMessage, sendMessage],
  );

  const handleRequestRemediation = useCallback((investigationId?: string) => {
    const target = investigationId ?? activeInvestigationId;
    if (target) requestRemediationPlan(target);
  }, [activeInvestigationId, requestRemediationPlan]);

  // Cita verificada → abre la pestaña de evidencias con el hallazgo visible.
  const handleOpenReference = useCallback((findingId: string) => {
    setActiveTab("evidence");
    selectEvidence(findingId);
  }, [selectEvidence]);

  // Fallback sin JS: /intelligence?evidence=<id> abre el hallazgo al cargar.
  // Se aplica tras el primer paint para no romper la hidratación SSR.
  useEffect(() => {
    const evidenceId = new URLSearchParams(window.location.search).get("evidence");
    if (!evidenceId) return;
    const frame = requestAnimationFrame(() => {
      setActiveTab("evidence");
      selectEvidence(evidenceId);
    });
    return () => cancelAnimationFrame(frame);
  }, [selectEvidence]);

  const handleScanSuccess = useCallback(
    (id: string) => {
      addAssistantMessage(`¡Investigación iniciada! ID: \`${id}\`. Analizando SPF, DMARC y DNS en segundo plano.`);
    },
    [addAssistantMessage],
  );

  const hasActiveInvestigation = !!activeInvestigationId;
  const isRunning = investigation?.status === "running" || investigation?.status === "queued";

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans radar-grid">
      {/* Mobile Catalog Trigger */}
      <button
        onClick={() => setIsMobileCatalogOpen(!isMobileCatalogOpen)}
        aria-label={isMobileCatalogOpen ? "Cerrar catálogo de herramientas" : "Abrir catálogo de herramientas"}
        className="lg:hidden fixed bottom-5 right-5 z-50 flex items-center justify-center w-12 h-12 rounded-full bg-chartreuse text-background shadow-2xl hover:scale-105 active:scale-95 transition-[color,background-color,box-shadow,transform]"
      >
        {isMobileCatalogOpen ? <X aria-hidden="true" className="w-5 h-5" /> : <Menu aria-hidden="true" className="w-5 h-5" />}
      </button>

      {/* 1. LEFT PANEL: Tool Directory */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-80 shrink-0 border-r border-border bg-background transform lg:translate-x-0 lg:static transition-transform duration-300 ease-out ${
          isMobileCatalogOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-full p-4">
          <ToolCatalog />
        </div>
      </aside>

      {isMobileCatalogOpen && (
        <button
          onClick={() => setIsMobileCatalogOpen(false)}
          aria-label="Cerrar catálogo"
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden cursor-default"
        />
      )}

      {/* 2. CENTER PANEL */}
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-background ambient-mesh">
        {/* Top Command HUD */}
        <section className="relative p-4 sm:p-6 border-b border-border bg-muted/30 flex flex-col space-y-4 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent animate-scan-pulse" />
            <div className="absolute top-1 left-[15%] w-2 h-2 rounded-full bg-emerald-400/20 animate-ping" />
            <div className="absolute top-1 right-[25%] w-1 h-1 rounded-full bg-cyan-400/30 animate-ping" style={{ animationDelay: "0.5s" }} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                href="/dashboard"
                aria-label="Volver al Dashboard"
                className="flex items-center justify-center w-8 h-8 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:border-secondary active:scale-95 transition-[color,background-color,border-color,transform]"
                title="Volver al Dashboard"
              >
                <ArrowLeft aria-hidden="true" className="w-4.5 h-4.5" />
              </Link>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-foreground font-mono flex items-center space-x-2 group/title">
                  <Terminal className="w-5 h-5 text-chartreuse scan-pulse" />
                  <span className="group-hover/title:animate-glitch transition-colors">Auditoría de Red Activa</span>
                </h1>
                <p className="text-xs text-muted-fg mt-0.5">Consola diagnóstica modular de seguridad perimetral y DNS.</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <ApiHealthBadge health={apiHealth} loading={healthLoading} onRefresh={refreshHealth} />

              <button
                onClick={handleExportPdf}
                disabled={isExportingPdf}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-border bg-muted text-muted-fg hover:text-foreground hover:border-border text-xs font-mono transition-[color,background-color,border-color,opacity,transform] active:scale-95 disabled:opacity-50"
                title="Exportar reporte PDF"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-chartreuse" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{isExportingPdf ? "Generando..." : "Reporte PDF"}</span>
              </button>

              <button
                onClick={toggleAiSidebar}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                  aiSidebarOpen
                    ? "bg-chartreuse/10 text-chartreuse border-chartreuse/20"
                    : "bg-muted border-border text-muted-fg hover:text-foreground"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Copilot AI</span>
              </button>
            </div>
          </div>

          {projectId && (
          <GlobalTargetCommand projectId={projectId} onSuccess={handleScanSuccess} />
        )}
        </section>

        {/* Central Workspace */}
        <section className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin animate-fade-in">
          <div id="intelligence-report-content" className="space-y-6">
            <QuickMetricsHud investigation={investigation} />
            <MailHealthScorecard status={mailStatus} />

            {isRunning && (
              <div className="p-4 bg-purple-950/20 border border-purple-500/20 rounded-xl flex items-center space-x-3 text-xs text-purple-300">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400 shrink-0" />
                <span>Ejecutando suite de escaneo. Los eventos se transmitirán en vivo en la consola inferior.</span>
              </div>
            )}

            {/* Tab Navigation */}
            <div className="border-b border-border flex items-center space-x-4">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-2.5 text-xs font-mono uppercase tracking-wide border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-chartreuse text-foreground font-semibold"
                      : "border-transparent text-muted-fg hover:text-muted-fg"
                  }`}
                >
                  {tab.label}
                  {tab.countKey === "events" && hasActiveInvestigation && <span> ({events.length})</span>}
                  {tab.countKey === "findings" && hasActiveInvestigation && <span> ({findings.length})</span>}
                </button>
              ))}
            </div>

            {activeTab === "telemetry" && (
              <TelemetryTimeline
                events={events}
                isActive={hasActiveInvestigation}
              />
            )}

            {activeTab === "evidence" && (
              <EvidencesList
                findings={findings}
                selectedEvidenceId={selectedEvidenceId}
                onSelectEvidence={selectEvidence}
              />
            )}

            {activeTab === "topology" && projectId && <TopologyView projectId={projectId} />}
          </div>
        </section>
      </main>

      {/* 3. RIGHT PANEL: AI Copilot */}
      <AiCopilotSidebar
        isOpen={aiSidebarOpen}
        onToggle={toggleAiSidebar}
        messages={messages}
        inputValue={aiMessage}
        onInputChange={setAiMessage}
        onSubmit={handleSendAi}
        isGenerating={isGenerating}
        onStop={stopGenerating}
        onClearHistory={clearChat}
        onRequestRemediation={handleRequestRemediation}
        hasActiveInvestigation={hasActiveInvestigation}
        investigationStatus={investigation?.status}
        suggestion={suggestion}
        onDismissSuggestion={dismissSuggestion}
        onOpenReference={handleOpenReference}
      />

      {projectId && (
        <LiveMetricsBar projectId={projectId} investigationId={activeInvestigationId ?? undefined} />
      )}
    </div>
  );
}
