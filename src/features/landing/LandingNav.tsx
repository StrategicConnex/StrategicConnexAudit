import Link from "next/link";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

/**
 * Barra de navegación del landing (server component).
 * Fase 4: migrar los textos a messages/{es,en}.json (claves landing.nav.*).
 * `accessHref`: "#acceso" si falta el consentimiento (ancla al bloque inline)
 * o "/dashboard" si ya se aceptó.
 */
export function LandingNav({ accessHref }: { accessHref: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/70 backdrop-blur">
      <nav
        aria-label="Principal"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
          <Image
            src="/logo.svg"
            alt="SCAUDIT Pro"
            width={28}
            height={28}
            className="h-7 w-7"
            priority
          />
          <span className="font-[family-name:var(--font-display)] tracking-tight">
            SCAUDIT <span className="text-primary">Pro</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#producto" className="transition-colors hover:text-foreground">
            Producto
          </a>
          <a href="#funcionalidades" className="transition-colors hover:text-foreground">
            Funcionalidades
          </a>
          <a href="#novedades" className="transition-colors hover:text-foreground">
            Novedades
          </a>
          <Link href="/pricing" className="transition-colors hover:text-foreground">
            Planes
          </Link>
          <Link href="/docs" className="transition-colors hover:text-foreground">
            Docs
          </Link>
        </div>

        <Link
          href={accessHref}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden />
          Acceder
        </Link>
      </nav>
    </header>
  );
}
