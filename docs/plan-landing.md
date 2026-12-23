# Plan — Landing page de marketing (enfoque HÍBRIDO)

**Fecha**: 2026-12-22 · **Rama**: `feat/marketing-landing` (fusionada en `35d0280` el 2026-12-23) · **Estado**: implementado

## Objetivo

Dar al proyecto una **landing page de marketing** como superficie de entrada pública, que muestre
el producto, las novedades y las funcionalidades, con la **experiencia de aviso legal inline**
(flujo: Landing → aceptar → `/login` → app) **sin eliminar la URL canónica `/disclaimer`** ni
tocar el gate del proxy.

Flujo objetivo:

```
Visitante → /  (landing marketing, pública)
              │  CTA "Acceder" → acepta el aviso inline (set cookie) → /login
              ▼
          /login → /dashboard (app real)

Rutas privadas sin cookie → proxy.ts → /disclaimer (gate intacto, URL legal canónica)
```

## Contexto verificado (blast radius del `/disclaimer` hoy)

- `src/proxy.ts:191` `disclaimerGate()` corre **antes** que `updateSession`; redirige toda ruta
  privada sin la cookie `disclaimer_accepted` a `/disclaimer?redirect=…` (`src/proxy.ts:199`).
- `src/shared/lib/disclaimer.ts:37` `PUBLIC_PATHS` incluye `/disclaimer`; `/login` **no** (el aviso
  es barrera antes del login). `/` **no** está hoy.
- `src/app/page.tsx` (raíz `/`) renderiza el Dashboard y hace `redirect("/login")` sin usuario.
- `src/app/disclaimer/` contiene: `page.tsx` (nota + `ProductStatus` + `RoadmapDisclosure` +
  `DisclaimerForm`), `actions.ts` (`acceptDisclaimer()` escribe la cookie), `es.json`/`en.json`,
  y tests `ProductStatus.test.tsx`, `RoadmapDisclosure.test.tsx`, `DisclaimerForm.test.tsx`,
  `roadmap-parity.test.ts`.
- `src/proxy.test.ts:279/326` afirman que `/` sin cookie → `/disclaimer`.
- Los únicos links internos a `/disclaimer` están en `src/app/disclaimer/page.tsx:74/81`. Bajo
  riesgo de rotura externa.
- `/dashboard`, `/login`, `/mitre-coverage`, `/ai/health` ya existen.

## Decisión de arquitectura: HÍBRIDO

