import { Sparkles } from "lucide-react";

/**
 * Novedades (skeleton). Fuente: marcadores "🆕" del README y roadmap.
 * ⚠️ Antes de publicar, contrastar cada ítem contra el código vigente
 * (regla de honestidad): el README es declarativo.
 */
const WHATS_NEW = [
  {
    title: "Self-RUM",
    body: "El propio scaudit.vercel.app reporta sus Core Web Vitals al proyecto dedicado.",
  },
  {
    title: "Live Streaming Metrics",
    body: "Barra flotante con uptime %, latencia y findings en vivo.",
  },
  {
    title: "Benchmarking vs industria",
    body: "Percentiles P25/P75/P95 con radar chart.",
  },
  {
    title: "Pool IA multi-proveedor con failover",
    body: "OpenRouter primario + failover Groq → Gemini, verificados en vivo.",
  },
  {
    title: "API Keys dashboard",
    body: "Gestión visual de keys con tracking de uso y alertas de expiración.",
  },
];

export function LandingWhatNew() {
  return (
    <section id="novedades" className="border-t border-border/60 bg-card/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" aria-hidden />
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
            Novedades
          </h2>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHATS_NEW.map((n) => (
            <li key={n.title} className="rounded-lg border border-border bg-bg p-5">
              <h3 className="font-semibold text-foreground">{n.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{n.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
