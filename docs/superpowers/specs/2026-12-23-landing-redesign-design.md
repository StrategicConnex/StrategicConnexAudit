# Diseño — Rediseño visual "Póster SOC" de la landing

**Fecha**: 2026-12-23 · **Estado**: aprobado por el usuario · **Alcance**: solo presentación de la landing (`/`)

## Objetivo

Mejorar la landing de marketing con una estética editorial inspirada en una landing de
referencia (tipografía enorme en mayúsculas, grano, brillo radial, secciones numeradas,
aire, cinta deslizante, CTA en bloque, marca gigante en el footer), adaptada al tono
SOC/seguridad de SCAUDIT Pro.

No cambia la lógica del producto: ni gate del aviso, ni render dinámico, ni CSP, ni
imagen Open Graph, ni textos legales.

## Restricciones que se respetan

- **Contenido real**: textos actuales de `messages/{es,en}.json` (namespace `landing`),
  capturas reales del producto, sin métricas ni estados inventados.
- **Server Components**: la landing sigue sin estado de cliente nuevo. Solo siguen
  `LandingMobileMenu` y `LandingLangSwitcher` (ya existentes). Textos por prop threading
  con `landing-messages.ts` como tipo espejo y paridad ES/EN (`node scripts/i18n-parity.mjs`).
- **Aviso legal**: `/disclaimer` sigue como URL canónica y target del gate. El bloque
  inline del landing reutiliza `DisclaimerInline` (misma fuente de verdad).
- **Tema**: el wrapper de la landing mantiene `data-theme="dark"` forzado.
- **Sin dependencias nuevas**: no se agregan paquetes, fuentes externas ni imágenes remotas.
- **CSP**: sin estilos ni scripts inline nuevos que dependan de `unsafe-inline`; las
  utilidades nuevas viven en `globals.css`.

## Estructura de secciones

1. **Nav** (`LandingNav`): sin cambios de lógica ni de textos. Ajuste visual menor:
   links en mayúsculas suaves con `text-2xs`/tracking en escritorio; CTA, idioma y menú
   móvil intactos (incluido `LandingMobileMenu` con panel sólido).

2. **Hero (`#producto`)**
   - Badge mono: `hero.badge` ("Beta · Open source (MIT)").
   - `h1` grande en mayúsculas, display, `clamp` (~2.5rem a 4.5rem), en dos líneas.
   - Subtítulo y dos CTA (primario a `accessHref`, secundario a `#funcionalidades`).
   - Las 3 cifras reales actuales (`hero.stats`) en fila con separadores.
   - Captura real MITRE en marco SOC: barra superior con etiqueta mono
     "MITRE ATT&CK · COBERTURA", punto "LIVE" que pulsa (`aria-hidden`), esquinas
     técnicas decorativas y pie mono (`hero.mockCaption`).
   - Fondo: utilidad de grano (`landing-grain`) y brillo radial índigo/teal
     (`landing-glow`) detrás de la captura.

3. **Cinta deslizante** (`LandingTicker`, nuevo, server component)
   - Lista corta de capacidades reales en mono, separadas por un punto: MITRE ATT&CK ·
     API REST · Reportes PDF · Mapa Geo · Alertas SIEM · Anomaly detection · Adversary
     simulation · Plugins · PWA · i18n.
   - Claves nuevas `landing.ticker.items` (ES/EN).
   - Implementación CSS: pista duplicada; la copia extra lleva `aria-hidden="true"`.
     Animación detenida con `prefers-reduced-motion: reduce`. Sin JS.

4. **02 · Funcionalidades (`#funcionalidades`)**
   - Etiqueta de sección mono: "02 — Funcionalidades" (`landing.features.eyebrow`).
   - Título grande en mayúsculas y subtítulo actuales.
   - Las 10 tarjetas actuales (`features.items`) con número `01`–`10` en mono, ícono
     lucide, título y texto. Hover con borde primario. Grid 1/2/3 columnas.

5. **03 · Novedades (`#novedades`)**
   - Etiqueta de sección mono: "03 — Novedades" (`landing.whatNew.eyebrow`).
   - Título y las 5 tarjetas actuales (`whatNew.items`); la primera ocupa dos columnas
     en escritorio (`sm:col-span-2`), sin etiquetas de estado inventadas.

6. **04 · Así se ve (`#capturas`, nueva)**
   - Etiqueta mono "04 — Así se ve" y título corto (`landing.showcase.heading` /
     `subheading` en ES/EN).
   - 2 capturas reales nuevas tomadas con Playwright desde la app local (build o dev con
     bypass de auth), optimizadas en `public/landing/` (JPG/WebP), con pie mono
     (`showcase.items[].caption`). Candidatas: panel de cobertura MITRE (`/mitre-coverage`)
     y mapa Geo.
   - Cada captura va dentro del mismo marco de navegador/SOC del hero (sin barra "LIVE").
   - **Fallback**: si una captura no se puede obtener con datos reales, esa tarjeta no se
     muestra; si ninguna se obtiene, la sección no se renderiza y queda solo la captura
     MITRE del hero. No se usan imágenes de otros proyectos ni UI inventada.
   - La imagen Open Graph no cambia (sigue `/landing/panel-mitre.jpg`).

