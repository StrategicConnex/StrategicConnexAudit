import { LandingNav } from "./LandingNav";
import { LandingHero } from "./LandingHero";
import { LandingFeatures } from "./LandingFeatures";
import { LandingWhatNew } from "./LandingWhatNew";
import { LandingFooter } from "./LandingFooter";
import { DisclaimerInline } from "@/features/disclaimer/DisclaimerInline";
import type { LandingMessages } from "./landing-messages";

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
 */
export function Landing({ accepted, t }: { accepted: boolean; t: LandingMessages }) {
  const accessHref = accepted ? "/dashboard" : "#acceso";

  return (
    <div className="flex min-h-full flex-col">
      <LandingNav t={t.nav} accessHref={accessHref} />
      <main id="main-content" className="flex-1">
        <LandingHero t={t.hero} accessHref={accessHref} />
        {!accepted && <DisclaimerInline redirectTo="/login" />}
        <LandingFeatures t={t.features} />
        <LandingWhatNew t={t.whatNew} />
      </main>
      <LandingFooter t={t.footer} />
    </div>
  );
}
