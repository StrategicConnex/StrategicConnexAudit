# Plan de implementación — Rediseño visual "Póster SOC" de la landing

**Fecha**: 2026-12-23 · **Spec**: `docs/superpowers/specs/2026-12-23-landing-redesign-design.md`
**Base**: `main` en `7c728b7` · **Alcance**: presentación de `/` (landing de marketing)

Este plan se ejecuta por fases. Cada fase tiene un checkpoint verificable. Al final de
cada fase se corre la verificación mínima indicada; la verificación completa va en la
Fase 9.

## Reglas de ejecución

- Trabajar en `strategicaudit-pro/` (raíz del proyecto).
- No cambiar lógica: gate (`src/proxy.ts`), `src/shared/lib/disclaimer.ts`,
  `src/app/disclaimer/`, `src/app/page.tsx` (lectura de cookies, metadata y OG),
  CSP, ni el render dinámico de `/`.
- Landing en Server Components. No agregar componentes cliente nuevos.
- Textos solo en `messages/es.json` y `messages/en.json` (namespace `landing`), con el
  tipo espejo `src/features/landing/landing-messages.ts` actualizado en cada fase.
  Mantener paridad ES/EN (`node scripts/i18n-parity.mjs`).
- Sin métricas, estados ni capturas inventadas. Solo datos y pantallas reales.
- Comandos desde `strategicaudit-pro/`: `./node_modules/.bin/tsc --noEmit`,
  `node scripts/i18n-parity.mjs`, `./node_modules/.bin/next build`,
  `./node_modules/.bin/next start --hostname 127.0.0.1 --port 3001`.
- No hacer push. Un commit por fase (o agrupar fases contiguas si el diff es pequeño),
  con mensaje `feat(landing): …` en español.

---

## Fase 1 — CSS base `landing-*` en `src/app/globals.css`

Agregar al final de la sección de utilidades (después de `glass-card-hero`, antes de
`body`), sin tocar utilidades existentes:

```css
/* ─── Landing "Póster SOC" ──────────────────────────────────────────── */

@utility landing-grain {
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
  opacity: 0.06;
  mix-blend-mode: overlay;
}

@utility landing-glow {
  pointer-events: none;
  background:
    radial-gradient(ellipse 60% 55% at 70% 35%,
      oklch(71% 0.14 258 / 0.28), transparent 70%),
    radial-gradient(ellipse 50% 45% at 25% 75%,
      oklch(55% 0.08 185 / 0.20), transparent 70%);
}

@keyframes landing-ticker {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

@keyframes landing-pulse {
  0%, 100% { opacity: 0.35; transform: scale(1); }
  50%      { opacity: 1;    transform: scale(1.35); }
}

@keyframes landing-reveal {
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: translateY(0); }
}

@utility landing-ticker-track {
  display: flex;
  width: max-content;
  animation: landing-ticker 38s linear infinite;
}

@utility landing-pulse-dot {
  animation: landing-pulse 1.8s ease-in-out infinite;
}

/* Aparición al hacer scroll: solo si el navegador soporta scroll-driven animations.
   Sin soporte, el contenido queda visible (nunca opacity: 0 por defecto). */
@supports (animation-timeline: view()) {
  @utility landing-reveal {
    animation: landing-reveal linear both;
    animation-timeline: view();
    animation-range: entry 10% entry 40%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .landing-ticker-track,
  .landing-pulse-dot {
    animation: none;
  }
  @supports (animation-timeline: view()) {
    .landing-reveal {
      animation: none;
    }
  }
}
```

**Checkpoint Fase 1**: `./node_modules/.bin/tsc --noEmit` (sin cambios de TS) y
`./node_modules/.bin/next build` compilan las utilidades sin error. Revisar en el CSS
generado que `landing-grain`, `landing-glow`, `landing-ticker-track` y
`landing-reveal` existan. Si Tailwind v4 rechaza `@utility` dentro de `@supports`,
mover `landing-reveal` a una clase normal `.landing-reveal` con la regla
`@media (prefers-reduced-motion: no-preference)`.

---

## Fase 2 — Textos i18n y tipo espejo

Archivos: `messages/es.json`, `messages/en.json`, `src/features/landing/landing-messages.ts`.

Agregar dentro de `landing` (sin quitar claves existentes salvo que se indique):

