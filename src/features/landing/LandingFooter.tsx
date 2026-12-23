import Link from "next/link";
import Image from "next/image";
import type { LandingMessages } from "./landing-messages";

export function LandingFooter({ t }: { t: LandingMessages["footer"] }) {
  return (
    <footer className="overflow-hidden border-t border-border/60 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
          <div className="max-w-sm space-y-3">
            <div className="flex items-center gap-2">
              <Image src="/favicon.svg" alt="" width={24} height={24} className="h-6 w-6" />
              <span className="font-[family-name:var(--font-display)] font-semibold text-foreground">
                {t.brand}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{t.tagline}</p>
          </div>

          <nav aria-label="Pie" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
            <Link href="/docs" className="text-muted-foreground hover:text-foreground">
              {t.docs}
            </Link>
            <Link href="/mitre-coverage" className="text-muted-foreground hover:text-foreground">
              {t.mitre}
            </Link>
            <Link href="/disclaimer" className="text-muted-foreground hover:text-foreground">
              {t.legal}
            </Link>
            <a
              href="mailto:palacios_juan@hotmail.com"
              className="text-muted-foreground hover:text-foreground"
            >
              {t.contact}
            </a>
          </nav>
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none mt-10 select-none whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(2.5rem,11vw,8rem)] font-bold uppercase leading-none tracking-[-0.04em] text-foreground/10"
        >
          SCAUDIT PRO
        </p>

        <p className="mt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} {t.rights}
        </p>
      </div>
    </footer>
  );
}
