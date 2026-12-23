import { LandingNav } from "./LandingNav";
import { LandingHero } from "./LandingHero";
import { LandingFeatures } from "./LandingFeatures";
import { LandingWhatNew } from "./LandingWhatNew";
import { LandingFooter } from "./LandingFooter";
import { DisclaimerInline } from "@/features/disclaimer/DisclaimerInline";

/**
 * Landing de marketing (enfoque híbrido).
 *
 * - Superficie pública: `/` está eximida del gate en
 *   src/shared/lib/disclaimer.ts (PUBLIC_PATHS).
 * - Sin cookie de aceptación: se monta el aviso legal INLINE
 *   (src/features/disclaimer/DisclaimerInline) — misma fuente de verdad que
 *   /disclaimer, que sigue existiendo como URL canónica y target del proxy.
 *   El CTA "Acceder" ancla al bloque (#acceso).
 * - Con cookie: el CTA lleva directo a /dashboard.
 *
 * TODO(Fase 4): textos del landing a messages/{es,en}.json (landing.*).
 * TODO(Fase 5): reemplazar el mock del hero por screenshots reales.
 */
export function Landing({ accepted }: { accepted: boolean }) {
  const accessHref = accepted ? "/dashboard" : "#acceso";

  return (
    <div className="flex min-h-full flex-col">
      <LandingNav accessHref={accessHref} />
      <main id="main-content" className="flex-1">
        <LandingHero accessHref={accessHref} />
        {!accepted && <DisclaimerInline redirectTo="/login" />}
        <LandingFeatures />
        <LandingWhatNew />
      </main>
      <LandingFooter />
    </div>
  );
}
