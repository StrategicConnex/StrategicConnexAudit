import {
  Radar,
  Crosshair,
  Code2,
  FileText,
  Map as MapIcon,
  BellRing,
  Activity,
  Swords,
  Puzzle,
  Languages,
} from "lucide-react";
import type { LandingMessages } from "./landing-messages";

// Orden paralelo a landing.features.items (10). Los iconos no se traducen.
const ICONS = [
  Radar,
  Crosshair,
  Code2,
  FileText,
  MapIcon,
  BellRing,
  Activity,
  Swords,
  Puzzle,
  Languages,
];

/** Grid de funcionalidades (server component). Textos desde t.features. */
export function LandingFeatures({ t }: { t: LandingMessages["features"] }) {
  return (
    <section id="funcionalidades" className="border-t border-border/60 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="landing-reveal max-w-2xl">
          <p className="font-mono text-2xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="text-primary">02</span> — {t.eyebrow}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[1.05] tracking-[-0.02em] text-foreground sm:text-4xl">
            {t.heading}
          </h2>
          <p className="mt-3 text-muted-foreground">{t.subheading}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((f, i) => {
            const Icon = ICONS[i] ?? Radar;
            return (
              <div
                key={f.title}
                className="glass-card landing-reveal group relative rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="inline-flex rounded-md border border-border bg-surface p-2">
                    <Icon className="h-5 w-5 text-primary" aria-hidden />
                  </div>
                  <span className="font-mono text-2xs font-medium tracking-[0.12em] text-primary" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
