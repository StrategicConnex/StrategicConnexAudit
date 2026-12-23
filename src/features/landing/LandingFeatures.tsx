import {
  Radar,
  Crosshair,
  Code2,
  FileText,
  Map as MapIcon,
  BellRing,
  Activity,
  Swords,
  Puzzle,
  Languages,
} from "lucide-react";

/**
 * Grid de funcionalidades (skeleton). Etiquetas tomadas del README verificado;
 * sin métricas inventadas. Fase 4: textos a messages/ (landing.features.*).
 */
const FEATURES = [
  {
    icon: Radar,
    title: "Descubrimiento continuo de activos",
    body: "DNS brute force, logs de Certificate Transparency y detección de shadow assets, orquestado cada 6 h.",
  },
  {
    icon: Crosshair,
    title: "MITRE ATT&CK mapping",
    body: "Cada hallazgo se mapea a técnicas MITRE con badge y dashboard de cobertura por táctica.",
  },
  {
    icon: Code2,
    title: "API pública REST + Swagger",
    body: "Endpoints con API Key, rate limiting por key, spec OpenAPI 3.0 y playground interactivo.",
  },
  {
    icon: FileText,
    title: "Reportes PDF white-label",
    body: "Informe profesional con branding del cliente, gráficos de severidad y exportación CSV.",
  },
  {
    icon: MapIcon,
    title: "Mapa Geo interactivo",
    body: "Visualización GeoIP de activos con Leaflet: markers, clusters y severidad por color.",
  },
  {
    icon: BellRing,
    title: "Alertas SIEM multi-canal",
    body: "Reglas de detección que disparan a Slack, PagerDuty, Splunk y email, con heartbeat.",
  },
  {
    icon: Activity,
    title: "Anomaly detection",
    body: "Z-score móvil sobre latencia y error rate, sin dependencias ML externas.",
  },
  {
    icon: Swords,
    title: "Adversary simulation",
    body: "Escenarios estilo Atomic Red Team cubriendo tácticas MITRE, on-demand y por cron.",
  },
  {
    icon: Puzzle,
    title: "Plugin marketplace",
    body: "Plugins oficiales que se ejecutan como herramientas nativas desde la pestaña de inteligencia.",
  },
  {
    icon: Languages,
    title: "PWA + i18n",
    body: "App instalable con modo offline y push notifications; interfaz es/en.",
  },
];

export function LandingFeatures() {
  return (
    <section id="funcionalidades" className="border-t border-border/60 bg-bg">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
            Funcionalidades
          </h2>
          <p className="mt-3 text-muted-foreground">
            Un panel unificado para la superficie de ataque y la postura técnica.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass-card rounded-lg border border-border bg-card p-5">
              <div className="mb-3 inline-flex rounded-md border border-border bg-surface p-2">
                <f.icon className="h-5 w-5 text-primary" aria-hidden />
              </div>
              <h3 className="font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
