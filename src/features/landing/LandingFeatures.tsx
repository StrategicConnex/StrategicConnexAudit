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
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
            {t.heading}
          </h2>
          <p className="mt-3 text-muted-foreground">{t.subheading}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((f, i) => {
            const Icon = ICONS[i] ?? Radar;
            return (
              <div key={f.title} className="glass-card rounded-lg border border-border bg-card p-5">
                <div className="mb-3 inline-flex rounded-md border border-border bg-surface p-2">
                  <Icon className="h-5 w-5 text-primary" aria-hidden />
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