| Clave | ES | EN |
|---|---|---|
| `ticker.items` | `["MITRE ATT&CK", "API REST", "Reportes PDF", "Mapa Geo", "Alertas SIEM", "Anomaly detection", "Adversary simulation", "Plugins", "PWA", "i18n"]` | `["MITRE ATT&CK", "REST API", "PDF reports", "Geo map", "SIEM alerts", "Anomaly detection", "Adversary simulation", "Plugins", "PWA", "i18n"]` |
| `features.eyebrow` | `Capacidades` | `Capabilities` |
| `whatNew.eyebrow` | `Últimos cambios` | `Latest changes` |
| `showcase.eyebrow` | `Producto` | `Product` |
| `showcase.heading` | `Así se ve` | `See it in action` |
| `showcase.subheading` | `Pantallas reales de SCAUDIT Pro, sin retoques.` | `Real SCAUDIT Pro screens, no mockups.` |
| `showcase.items` | `[{ "caption": "Cobertura MITRE ATT&CK por táctica" }, { "caption": "Mapa Geo de activos" }]` *(ajustar cantidad a las capturas obtenidas en la Fase 6)* | `[{ "caption": "MITRE ATT&CK coverage by tactic" }, { "caption": "Asset geo map" }]` |
| `access.eyebrow` | `Acceso` | `Access` |
| `access.heading` | `¿Listo para auditar tu superficie?` | `Ready to audit your attack surface?` |
| `access.subheading` | `Acepta el aviso legal y entra a la beta.` | `Accept the legal notice and enter the beta.` |
| `access.cta` | `Entrar a la beta` | `Enter the beta` |

Notas:
- Los eyebrows son etiquetas cortas y distintas del `heading` de su sección; no repiten
  el título. Se muestran encima del `h2` como `NN — {t.eyebrow}` con el número en
  `text-primary` y la etiqueta en mono `text-muted-foreground`:
  `02 — Capacidades`, `03 — Últimos cambios`, `04 — Producto`, `05 — Acceso`.
- `hero.title` puede quedar igual; si en la Fase 3 se parte en dos líneas visuales, se
  hace con `max-w`/saltos por CSS, no cambiando el texto (o cambiar el texto en ambos
  idiomas si se decide acortar; mantener paridad).
- `features.items` y `whatNew.items` no cambian.

Actualizar `LandingMessages` en `landing-messages.ts`:

```ts
ticker: { items: string[] };
features: { eyebrow: string; heading: string; subheading: string; items: … };
whatNew: { eyebrow: string; heading: string; items: … };
showcase: { eyebrow: string; heading: string; subheading: string; items: { caption: string }[] };
access: { eyebrow: string; heading: string; subheading: string; cta: string };
```

**Checkpoint Fase 2**: `node scripts/i18n-parity.mjs` OK (mismo número de claves ES/EN)
y `./node_modules/.bin/tsc --noEmit` OK.

---

## Fase 3 — Nav y Hero

### `src/features/landing/LandingNav.tsx` (solo estilo)

- Mantener estructura, textos, `accessHref`, `locale`, `LandingLangSwitcher` y
  `LandingMobileMenu`.
- Links de escritorio: `text-2xs font-medium uppercase tracking-[0.14em]` manteniendo
  `text-muted-foreground hover:text-foreground`.
- No tocar el menú móvil salvo que el estilo del botón choque; su panel sólido se
  mantiene (`bg-background`).

### `src/features/landing/LandingHero.tsx`

- Sección `#producto` con `relative overflow-hidden`.
- Capas decorativas: `div` absoluto `landing-glow` (`aria-hidden`) y `div` absoluto
  `landing-grain` (`aria-hidden`), detrás del contenido.
- Contenedor `mx-auto max-w-6xl px-4 sm:px-6 py-16 lg:py-28 grid gap-12 lg:grid-cols-[1.05fr_1fr] items-center`.
- Columna izquierda:
  - Badge mono: `rounded-full border border-border bg-card px-3 py-1 font-[family-name:var(--font-mono)] text-2xs uppercase tracking-[0.14em] text-muted-foreground` con punto primario (`landing-pulse-dot` en el punto, decorativo).
  - `h1` con `text-hero` (utilidad existente) + `uppercase` + `text-balance` +
    `font-[family-name:var(--font-display)]`; puede necesitar un `clamp` propio
    (`text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[0.98] tracking-[-0.03em]`) para que
    entre en dos o tres líneas en escritorio y no desborde en 390 px.
  - Subtítulo `max-w-xl text-base sm:text-lg text-muted-foreground`.
  - CTA: primario existente (`bg-primary text-primary-foreground`) y secundario
    (`border border-border bg-card`); mantener ambos con foco visible.
  - Stats: dejar de usar íconos por stat si se ve recargado; pasarlas a fila con
    separador (`border-l border-border pl-4` desde la segunda) y etiqueta mono
    pequeña arriba + valor abajo. Mantener `hero.stats` como fuente.
