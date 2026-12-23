import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { LandingMessages } from "./landing-messages";

/**
 * Hero del landing (server component). Textos desde t.hero.
 * Imagen: captura real del panel de cobertura MITRE ATT&CK
 * (public/landing/panel-mitre.webp). No se inventan UI ni métricas.
 */
export function LandingHero({ t, accessHref }: { t: LandingMessages["hero"]; accessHref: string }) {
  return (
    <section id="producto" className="relative overflow-hidden">
      {/* Capas decorativas: brillo radial índigo/teal + grano */}
      <div aria-hidden className="landing-glow absolute inset-0" />
      <div aria-hidden className="landing-grain absolute inset-0" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-28">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-2xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            <span className="landing-pulse-dot h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
            {t.badge}
          </span>

          <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.25rem,5.5vw,4.25rem)] font-bold uppercase leading-[0.98] tracking-[-0.03em] text-balance break-words text-foreground">
            {t.title}
          </h1>

          <p className="max-w-xl text-base text-muted-foreground sm:text-lg">{t.subtitle}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={accessHref}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {t.ctaPrimary}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a
              href="#funcionalidades"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-card/70"
            >
              {t.ctaSecondary}
            </a>
          </div>

          <dl className="grid grid-cols-1 gap-4 pt-6 text-sm sm:grid-cols-3 sm:gap-0">
            {t.stats.map((stat, i) => (
              <div
                key={stat.label}
                className={i > 0 ? "border-t border-border pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0" : "sm:pr-4"}
              >
                <dt className="font-mono text-2xs uppercase tracking-[0.14em] text-muted-foreground">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-semibold text-foreground">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Captura real del panel de cobertura MITRE ATT&CK en marco SOC */}
        <div className="glass-card-hero relative rounded-xl border border-border p-2 sm:p-3">
          <span aria-hidden className="pointer-events-none absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-primary/60" />
          <span aria-hidden className="pointer-events-none absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-primary/60" />
          <span aria-hidden className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-primary/60" />
          <span aria-hidden className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-primary/60" />

          <div className="flex items-center justify-between gap-3 px-1 pb-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted-foreground">
            <span>MITRE ATT&amp;CK</span>
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <span className="landing-pulse-dot h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden />
              LIVE
            </span>
          </div>

          <div className="overflow-hidden rounded-lg border border-border/60 bg-background">
            <Image
              src="/landing/panel-mitre.webp"
              alt="Panel de cobertura MITRE ATT&CK de SCAUDIT Pro"
              width={1440}
              height={1024}
              className="block h-auto w-full"
              priority
            />
          </div>

          <p className="mt-2 px-1 font-mono text-2xs uppercase tracking-[0.12em] text-muted-foreground">
            {t.mockCaption}
          </p>
        </div>
      </div>
    </section>
  );
}
