import { Sparkles } from "lucide-react";
import type { LandingMessages } from "./landing-messages";

/**
 * Novedades (server component). Textos desde t.whatNew.
 * Fuente: marcadores "🆕" del README y roadmap. Antes de publicar, contrastar
 * cada ítem contra el código vigente (regla de honestidad).
 */
export function LandingWhatNew({ t }: { t: LandingMessages["whatNew"] }) {
  return (
    <section id="novedades" className="border-t border-border/60 bg-card/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" aria-hidden />
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
            {t.heading}
          </h2>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((n) => (
            <li key={n.title} className="rounded-lg border border-border bg-background p-5">
              <h3 className="font-semibold text-foreground">{n.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{n.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
