"use client";

import { useState } from "react";
import { Globe, Loader2 } from "lucide-react";
import { setCookie } from "@/shared/lib/cookie-utils";
import type { Locale } from "@/i18n/request";

/**
 * Selector de idioma del landing.
 *
 * El landing es un Server Component con prop-threading (no monta el
 * NextIntlClientProvider), así que —a diferencia de
 * `src/features/dashboard/LanguageSwitcher.tsx`— no usa useLocale/useTranslations:
 * recibe el locale y las etiquetas ya traducidas por props. Fija la cookie
 * NEXT_LOCALE (que lee getLocale en el servidor) y recarga para re-render.
 */
export function LandingLangSwitcher({
  locale,
  ariaLabel,
  label,
}: {
  locale: Locale;
  ariaLabel: string;
  label: string;
}) {
  const [pending, setPending] = useState(false);
  const nextLocale: Locale = locale === "es" ? "en" : "es";

  const handleClick = () => {
    setPending(true);
    setCookie("NEXT_LOCALE", nextLocale, 365);
    window.location.reload();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={`${ariaLabel}: ${label.toUpperCase()}`}
      title={ariaLabel}
      className="inline-flex items-center gap-1.5 rounded-md border border-border/50 px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        <Globe className="h-4 w-4" aria-hidden />
      )}
      <span className="tracking-wide text-2xs">{label.toUpperCase()}</span>
    </button>
  );
}
