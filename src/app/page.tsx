import { cookies } from "next/headers";
import { Landing } from "@/features/landing/Landing";
import type { LandingMessages } from "@/features/landing/landing-messages";
import { DISCLAIMER_COOKIE } from "@/shared/lib/disclaimer";
import { getLocale, getMessages } from "@/i18n/request";

const SITE_URL = "https://scaudit.vercel.app";
const TITLE = "SCAUDIT Pro — Inteligencia de red y superficie de ataque";
const DESCRIPTION =
  "Plataforma enterprise de inteligencia de red, monitoreo de superficie de ataque, auditoría técnica SEO y ciberseguridad continua. En beta, open source.";
const OG_IMAGE = "/landing/panel-mitre.jpg";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "SCAUDIT Pro",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1440,
        height: 1024,
        alt: "Panel de cobertura MITRE ATT&CK de SCAUDIT Pro",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

/**
 * Raíz `/` = landing de marketing (público, eximido del gate).
 * El dashboard de la app vive en `/dashboard` (src/app/dashboard/page.tsx).
 *
 * Lee la cookie `disclaimer_accepted` para decidir si muestra el aviso legal
 * inline (enfoque híbrido) y resuelve los textos del landing desde
 * messages/{es,en}.json (namespace landing) vía getMessages(locale).
 *
 * Nota de rendimiento: la página es dinámica por diseño. Aunque se mueva la
 * lectura de cookies a un hijo con <Suspense>, el layout raíz
 * (src/app/layout.tsx) lee `headers()` (nonce CSP) y `getLocale()` (cookies);
 * además, Next exige render dinámico para aplicar el nonce CSP por petición.
 * Prerenderizar `/` requeriría quitar el nonce (debilitar la CSP) o separar el
 * layout raíz en un route group con su propia CSP.
 */
export default async function LandingPage() {
  const accepted = (await cookies()).get(DISCLAIMER_COOKIE)?.value === "true";
  const locale = await getLocale();
  const messages = (await getMessages(locale)) as { landing: LandingMessages };
  return <Landing accepted={accepted} locale={locale} t={messages.landing} />;
}
