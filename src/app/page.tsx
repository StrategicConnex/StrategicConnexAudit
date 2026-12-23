import { cookies } from "next/headers";
import { Landing } from "@/features/landing/Landing";
import { DISCLAIMER_COOKIE } from "@/shared/lib/disclaimer";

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
 * inline (enfoque híbrido). Nota de rendimiento: este `cookies()` vuelve la
 * página dinámica; si más adelante se quiere prerender, el bloque de
 * consentimiento puede moverse a un Server Component hijo bajo <Suspense>.
 */
export default async function LandingPage() {
  const accepted = (await cookies()).get(DISCLAIMER_COOKIE)?.value === "true";
  return <Landing accepted={accepted} />;
}
