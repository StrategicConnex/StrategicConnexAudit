"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import type { LandingMessages } from "./landing-messages";

/**
 * Menú móvil del landing (client component). Visible por debajo de `md`.
 * Reutiliza los textos de `t.nav` y el mismo `accessHref` que el CTA.
 */
export function LandingMobileMenu({
  t,
  accessHref,
}: {
  t: LandingMessages["nav"];
  accessHref: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const linkClass =
    "block rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-card hover:text-foreground";

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="landing-mobile-menu"
        aria-label={open ? t.closeMenu : t.openMenu}
        className="inline-flex items-center justify-center rounded-md border border-border/50 p-2 text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
      </button>

      {open && (
        <div
          id="landing-mobile-menu"
          className="absolute inset-x-0 top-full border-b border-border/60 bg-background px-4 py-4 shadow-lg sm:px-6"
        >
          <ul className="flex flex-col gap-1 text-sm">
            <li>
              <a href="#producto" onClick={close} className={linkClass}>
                {t.product}
              </a>
            </li>
            <li>
              <a href="#funcionalidades" onClick={close} className={linkClass}>
                {t.features}
              </a>
            </li>
            <li>
              <a href="#novedades" onClick={close} className={linkClass}>
                {t.whatNew}
              </a>
            </li>
            <li>
              <Link href="/docs" onClick={close} className={linkClass}>
                {t.docs}
              </Link>
            </li>
            <li className="pt-2">
              <Link
                href={accessHref}
                onClick={close}
                className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden />
                {t.access}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
