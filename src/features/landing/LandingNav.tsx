import Link from "next/link";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import type { LandingMessages } from "./landing-messages";
import { LandingLangSwitcher } from "./LandingLangSwitcher";
import { LandingMobileMenu } from "./LandingMobileMenu";
import type { Locale } from "@/i18n/request";

/**
 * Barra de navegación del landing (server component). Textos desde t.nav
 * (messages/{es,en}.json → namespace landing).
 * `accessHref`: "#acceso" si falta el consentimiento o "/dashboard" si ya se
 * aceptó. `locale` alimenta el selector de idioma.
 */
export function LandingNav({
  t,
  accessHref,
  locale,
}: {
  t: LandingMessages["nav"];
  accessHref: string;
  locale: Locale;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur">
      <nav
        aria-label="Principal"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
          <Image
            src="/favicon.svg"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7"
            priority
          />
          <span className="font-[family-name:var(--font-display)] tracking-tight">
            {t.primary} <span className="text-primary">{t.brand}</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 font-mono text-2xs font-medium uppercase tracking-[0.14em] text-muted-foreground md:flex">
          <a href="#producto" className="transition-colors hover:text-foreground">
            {t.product}
          </a>
          <a href="#funcionalidades" className="transition-colors hover:text-foreground">
            {t.features}
          </a>
          <a href="#novedades" className="transition-colors hover:text-foreground">
            {t.whatNew}
          </a>
          <Link href="/docs" className="transition-colors hover:text-foreground">
            {t.docs}
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <LandingLangSwitcher
            locale={locale}
            ariaLabel={t.langAria}
            label={locale === "es" ? t.switchToEn : t.switchToEs}
          />
          <Link
            href={accessHref}
            className="hidden items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden />
            {t.access}
          </Link>
          <LandingMobileMenu t={t} accessHref={accessHref} />
        </div>
      </nav>
    </header>
  );
}
