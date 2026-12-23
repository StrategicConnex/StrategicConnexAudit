import type { LandingMessages } from "./landing-messages";

/**
 * Cinta horizontal con capacidades reales del producto (server component).
 * Textos desde t.items. La primera lista es la que leen los lectores de
 * pantalla; la copia duplicada es decorativa (aria-hidden) y hace continua
 * la animación CSS (landing-ticker-track / landing-ticker).
 */
export function LandingTicker({ t }: { t: LandingMessages["ticker"] }) {
  if (t.items.length === 0) return null;

  return (
    <div className="relative overflow-hidden border-y border-border/60 bg-card/30 py-3">
      <div className="landing-ticker-track">
        <ul className="flex shrink-0 items-center gap-8 pr-8 font-mono text-2xs uppercase tracking-[0.16em] text-muted-foreground">
          {t.items.map((item, i) => (
            <li key={`${item}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
              {item}
              <span aria-hidden className="text-primary">
                ·
              </span>
            </li>
          ))}
        </ul>
        <ul
          aria-hidden="true"
          className="flex shrink-0 items-center gap-8 pr-8 font-mono text-2xs uppercase tracking-[0.16em] text-muted-foreground"
        >
          {t.items.map((item, i) => (
            <li key={`${item}-dup-${i}`} className="flex items-center gap-8 whitespace-nowrap">
              {item}
              <span className="text-primary">·</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