Plegar el **contenido** del aviso al landing (experiencia de una sola página) pero **conservar**
`/disclaimer` como ruta canónica y target del gate. Se cumple el pedido ("el disclaimer es parte
del landing") sin sacrificar la URL legal ni la estabilidad del proxy.

**Por qué no fusión total**: obligaría a repuntar el redirect del gate (`proxy.ts:199`) hacia `/`,
reescribir 2 tests de `proxy.test.ts` y reubicar 4 componentes con sus tests — todo sobre la
superficie de seguridad, sin ganancia clara para una beta open source no monetizada.

**Por qué no es duplicación**: los bloques del aviso se extraen a componentes compartidos; el
landing y `/disclaimer` montan los **mismos** componentes (una fuente de verdad, dos entradas).

## Decisiones de diseño

1. **Landing en `/`, Server Component estático** (sin `force-dynamic`) → prerender, FCP/Lighthouse
   óptimos, sin queries. Reemplaza el Dashboard en la raíz.
2. **App entry pasa a `/dashboard`** (ya existe en `src/app/dashboard/page.tsx`). Auditar y
   actualizar links/redirects internos que hoy apuntan a `/` (grep `href="/"`, `redirect("/")`).
3. **Gate sin cambios**: `proxy.ts` sigue redirigiendo privados a `/disclaimer`. Sólo se **agrega
   `/` a `PUBLIC_PATHS`** (`src/shared/lib/disclaimer.ts:37`) para que la landing sea pública.
   `/disclaimer` permanece listado.
4. **Aviso inline en el landing**: cuando falte la cookie `disclaimer_accepted`, el landing muestra
   el bloque "Aviso beta" (`ProductStatus` + `RoadmapDisclosure` + `DisclaimerForm`) y el CTA
   "Acceder" dispara `acceptDisclaimer()` y navega a `/login`. Con la cookie presente, el CTA va
   directo a `/login`/`/dashboard` sin el bloque.
5. **Extracción compartida**: mover `ProductStatus`, `RoadmapDisclosure`, `DisclaimerForm` y el
   server action `acceptDisclaimer()` a `src/features/disclaimer/`. `/disclaimer/page.tsx` pasa a
   reutilizarlos (conserva su `metadata` legal e indexable).
6. **i18n**: claves `landing.*` en `messages/es.json` y `messages/en.json`; el bloque del aviso
   reutiliza `disclaimer/es.json`/`en.json` movidos a la feature. Pasar `pnpm guard:i18n`.
7. **Design system**: tokens OKLCH del repo (dark por defecto, `--primary` oro, `glass-card`,
   Space Grotesk/Inter/JetBrains Mono). Reutilizar `LanguageSwitcher` y el skip-link `#main-content`.
8. **Imágenes**: screenshots **reales** del producto (no UI inventada) + 1 hero abstracto generado.

## Estructura de la landing (contenido real, sin métricas inventadas)

1. **Nav** — `/logo.svg`, links (Producto, Funcionalidades, Novedades, Docs), botón
   "Acceder" → `#acceso` (aceptar inline) o `/dashboard` si ya aceptó.
2. **Hero** — titular + bajada ("Enterprise Network Intelligence & Security", ver
   `src/app/layout.tsx:41`) + CTA "Entrar" + screenshot real del dashboard con marco de navegador
   + badge "Beta".
3. **Qué es** — 4 cards: Inteligencia de red · Superficie de ataque · Auditoría SEO técnica · Copilot IA.
4. **Funcionalidades** — Descubrimiento continuo de activos · MITRE ATT&CK mapping · API pública
   REST + Swagger · Reportes PDF white-label · Mapa Geo (Leaflet) · Alertas SIEM multi-canal ·
   Anomaly detection · Adversary simulation · Plugin marketplace · PWA + i18n.
5. **Novedades** (🆕) — Self-RUM · Live Streaming Metrics · Benchmarking vs industria · Pool IA
   multi-proveedor con failover (OpenRouter→Groq→Gemini) · API Keys dashboard.
   *(Fuente: marcadores "🆕" del README y roadmap 36/36 — contrastar contra código antes de publicar.)*
6. **Capturas de producto** — IntelligenceTab, `/mitre-coverage`, mapa Geo, `/ai/health`.
7. **Stack / confianza** — Next.js 16 · TS 5 · Supabase · Trigger.dev · MIT open source.
8. **CTA final** — "Acceder a la beta".
9. **Footer** — `/docs`, `/mitre-coverage`, `/disclaimer`, contacto.

## Plan de imágenes

**A. Screenshots reales** (prioridad):
- Levantar la app (`pnpm dev` con `NEXT_PUBLIC_DEV_BYPASS_AUTH=true`) o usar `scaudit.vercel.app`.
- Capturar con Playwright (ya en el repo): viewport 1440×900, dark theme, de `/dashboard`,
  IntelligenceTab, `/mitre-coverage`, `/ai/health`.
- Optimizar a WebP en `public/landing/*.webp`; servir con `next/image`.

**B. Hero / arte de marketing** (abstracto, sin UI ni métricas falsas):
- 1 hero (estética SOC/consola, paleta oro/teal OKLCH) + fondos decorativos por sección.
- Se genera con la herramienta de imágenes del workspace en la fase de implementación.

> No reutilizar `sc-sentinel-landing.png` (raíz del workspace): pertenece a SC-Sentinel, otro proyecto.

## Tareas por fase

### Fase 0 — Preparación (local, sin producción)
- [ ] Crear rama `feat/marketing-landing`.
- [ ] Confirmar que `/dashboard` renderiza idéntico a lo que hoy sirve `/`.
- [ ] Grep de links/redirects internos a `/` → redirigirlos a `/dashboard`.

### Fase 1 — Gate y routing
- [ ] `src/shared/lib/disclaimer.ts`: agregar `"/"` a `PUBLIC_PATHS` (dejar `/disclaimer`).
- [ ] `src/app/page.tsx`: reemplazar Dashboard por la Landing (nuevo).
- [ ] Verificar `/dashboard` como entry de la app; ajustar `redirect`/links.
- [ ] `metadata` de la landing (title/description/OG) + `robots` indexable.

### Fase 2 — Extracción del aviso (compartido)
- [ ] Crear `src/features/disclaimer/` con `ProductStatus`, `RoadmapDisclosure`, `DisclaimerForm`.
- [ ] Mover `acceptDisclaimer()` a `src/features/disclaimer/actions.ts`.
- [ ] `/disclaimer/page.tsx` reutiliza los componentes; conserva `metadata` legal.
- [ ] Reubicar (no borrar) los 4 tests de `src/app/disclaimer/`.

### Fase 3 — Componentes del landing
- [ ] `src/features/landing/`: `Nav`, `Hero`, `FeaturesGrid`, `WhatNew`, `Screenshots`,
      `DisclaimerInline`, `CtaSection`, `Footer`.
- [ ] Server Components + `next-intl`; reutilizar `glass-card`/tokens y `LanguageSwitcher`.
- [ ] Lógica condicional del bloque de aviso según cookie `disclaimer_accepted`.

### Fase 4 — Contenido i18n
- [ ] `landing.*` en `messages/es.json` y `messages/en.json`; `pnpm guard:i18n` en verde.

### Fase 5 — Imágenes
- [ ] Capturas Playwright + conversión WebP a `public/landing/`.
- [ ] Hero generado (paleta OKLCH, sin métricas falsas).

### Fase 6 — Verificación (gates del repo)
- [ ] `pnpm typecheck` · `pnpm lint` · `pnpm format:check`
- [ ] `pnpm test` (Vitest) · `pnpm test:e2e:a11y` (axe)
- [ ] Lighthouse de `/` (performance/accesibilidad/SEO).
- [ ] Test de gate: sin cookie, `/` muestra landing (no redirect); `/disclaimer` sigue accesible;
      ruta privada sin cookie → `/disclaimer`; `/` en `PUBLIC_PATHS` no rompe `proxy.test.ts`.

## Riesgos / pitfalls

- **Bucle de redirect**: el gate apunta a `/disclaimer` (no a `/`), así que eximir `/` no genera
  bucle. Aun así, testear el trío `/` ↔ `/disclaimer` ↔ `/login`.
- **CSP nonce**: el landing es prerender → respeta el `<meta>` CSP de `src/app/layout.tsx:129`.
  Imágenes locales: `img-src 'self'` ya lo cubre, sin cambios de CSP.
- **No romper `/dashboard`**: mover el dashboard de `/` puede afectar links; grep-ear `href="/"`
  y `redirect("/")` antes de tocar.
- **Self-RUM**: el beacon de `src/app/layout.tsx:165` sigue activo; no interfiere con el landing.
- **Contenido "novedades"**: proviene del README (declarativo). Contrastar contra código/roadmap
  vigente antes de publicar (regla de honestidad).

## Estado de implementación (2026-12-23)

Implementado en `feat/marketing-landing` y fusionado en `main` (`35d0280`).

- `src/app/page.tsx` renderiza la landing en `/`; el dashboard vive en `/dashboard`.
- `src/features/landing/`: `Landing`, `LandingNav`, `LandingHero`, `LandingFeatures`,
  `LandingWhatNew`, `LandingFooter`, `LandingLangSwitcher`, `LandingMobileMenu` y
  `landing-messages.ts` (tipo espejo del namespace `landing`).
- `src/features/disclaimer/`: componentes del aviso extraídos de `src/app/disclaimer/`
  (fuente única) + `DisclaimerInline` para el bloque inline.
- `src/shared/lib/disclaimer.ts`: `/` agregado a `PUBLIC_PATHS`; `/disclaimer` sigue como
  URL canónica y target del gate.
- `messages/es.json` y `messages/en.json`: namespace `landing` + claves del menú móvil.
- Hero con captura real del panel MITRE Coverage (`public/landing/panel-mitre.jpg`).

### Cambios posteriores a la fusión

- **Prerender: intentado y revertido**. Se movió la lectura de `disclaimer_accepted` y
  del locale a un hijo async dentro de `<Suspense>` en `src/app/page.tsx`, pero `/` siguió
  saliendo dinámica (ƒ): el layout raíz (`src/app/layout.tsx`) lee `headers()` (nonce CSP)
  y `getLocale()` (cookies), y Next exige render dinámico para aplicar el nonce CSP por
  petición. Prerenderizar `/` exigiría quitar el nonce (debilitar la CSP) o separar el
  layout raíz en un route group con su propia CSP. Se revirtió el split y `page.tsx` vuelve
  a leer las cookies directo, como en la fusión.
- **Open Graph**: `metadata` de la landing con `metadataBase`, `og:image` y
  `twitter:image` apuntando a `/landing/panel-mitre.jpg`.
- **Menú móvil**: `LandingMobileMenu` (client) visible bajo `md`, con los links de sección,
  Docs y el CTA de acceso. El botón "Acceder" de escritorio se oculta en móvil.
- **Sin `/pricing`**: se eliminó la ruta `src/app/pricing/page.tsx` y sus enlaces (nav,
  footer, modal de planes y `scripts/e2e/prod-visual-check.mjs`). El producto no se
  monetiza (open source, MIT); los planes solo existen para rate limiting interno.
- **Hero**: comentario `TODO(Fase 5)` actualizado; la imagen ya es captura real.
- **Rediseño visual "Póster SOC"** (spec `docs/superpowers/specs/2026-12-23-landing-redesign-design.md`,
  plan `docs/superpowers/plans/2026-12-23-landing-redesign-plan.md`): hero con marco SOC
  y punto LIVE, cinta de capacidades, secciones numeradas 02–05, tarjetas con número,
  sección "Así se ve" (`#capturas`) y CTA final (`#acceso`) con el aviso inline movido
  ahí. `DisclaimerInline` acepta `sectionId` (por defecto `"acceso"`; el landing pasa
  `null` para no duplicar el id). Capturas reales nuevas: `public/landing/panel-swagger.webp`,
  `public/landing/panel-docs.webp` y `public/landing/panel-geo.webp` (mapa Geo tomado con
  sesión real y datos reales). Las capturas se convirtieron a WebP (calidad 82): el peso
  total baja de ~359 KB a ~144 KB. `public/landing/panel-mitre.jpg` se conserva porque es
  la imagen Open Graph (`/landing/panel-mitre.webp` es la del hero). Al capturar el mapa Geo se corrigieron dos fallos de
  `GeoMap.tsx`: los marcadores no se dibujaban al abrir el mapa por primera vez (efecto
  previo al import dinámico de Leaflet) y la leyenda se solapaba con el zoom; el
  contenedor ahora usa el fondo del tema. Footer con "SCAUDIT PRO" gigante.

### Del plan que no se implementó

- Otras capturas con sesión del dashboard (solo MITRE, Swagger, Docs y Mapa Geo).
- Sección "Qué es" (4 cards) y sección de stack/confianza.
- Capturas en WebP: hecho (las capturas del hero y de "Así se ve" son `.webp`).

## Qué NO se verificó (estado de este plan)

- No se ejecutó la app ni se midió que `/dashboard` renderice idéntico a `/` hoy (se leyó el
  código, no se corrió).
- No se confirmó la existencia de capturas previas reutilizables del dashboard.
- No se midieron Lighthouse/axe del landing.
- El listado de novedades no fue contrastado línea-a-línea contra el código; es del README.