- Columna derecha — marco SOC de la captura MITRE:
  - Wrapper `glass-card-hero relative rounded-xl border border-border p-2 sm:p-3`.
  - Barra superior del marco: `flex items-center justify-between` con etiqueta mono
    "MITRE ATT&CK · COBERTURA" (texto fijo en código, es nombre técnico; o clave i18n
    si se prefiere) y a la derecha punto `bg-destructive`/`bg-primary` con
    `landing-pulse-dot` + texto `LIVE` en mono (`span` decorativo `aria-hidden`).
  - Cuerpo: `overflow-hidden rounded-lg border border-border/60 bg-background` con
    `next/image` de `/landing/panel-mitre.jpg` (`width={1440} height={1024} priority`,
    mismo `alt` actual).
  - Esquinas técnicas: cuatro `span` absolutos de 10–12 px con `border-primary/40`
    (`pointer-events-none`, `aria-hidden`).
  - Pie mono con `t.mockCaption`.
- No cambiar la imagen OG ni agregar otras imágenes en esta fase.

**Checkpoint Fase 3**: `tsc --noEmit` OK; `next build` OK; revisión rápida en navegador
(después de Fase 9 se hace la revisión completa) o al menos que el HTML de `/` muestre el
`h1` y la imagen sin errores de consola.

---

## Fase 4 — Cinta (`LandingTicker.tsx`) y Funcionalidades

### `src/features/landing/LandingTicker.tsx` (nuevo, server)

- Recibe `t: LandingMessages["ticker"]`.
- `section` con `aria-label` opcional o `div` decorativo; la lista visible no es
  imprescindible para lectores: renderizar una lista `ul` real (lectores leen una vez)
  y la copia duplicada `aria-hidden="true"`.
- Estructura: `div className="relative overflow-hidden border-y border-border/60 bg-card/30 py-3"` →
  `div className="landing-ticker-track"` con dos `ul` idénticas
  (`flex shrink-0 items-center gap-8 pr-8 font-[family-name:var(--font-mono)] text-2xs uppercase tracking-[0.16em] text-muted-foreground`), ítems separados por
  un punto `·` o `aria-hidden` span.
- Importa `landing-messages.ts`.

### `src/features/landing/LandingFeatures.tsx`

- Cabecera: etiqueta mono `02 — {t.eyebrow}` con número en `text-primary` y texto en
  `text-muted-foreground`; título `h2` en `text-display uppercase` o
  `text-3xl sm:text-4xl font-bold uppercase font-[family-name:var(--font-display)]`;
  subtítulo actual.
- Sección con `landing-reveal` en bloques internos si la utilidad quedó como clase.
- Tarjetas:
  - `glass-card group relative rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50`.
  - Número `String(i + 1).padStart(2, "0")` en mono, `text-2xs text-primary/80`,
    arriba a la izquierda o a la derecha del ícono.
  - Ícono existente (mantener orden `ICONS`, 10 items).
  - Título y cuerpo actuales.
- No agregar estados ni etiquetas nuevas.

**Checkpoint Fase 4**: `node scripts/i18n-parity.mjs` OK; `tsc --noEmit` OK.

---

## Fase 5 — Novedades

### `src/features/landing/LandingWhatNew.tsx`

- Fondo alternativo (`bg-card/30` o `bg-surface/40`) y `border-t border-border/60`.
- Cabecera: etiqueta mono `03 — {t.eyebrow}` (ícono `Sparkles` puede quedar o salir;
  si queda, junto a la etiqueta), título `h2` grande en mayúsculas, sin subtítulo.
- Grid de tarjetas `sm:grid-cols-2 lg:grid-cols-3`; la primera tarjeta con
  `sm:col-span-2`; tarjetas con borde `border-border bg-background p-5` y hover sutil
  `hover:border-primary/40`.
