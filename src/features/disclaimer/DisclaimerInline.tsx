import { getLocale } from "@/i18n/request";
import { Info, Shield } from "lucide-react";
import { ProductStatus } from "./ProductStatus";
import { RoadmapDisclosure } from "./RoadmapDisclosure";
import { DisclaimerForm } from "./DisclaimerForm";
import esMessages from "./es.json";
import enMessages from "./en.json";

/**
 * Bloque de consentimiento del aviso legal, reutilizable (fuente única de
 * verdad con /disclaimer). En el landing se monta sólo cuando falta la cookie
 * `disclaimer_accepted`, para que el visitante acepte sin salir de la página.
 *
 * `redirectTo` es la ruta interna a la que navega tras aceptar (el servidor la
 * sanitiza en /disclaimer; aquí se pasa una constante de confianza).
 */
export async function DisclaimerInline({
  redirectTo = "/login",
  sectionId = "acceso",
}: {
  redirectTo?: string;
  /** `id` de la sección. `null` lo omite (el landing ya tiene su propio `#acceso`). */
  sectionId?: string | null;
}) {
  const locale = await getLocale();
  const messages = (locale === "en" ? enMessages : esMessages).disclaimer;
  const lang: "es" | "en" = locale === "en" ? "en" : "es";

  return (
    <section
      id={sectionId ?? undefined}
      aria-labelledby="disclaimer-inline-title"
      className="border-t border-border/60 bg-background"
    >
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex items-center gap-3 text-primary">
          <Shield className="h-7 w-7" aria-hidden />
          <h2
            id="disclaimer-inline-title"
            className="font-[family-name:var(--font-display)] text-2xl font-bold text-foreground"
          >
            {messages.title}
          </h2>
        </div>

        <div className="mt-6 rounded-lg border border-border p-6 text-balance">
          <p className="text-muted-foreground">{messages.intro}</p>
          <ul className="mt-4 space-y-2 text-muted-foreground">
            {messages.bullets.map((bullet) => (
              <li key={bullet} className="list-none pl-6 leading-relaxed">
                <span className="text-primary/80">•</span> {bullet}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 space-y-6">
          <ProductStatus messages={messages.status} />

          <div className="rounded-lg border border-border bg-surface p-6 text-balance">
            <h3 className="font-semibold text-foreground">{messages.reportTitle}</h3>
            <p className="mt-2 text-muted-foreground">{messages.reportIntro}</p>
            <a
              href="mailto:palacios_juan@hotmail.com"
              className="mt-3 inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-card/80 focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <Info className="h-4 w-4" aria-hidden />
              palacios_juan@hotmail.com
            </a>
            <p className="mt-3 text-xs text-muted-foreground">{messages.reportHint}</p>
          </div>

          <RoadmapDisclosure messages={messages.roadmap} locale={lang} />

          <DisclaimerForm
            redirectTo={redirectTo}
            acceptLabel={messages.acceptLabel}
            submitLabel={messages.accept}
          />

          <p className="text-center text-xs text-muted-foreground">{messages.updated}</p>
        </div>
      </div>
    </section>
  );
}
