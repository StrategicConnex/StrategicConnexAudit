import { LandingNav } from "./LandingNav";
import { LandingHero } from "./LandingHero";
import { LandingTicker } from "./LandingTicker";
import { LandingFeatures } from "./LandingFeatures";
import { LandingWhatNew } from "./LandingWhatNew";
import { LandingFooter } from "./LandingFooter";
import { DisclaimerInline } from "@/features/disclaimer/DisclaimerInline";
import type { LandingMessages } from "./landing-messages";
import type { Locale } from "@/i18n/request";

/**
 * Landing de marketing (enfoque híbrido). Server component: los textos vienen
 * de messages/{es,en}.json (namespace landing) resueltos en src/app/page.tsx y
 * pasados por `t`, sin convertir el landing a client (prerender/SEO intactos).
 *
 * - Sin cookie de aceptación: se monta el aviso legal INLINE
 *   (src/features/disclaimer/DisclaimerInline) — misma fuente de verdad que
 *   /disclaimer, que sigue como URL canónica y target del proxy. El CTA ancla
 *   a #acceso.
 * - Con cookie: el CTA va directo a /dashboard.
 *
 * El wrapper fija `data-theme="dark"` para que el landing use SIEMPRE el tema de
 * marca (dark), independiente de la preferencia del visitante: los design
 * tokens viven en selectores [data-theme] y se herdan a todo el subárbol.
 */
export function Landing({
  accepted,
  locale,
  t,
}: {
  accepted: boolean;
  locale: Locale;
  t: LandingMessages;
}) {
  const accessHref = accepted ? "/dashboard" : "#acceso";

  return (
    <div
      data-theme="dark"
      className="flex min-h-full flex-col bg-background text-foreground"
      style={{ colorScheme: "dark" }}
    >
      <LandingNav t={t.nav} accessHref={accessHref} locale={locale} />
      <main id="main-content" className="flex-1">
        <LandingHero t={t.hero} accessHref={accessHref} />
        <LandingTicker t={t.ticker} />
        {!accepted && <DisclaimerInline redirectTo="/login" />}
        <LandingFeatures t={t.features} />
        <LandingWhatNew t={t.whatNew} />
      </main>
      <LandingFooter t={t.footer} />
    </div>
  );
}