7. **05 · Acceso (`#acceso`)**
   - Se mueve el aviso legal inline de su posición actual (debajo del hero) a este bloque
     final, antes del footer.
   - `LandingAccess` (nuevo, server component): bloque redondeado grande con brillo
     radial, etiqueta mono "05 — Acceso", título tipo póster y texto
     (`landing.access.heading` / `subheading`), y CTA "Entrar a la beta" hacia
     `accessHref`.
   - Cuando falta la cookie, debajo del CTA se monta `DisclaimerInline` con todo su
     contenido legal actual (sin cambios de texto).
   - Cambio en `DisclaimerInline`: prop opcional `sectionId?: string | null` (por
     defecto `"acceso"`), para que en el landing el `id="acceso"` viva en la sección de
     `LandingAccess` y no haya ids duplicados. `/disclaimer` no se modifica.
   - Cuando ya hay cookie, el bloque muestra solo el CTA hacia `/dashboard`.

8. **Footer** (`LandingFooter`)
   - Columnas actuales de enlaces (Docs, MITRE, Aviso legal, Contacto) y tagline.
   - Cierre de póster: "SCAUDIT PRO" gigante en display (`aria-hidden`, `select-none`),
     con el copyright debajo.

## Estilo y movimiento (CSS en `globals.css`)

Clases utilitarias bajo el prefijo `landing-*` (o `@utility` equivalente) para no afectar
al dashboard:

- `landing-grain`: textura de grano sutil con SVG inline como `background-image` en
  `data:` URI, `pointer-events: none`, baja opacidad.
- `landing-glow`: brillo radial con los tokens primario/secundario.
- `landing-ticker` / `landing-ticker-track`: cinta deslizante (`translateX(-50%)`,
  `linear infinite`).
- `landing-reveal`: aparición suave con `animation-timeline: view()` y
  `animation-range`; si el navegador no soporta animaciones ligadas al scroll, el
  contenido queda visible sin animación (sin `opacity: 0` por defecto).
- Pulso del punto "LIVE" (`landing-pulse`).
- `@media (prefers-reduced-motion: reduce)`: detiene cinta, pulso y aparición.

Sin JavaScript de cliente nuevo. Los únicos componentes cliente siguen siendo
`LandingMobileMenu`, `LandingLangSwitcher` y los formularios existentes del aviso.

## Archivos

Modificados:

- `src/features/landing/Landing.tsx` (orden de secciones: Nav → Hero → Ticker →
  Funcionalidades → Novedades → Capturas → Acceso → Footer)
- `src/features/landing/LandingHero.tsx`
- `src/features/landing/LandingFeatures.tsx`
- `src/features/landing/LandingWhatNew.tsx`
- `src/features/landing/LandingFooter.tsx`
- `src/features/landing/LandingNav.tsx` (solo estilo)
- `src/features/landing/landing-messages.ts` (tipos nuevos)
- `src/features/disclaimer/DisclaimerInline.tsx` (prop opcional `sectionId`)
- `src/app/globals.css` (utilidades `landing-*` y keyframes)
- `messages/es.json`, `messages/en.json` (claves nuevas en namespace `landing`)

Nuevos:

- `src/features/landing/LandingTicker.tsx`
- `src/features/landing/LandingShowcase.tsx`
- `src/features/landing/LandingAccess.tsx`
- Capturas reales en `public/landing/` (una o dos, solo si se obtienen)

No se toca: `src/app/page.tsx` (metadata/OG y lectura de cookies), `src/proxy.ts`,
`src/shared/lib/disclaimer.ts`, `src/app/disclaimer/`, `docs/plan-landing.md` (salvo
nota breve de estado si hace falta), gate, CSP.

## Verificación

- `./node_modules/.bin/tsc --noEmit` sin errores.
- `node scripts/i18n-parity.mjs` en verde.
- `./node_modules/.bin/next build` exit 0.
- Revisión en navegador con build de producción (`next start` en 127.0.0.1:3001):
  escritorio 1440×900 y móvil 390×844; sin scroll horizontal; menú móvil, anclas
  (`#producto`, `#funcionalidades`, `#novedades`, `#capturas`, `#acceso`), cambio de
  idioma ES↔EN y aviso inline visible/funcional; `prefers-reduced-motion` emulado sin
  animaciones.
- Revisión de que el flujo aceptar aviso → `/login` sigue igual (código, no cambia).

## Riesgos

- **Capturas nuevas**: dependen de poder correr la app local con datos reales
  (`NEXT_PUBLIC_DEV_BYPASS_AUTH=true` o sesión). Si no se obtienen, se aplica el fallback
  (sección sin esa tarjeta o sin la sección).
- **Regresión visual**: los cambios de estilo podrían afectar `DisclaimerInline` en
  `/disclaimer` solo por el prop nuevo con valor por defecto; el render es idéntico.
- **Rendimiento**: las utilidades CSS nuevas son ligeras; se evita `backdrop-filter`
  extra en secciones grandes y se limita la animación al scroll.
