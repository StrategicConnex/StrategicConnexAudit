import { cookies } from "next/headers";
import { Landing } from "@/features/landing/Landing";
import type { LandingMessages } from "@/features/landing/landing-messages";
import { DISCLAIMER_COOKIE } from "@/shared/lib/disclaimer";
import { getLocale, getMessages } from "@/i18n/request";

export const metadata = {
  title: "SCAUDIT Pro — Inteligencia de red y superficie de ataque",
  description:
    "Plataforma enterprise de inteligencia de red, monitoreo de superficie de ataque, auditoría técnica SEO y ciberseguridad continua. En beta, open source.",
};

/**
 * Raíz `/` = landing de marketing (público, eximido del gate).
 * El dashboard de la app vive en `/dashboard` (src/app/dashboard/page.tsx).
 *
 * Lee la cookie `disclaimer_accepted` para decidir si muestra el aviso legal
 * inline (enfoque híbrido) y resuelve los textos del landing desde
 * messages/{es,en}.json (namespace landing) vía getMessages(locale).
 *
 * Nota de rendimiento: `cookies()`/`getLocale()` (usa cookies) vuelven la
 * página dinámica; si más adelante se quiere prerender, el consentimiento
 * puede moverse a un Server Component hijo bajo <Suspense>.
 */
export default async function LandingPage() {
  const accepted = (await cookies()).get(DISCLAIMER_COOKIE)?.value === "true";
  const locale = await getLocale();
  const messages = (await getMessages(locale)) as { landing: LandingMessages };
  return <Landing accepted={accepted} locale={locale} t={messages.landing} />;
}
