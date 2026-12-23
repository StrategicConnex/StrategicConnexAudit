import Link from "next/link";
import Image from "next/image";

export function LandingFooter() {
  return (
    <footer className="border-t border-border/60 bg-bg">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
          <div className="max-w-sm space-y-3">
            <div className="flex items-center gap-2">
              <Image src="/logo.svg" alt="" width={24} height={24} className="h-6 w-6" />
              <span className="font-[family-name:var(--font-display)] font-semibold text-foreground">
                SCAUDIT Pro
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Plataforma de inteligencia de red, monitoreo de superficie de ataque y auditoría
              técnica. Producto en beta — open source (MIT).
            </p>
          </div>

          <nav aria-label="Pie" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
            <Link href="/docs" className="text-muted-foreground hover:text-foreground">
              Documentación
            </Link>
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground">
              Planes
            </Link>
            <Link href="/mitre-coverage" className="text-muted-foreground hover:text-foreground">
              MITRE coverage
            </Link>
            <Link href="/disclaimer" className="text-muted-foreground hover:text-foreground">
              Aviso legal
            </Link>
            <a
              href="mailto:palacios_juan@hotmail.com"
              className="text-muted-foreground hover:text-foreground"
            >
              Contacto
            </a>
          </nav>
        </div>

        <p className="mt-10 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Strategic Connex · SCAUDIT Pro
        </p>
      </div>
    </footer>
  );
}