- Título y cuerpo actuales de `t.items` (5 ítems). Sin etiquetas de estado.

**Checkpoint Fase 5**: `tsc --noEmit` OK.

---

## Fase 6 — Capturas reales y sección "Así se ve"

### 6.1 Obtener las capturas

- Levantar la app en local con bypass de auth de desarrollo:
  `NEXT_PUBLIC_DEV_BYPASS_AUTH=true ./node_modules/.bin/next dev` (recordar que en dev
  con `next.config.ts` los chunks pueden quedar cacheados; para capturas es suficiente,
  pero si algo se ve desactualizado, borrar `.next` o usar build de desarrollo sin
  caché del navegador).
- Con Playwright (ya instalado en el repo), abrir con cookie
  `disclaimer_accepted=true` para saltar el gate:
  - Candidata 1: `/mitre-coverage` con datos reales (si requiere proyecto/datos y no
    hay, usar la vista pública/real disponible; no fabricar datos).
  - Candidata 2: mapa Geo (pestaña correspondiente del dashboard/proyecto).
- Capturar a 1440×900, tema oscuro, con el panel cargado (esperar `networkidle` y un
  margen extra). Guardar como `public/landing/<nombre>.jpg` (o `.webp`), calidad que
  deje cada archivo ≤ ~150 KB; anotar dimensiones reales para `next/image`.
- Revisar cada captura: que se lea, que no tenga datos personales ni tokens, que no
  muestre estados de error/carga.
- **Fallback** según spec: si una captura no se puede obtener con datos reales, no se
  agrega; si ninguna sirve, no se crea la sección "Así se ve" y se quita `showcase`
  de mensajes/tipos.

### 6.2 `src/features/landing/LandingShowcase.tsx` (nuevo, server)

- Constante local con las capturas obtenidas:
  `[{ src: "/landing/<archivo>.jpg", alt: "<descripción real>", width, height }, …]`
  en orden paralelo a `t.items` (mismo patrón que `ICONS` en funcionalidades).
- Si no hay capturas, el componente no se monta en `Landing.tsx` (condición por lista
  vacía o no renderizar el archivo).
- Cabecera: etiqueta mono `04 — {t.eyebrow}`, `h2` grande (`t.heading`), subtítulo
  (`t.subheading`).
- Cada captura en el mismo marco del hero (sin barra "LIVE"): barra de navegador con
  tres puntos decorativos, `next/image` dentro de `rounded-lg border border-border/60`,
  pie mono con `caption`.
- Layout: 1 columna en móvil, 2 columnas en escritorio; `loading="lazy"` (no `priority`).

**Checkpoint Fase 6**: `tsc --noEmit` OK; las imágenes existen en `public/landing/` y
pesan lo indicado.

---

## Fase 7 — Sección Acceso, `DisclaimerInline` y orden en `Landing.tsx`

### `src/features/disclaimer/DisclaimerInline.tsx`

- Agregar prop opcional `sectionId?: string | null` con valor por defecto `"acceso"`.
- Renderizar `<section id={sectionId ?? undefined} …>` (si es `null`, sin `id`).
- No cambiar textos, clases internas ni el resto del contenido.
- `/disclaimer` sigue sin pasar el prop y conserva `id="acceso"` (o el que ya tuviera;
  verificar que no se duplique dentro de `/disclaimer`).

### `src/features/landing/LandingAccess.tsx` (nuevo, server)

- Props: `t: LandingMessages["access"]`, `accessHref: string`, `accepted: boolean`,
  `children?: React.ReactNode` (el aviso inline cuando corresponde).
- `section id="acceso" className="relative overflow-hidden border-t border-border/60"`.
- Capa `landing-glow` decorativa (`aria-hidden`).
- Bloque grande: `mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24`.
- Etiqueta mono `05 — {t.eyebrow}`, `h2` grande en mayúsculas (`t.heading`),
  subtítulo (`t.subheading`) y CTA primario grande hacia `accessHref` con
  `ShieldCheck` (o `ArrowRight`) y texto `t.cta`.
- Debajo, cuando `!accepted`, `children` (el `DisclaimerInline`), separado con
  `mt-10` y dentro de un contenedor `rounded-2xl border border-border bg-card/40 p-2 sm:p-4`.

### `src/features/landing/Landing.tsx`

