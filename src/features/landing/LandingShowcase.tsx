import Image from "next/image";
import type { LandingMessages } from "./landing-messages";

// Capturas reales tomadas de la app local (1440×900, tema oscuro).
// Orden paralelo a landing.showcase.items.
const SHOTS = [
  {
    src: "/landing/panel-swagger.webp",
    alt: "Playground Swagger con los endpoints de la API pública REST de SCAUDIT Pro",
    width: 1440,
    height: 900,
  },
  {
    src: "/landing/panel-docs.webp",
    alt: "Portada de la documentación técnica de SCAUDIT Pro",
    width: 1440,
    height: 900,
  },
  {
    src: "/landing/panel-geo.webp",
    alt: "Mapa Geo de infraestructura de SCAUDIT Pro con el nodo objetivo geolocalizado",
    width: 1552,
    height: 890,
  },
];

/**
 * Sección "Así se ve" (server component). Muestra capturas reales del producto
 * en el mismo marco del hero, sin barra LIVE. Si no hay capturas, no renderiza.
 */
export function LandingShowcase({ t }: { t: LandingMessages["showcase"] }) {
  const items = t.items.flatMap((item, i) => {
    const shot = SHOTS[i];
    return shot ? [{ caption: item.caption, shot }] : [];
  });

  if (items.length === 0) return null;

  return (
    <section id="capturas" className="border-t border-border/60 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="landing-reveal max-w-2xl">
          <p className="font-mono text-2xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="text-primary">04</span> — {t.eyebrow}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[1.05] tracking-[-0.02em] text-foreground sm:text-4xl">
            {t.heading}
          </h2>
          <p className="mt-3 text-muted-foreground">{t.subheading}</p>
        </div>

        <div className={`mt-10 grid gap-6 ${items.length > 1 ? "lg:grid-cols-2" : ""}`}>
          {items.map(({ caption, shot }, i) => (
            <figure
              key={shot.src}
              className={`landing-reveal glass-card rounded-xl border border-border p-2 sm:p-3 ${
                i === 2 && items.length === 3 ? "lg:col-span-2" : ""
              }`}
            >
              <div className="overflow-hidden rounded-lg border border-border/60 bg-background">
                <div className="flex items-center gap-1.5 border-b border-border/60 bg-background/60 px-3 py-2" aria-hidden>
                  <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-secondary/70" />
                </div>
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  className="block h-auto w-full"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-2 px-1 font-mono text-2xs uppercase tracking-[0.12em] text-muted-foreground">
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
