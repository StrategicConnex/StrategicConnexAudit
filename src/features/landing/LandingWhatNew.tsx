import type { LandingMessages } from "./landing-messages";

/**
 * Novedades (server component). Textos desde t.whatNew.
 * Fuente: marcadores "🆕" del README y roadmap. Antes de publicar, contrastar
 * cada ítem contra el código vigente (regla de honestidad).
 */
export function LandingWhatNew({ t }: { t: LandingMessages["whatNew"] }) {
  return (
    <section id="novedades" className="border-t border-border/60 bg-card/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="landing-reveal max-w-2xl">
          <p className="font-mono text-2xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="text-primary">03</span> — {t.eyebrow}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[1.05] tracking-[-0.02em] text-foreground sm:text-4xl">
            {t.heading}
          </h2>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((n, i) => (
            <li
              key={n.title}
              className={`landing-reveal rounded-lg border border-border bg-background p-5 transition-colors hover:border-primary/40 ${
                i === 0 ? "sm:col-span-2" : ""
              }`}
            >
              <h3 className="font-semibold text-foreground">{n.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{n.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
