import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { LandingMessages } from "./landing-messages";

/**
 * Sección 05 · Acceso (server component). CTA final hacia `accessHref`.
 * Cuando falta la cookie, `children` recibe el aviso legal inline
 * (DisclaimerInline) debajo del CTA; el `id="acceso"` vive en esta sección.
 */
export function LandingAccess({
  t,
  accessHref,
  children,
}: {
  t: LandingMessages["access"];
  accessHref: string;
  children?: React.ReactNode;
}) {
  return (
    <section id="acceso" className="relative overflow-hidden border-t border-border/60 bg-background">
      <div aria-hidden className="landing-glow absolute inset-0" />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="landing-reveal mx-auto max-w-3xl text-center">
          <p className="font-mono text-2xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="text-primary">05</span> — {t.eyebrow}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[1.02] tracking-[-0.02em] text-balance text-foreground sm:text-5xl">
            {t.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{t.subheading}</p>
          <Link
            href={accessHref}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden />
            {t.cta}
          </Link>
        </div>

        {children ? (
          <div className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border border-border bg-card/40 p-2 sm:p-4">
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
