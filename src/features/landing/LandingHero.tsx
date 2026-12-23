import Link from "next/link";
import { ArrowRight, Radar, ShieldAlert, Gauge } from "lucide-react";

/**
 * Hero del landing (skeleton).
 * TODO(imágenes): reemplazar el placeholder del mock por un screenshot REAL
 * del dashboard capturado con Playwright (public/landing/dashboard.webp).
 * No se inventan UI ni métricas: el mock es un marco vacío con etiquetas
 * honestas de qué muestra cada panel.
 *
 * `accessHref`: "#acceso" (ancla al consentimiento inline) o "/dashboard".
 */
export function LandingHero({ accessHref }: { accessHref: string }) {
  return (
    <section id="producto" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
            Beta · Open source (MIT)
          </span>

          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-balance text-foreground sm:text-5xl">
            Inteligencia de red y superficie de ataque, continua
          </h1>

          <p className="max-w-xl text-lg text-muted-foreground">
            SCAUDIT Pro reúne inteligencia cibernética, monitoreo de superficie de ataque y
            auditoría técnica en un solo panel: descubrimiento de activos, mapeo MITRE ATT&amp;CK,
            alertas SIEM multi-canal y un Copilot de IA para remediación.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={accessHref}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Entrar a la beta
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a
              href="#funcionalidades"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-card/70"
            >
              Ver funcionalidades
            </a>
          </div>

          <dl className="grid grid-cols-3 gap-4 pt-4 text-sm">
            <div>
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Radar className="h-4 w-4 text-primary" aria-hidden /> Activos
              </dt>
              <dd className="mt-1 font-semibold text-foreground">Descubrimiento c/6h</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <ShieldAlert className="h-4 w-4 text-primary" aria-hidden /> MITRE
              </dt>
              <dd className="mt-1 font-semibold text-foreground">Técnicas mapeadas</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <Gauge className="h-4 w-4 text-primary" aria-hidden /> SIEM
              </dt>
              <dd className="mt-1 font-semibold text-foreground">Alertas multi-canal</dd>
            </div>
          </dl>
        </div>

        {/* Mock del producto — placeholder hasta capturar el screenshot real */}
        <div className="glass-card-hero relative rounded-xl border border-border bg-card p-3">
          <div className="rounded-lg border border-border/60 bg-bg/60 p-4">
            <div className="mb-3 flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-secondary/70" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-3">
                <div className="h-20 rounded-md bg-surface" />
                <div className="h-28 rounded-md bg-surface" />
              </div>
              <div className="space-y-3">
                <div className="h-24 rounded-md bg-surface" />
                <div className="h-24 rounded-md bg-surface" />
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Captura del dashboard — se reemplaza por screenshot real (Fase 5)
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
