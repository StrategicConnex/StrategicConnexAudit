import Link from "next/link";
import { ArrowRight, Radar, ShieldAlert, Gauge } from "lucide-react";
import type { LandingMessages } from "./landing-messages";

const STAT_ICONS = [Radar, ShieldAlert, Gauge];

/**
 * Hero del landing (server component). Textos desde t.hero.
 * TODO(Fase 5): reemplazar el mock por un screenshot REAL del dashboard
 * (public/landing/dashboard.webp). No se inventan UI ni métricas.
 */
export function LandingHero({ t, accessHref }: { t: LandingMessages["hero"]; accessHref: string }) {
  return (
    <section id="producto" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
            {t.badge}
          </span>

          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-balance text-foreground sm:text-5xl">
            {t.title}
          </h1>

          <p className="max-w-xl text-lg text-muted-foreground">{t.subtitle}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={accessHref}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {t.ctaPrimary}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a
              href="#funcionalidades"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-card/70"
            >
              {t.ctaSecondary}
            </a>
          </div>

          <dl className="grid grid-cols-3 gap-4 pt-4 text-sm">
            {t.stats.map((stat, i) => {
              const Icon = STAT_ICONS[i] ?? Radar;
              return (
                <div key={stat.label}>
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <Icon className="h-4 w-4 text-primary" aria-hidden />
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground">{stat.value}</dd>
                </div>
              );
            })}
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
            <p className="mt-3 text-center text-xs text-muted-foreground">{t.mockCaption}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