- Orden nuevo: `LandingNav` → `main`: `LandingHero` → `LandingTicker` →
  `LandingFeatures` → `LandingWhatNew` → `LandingShowcase` (si hay capturas) →
  `LandingAccess` (con `{!accepted && <DisclaimerInline redirectTo="/login" sectionId={null} />}`
  como children) → `LandingFooter`.
- Quitar el `{!accepted && <DisclaimerInline … />}` de debajo del hero.
- Mantener `accessHref`, `data-theme="dark"`, `colorScheme` y `#main-content`.

**Checkpoint Fase 7**: `tsc --noEmit` OK; `next build` OK; verificar en el HTML que
existe un solo `id="acceso"` con cookie y sin cookie.

---

## Fase 8 — Footer tipo póster

### `src/features/landing/LandingFooter.tsx`

- Mantener enlaces y tagline actuales; reorganizar en `max-w-6xl`:
  - Fila superior: marca (`favicon.svg` + nombre), tagline y `nav` de enlaces actuales.
  - Cierre: texto gigante `SCAUDIT PRO` en display, mayúsculas, `aria-hidden="true"`,
    `select-none`, `text-[clamp(2.5rem,11vw,8rem)] leading-none tracking-[-0.04em] text-foreground/10` (o degradado sutil con tokens), sin causar scroll horizontal
    (`overflow-hidden` en el footer).
  - Copyright actual debajo.

**Checkpoint Fase 8**: `tsc --noEmit` OK.

---

## Fase 9 — Verificación completa y revisión visual

1. `./node_modules/.bin/tsc --noEmit` → exit 0.
2. `node scripts/i18n-parity.mjs` → OK (paridad ES/EN).
3. `./node_modules/.bin/next build` → exit 0.
4. Revisión en navegador con build de producción:
   `./node_modules/.bin/next start --hostname 127.0.0.1 --port 3001`
   (cerrar cualquier `next dev` antes; el `Cache-Control` inmutable de
   `/_next/static` hace que dev sirva chunks viejos).
   - Escritorio 1440×900 y móvil 390×844: sin scroll horizontal
     (`document.documentElement.scrollWidth <= clientWidth`).
   - Nav, anclas `#producto`, `#funcionalidades`, `#novedades`, `#capturas`, `#acceso`
     aterrizan bajo el header sticky.
   - Menú móvil abre/cierra; `aria-expanded` y etiquetas correctas; links cierran el
     menú.
   - Selector ES↔EN recarga con `lang` y textos correctos.
   - Sin cookie: aviso inline visible en `#acceso`; aceptar lleva a `/login`.
   - Con cookie: el botón va a `/dashboard` y el aviso no se muestra.
   - Sin errores de CSP ni de consola; `og:image`/`twitter:image` siguen presentes.
   - `prefers-reduced-motion: reduce` emulado: cinta, pulso y aparición detenidos y el
     contenido visible.
   - Revisar `/disclaimer` en escritorio y móvil: sin cambios visuales (id igual al
     anterior).
5. Revisar `git status` y `git diff --stat`: solo archivos del spec. Confirmar que no
   hay cambios en `src/app/page.tsx`, `src/proxy.ts`,
   `src/shared/lib/disclaimer.ts` ni `src/app/disclaimer/`.
6. Actualizar `docs/plan-landing.md` con una nota breve en "Cambios posteriores a la
   fusión": rediseño visual, secciones nuevas y capturas agregadas.
7. Commit final (`feat(landing): rediseño visual Póster SOC`) si no se hicieron
   commits por fase. No hacer push.

## Riesgos y mitigaciones

- **Tailwind v4 y `@utility` anidadas en `@supports`**: si falla el build, usar clases
  planas `.landing-reveal` en `globals.css` (fuera de `@utility`).
- **Capturas con datos reales**: si el entorno local no tiene datos suficientes o no
  se puede entrar a las vistas, aplicar el fallback del spec (sin sección o sin
  tarjeta) y reportarlo.
- **Scroll horizontal en móvil**: revisar el texto gigante del footer y el `h1`; usar
  `break-words`/`overflow-hidden` y `clamp`.
- **Accesibilidad**: el `h1` conserva el texto real; los textos decorativos (LIVE,
  cinta duplicada, marca gigante) llevan `aria-hidden="true"`.
- **Rendimiento**: animaciones solo CSS, imágenes con `next/image`, capturas lazy en
  la sección 04, sin `backdrop-filter` nuevo en secciones grandes.
