---
layout: default
title: Changelog
nav_order: 6
permalink: /docs/changelog
version: 1.3
fecha: 2026-12-24
autor: Equipo SCAUDIT
estado: Aprobado
---

# Changelog — StrategicAudit Pro (SCAUDIT)

{: .no_toc }

<details open markdown="block">
  <summary>Table of Contents</summary>
  {: .text-delta }
1. TOC
{:toc}
</details>

---

### ✅ 2026-12-24 - TD-27 RESUELTA: ventana 24 h de app_logs limpia

- **TD-27 RESUELTA**: consulta de solo lectura a `app_logs` a las **2026-12-24T04:18:45.281Z** → **0 eventos `chat.citation.unverified` en las últimas 24 h** (último evento 2026-12-22T02:17:37.949Z); la precondición `critical` ≤ 7 d sigue vigente (1 hallazgo). Se cumplen los tres criterios: n ≥ 20 turnos streamed con `unverifiedCount == 0` (22/22 con `groq:openai/gpt-oss-120b`), citas reales verificadas (20/22 con ≥ 1 cita, 16 ids reales del proyecto) y ventana de 24 h limpia. Sin fixture sintético.
- **Tablero**: 29 deudas → 26 resueltas, 1 abierta (TD-18 — RESEND_API_KEY por diseño) y 2 parciales (TD-23, TD-28). REQ-002 sigue ABIERTO (G-1/G-2).

### 2026-12-23 - TD-08: 70/70 snapshots Drizzle reconstruidos

- **TD-08 RESUELTA**: reconstruidos los 60 snapshots intermedios faltantes de `drizzle/meta/` (70 snapshots para 70 entradas del journal, cadena `id`/`prevId` continua). Cada snapshot se generó desde el esquema Drizzle TypeScript del commit histórico que introdujo la migración (`git archive` + `generateDrizzleJson` de `drizzle-kit/api`); las migraciones SQL-only reutilizan el snapshot anterior. Los 10 snapshots existentes se preservaron (3 con `prevId` corregido para encadenar).
- **Verificación**: `drizzle-kit check --dialect=postgresql --out=drizzle` → PASS; `drizzle-kit generate` sobre una copia temporal de `drizzle/meta` con el esquema actual → "No schema changes"; el snapshot `0069` coincide con el esquema TS actual ignorando `id`/`prevId`/`_meta`. No se tocó la BD ni se añadieron policies/RLS/`internal` a los snapshots (convención TS del repo).
- **Tablero**: 29 deudas → 25 resueltas, 2 abiertas (TD-18, TD-27) y 2 parciales (TD-23, TD-28).

### 🔎 2026-12-22 - TD-27: auditoría real + sesión n=20 de citas (gate no cumplido)

- **Precondición satisfecha sin fixture**: auditoría real del producto (`POST /api/intelligence`) sobre el dominio del owner `strategicconnex.com.ar` en el proyecto de smoke `7b22380b-0325-4a83-b60f-67e90e37610e` → investigación `f621124a-0f74-4dd4-8910-e328f7912bff` (score 25, 16 hallazgos: 1 `critical` DMARC ausente, 2 `high`, 1 `medium`, 1 `low`, 11 `info`). Ya existe un hallazgo `critical` real ≤ 7 d visible por RLS para la cuenta de smoke.
- **Sesión n=20 turnos streamed** con `intelligenceContext { projectId }` (20 preguntas únicas, gap 13 s): 20/20 HTTP 200, 0 aciertos de caché, **15/20 respuestas con ≥ 1 cita real verificada** (15 ids distintos, todos en BD; incluye el `critical`), `unverifiedCount` 0 en 18/20 y **1 en 2/20** (turnos #1 y #14, ambos servidos por `openrouter/free`; los 17 de `groq:openai/gpt-oss-120b` dieron 0). 2 eventos nuevos `chat.citation.unverified` en `app_logs` (02:11:12Z, 02:17:37Z).
- **Estado TD-27**: pasa de BLOQUEADA (owner) a **ABIERTA**; falta (a) 0 marcadores no verificados (adherencia del modelo, el prompt ya lo prohíbe), (b) repetir n ≥ 20 con `unverifiedCount == 0`, (c) ventana de 24 h de `app_logs` limpia. Registro actualizado: 24 resueltas, 3 abiertas (TD-08/TD-18/TD-27), 2 parciales (TD-23/TD-28).
- **Reintento con Groq (03:47-03:53Z)**: `/api/ai/healthcheck` mostró la cadena OpenRouter agotada por cuota (`openrouter/free` y nemotron 429 `free-models-per-day`, `overallStatus=degraded`), así que el failover sirvió `groq:openai/gpt-oss-120b` en **22/22 turnos exitosos** (20 + 4 extra; 2 turnos devolvieron 503 por failover agotado y no cuentan). 0 caché, **20/22 con ≥ 1 cita real** (16 ids distintos, todos reales del proyecto), **`unverifiedCount` = 0 en 22/22** y **0 eventos nuevos** en `app_logs`. Cumplido el n ≥ 20 con `unverifiedCount == 0`; falta solo la ventana de 24 h de `app_logs` (último evento 2026-12-22T02:17:37.949Z → verificable desde 2026-12-23T02:17:37Z).

### 📊 2026-12-21 - TD-28(c) medido, TD-08 inventariado y REQ-002 G-1 parcial

- **TD-28 (c) — medición completada, objetivo no alcanzado**: `chat-ttft-measure.mjs` contra producción con n=10, preguntas únicas y 0/10 aciertos de caché → TTFT cliente p50 **3 100 ms** (2 782–7 997); pre-router p50 1 286 ms (ctx 1 168, quota 117), router 509 ms, no atribuido 1 367 ms. El CTE único de TD-28(a) reduce ctx de 1 492 → 1 168 ms (-22 %), pero el objetivo ≤1 500 ms sigue sin cumplirse. No se marca resuelta: el recorte restante depende de decisiones de infraestructura/región, no de un cambio de código local.
- **TD-08 — inventario real**: el registro afirmaba 12 snapshots ausentes; verificación `2026-12-21`: 70 entradas en `_journal.json` vs 10 snapshots presentes → 60 ausentes. No bloquea CI (`drizzle-kit check`, `migrate` y guards verdes); el `DIRECT_URL` disponible apunta al mismo proyecto Supabase y no aporta los estados históricos del esquema.
- **REQ-002 G-1 — jornada parcial (no cierra)**: `lcp-diag.mjs`, n=3 por perfil contra producción, filas `synthetic` verificadas en BD: `desktop` 2 508/884/1 004 ms y `mobile` 2 692/1 844/2 240 ms. p75 (máx. con n=3) 2 508 ms y 2 692 ms: ambos perfiles en rojo; las jornadas medidas (2026-10-30 y 2026-12-21) no son consecutivas, así que la serie de 3 días se reinicia. G-2 sigue con n=0 sesiones reales en `/` (27 filas / 8 sesiones reales en otras rutas en 7 d).

### ✅ 2026-12-20 - Compliance ISO 27001 (MVP): catálogo, motor honesto, API y tab

- **ISO 27001 MVP**: catálogo completo de 93 controles del Anexo A (src/server/compliance/catalog/iso27001-annex-a.ts), motor puro de evaluación con reglas restrictivas anti-sobre-afirmación (ngine.ts), tabla compliance_attestations con RLS owner-only (migración idx 68 + manifest RLS), endpoints GET /api/compliance/iso27001/overview, POST /api/compliance/iso27001/attestation (solo admin owner) y GET /api/compliance/iso27001/evidence-pack (JSON adjunto con X-SHA256), tab compliance en el dashboard con i18n ES/EN, OpenAPI, tests unitarios y de integración, y docs/modules/compliance.md.

## Diciembre 2026 - Cierre de baches técnicos y CI

### ✅ 2026-12-20 - TD-20/21/24/28/29: CI verde, particiones, contexto Copilot server-side y 1 CTE

- **TD-24 RESUELTA**: el Copilot flotante ya no envía `dashboardData` desde el cliente; `AiCopilot` envía solo `dashboardContext: { projectIds }` (máx. 50 UUIDs visibles) y `src/server/ai/dashboard-context.ts` resuelve en un único CTE bajo RLS + `owner_id = userId` nombre, dominio, salud de la última auditoría completada, conteo de issues e integraciones sin credenciales. Validación estricta (`400 Contexto del dashboard inválido`), `context` se mantiene como fallback legado y `intelligenceContext` conserva prioridad. OpenAPI y `docs/chat/CHAT-CONTRACT.md` actualizados.
- **TD-21 RESUELTA**: higiene automática de particiones de `uptime_logs` en `src/trigger/uptime-partition-hygiene.ts` conectada a `cleanup-old-logs` (sin cron nuevo): pre-crea particiones UTC N/N+1/N+2 y elimina particiones `uptime_logs_YYYY_MM` de más de 13 meses; tests PGlite.
- **TD-28 (a) RESUELTA**: `intelligence-context.ts` reescrito a un solo statement CTE bajo `withRLS` (misma semántica), reduciendo los roundtrips de contexto; (b) `scheduleAiUsage` con `after()`; (c) latencia objetivo pendiente de medición post-deploy.
- **TD-20 y TD-29 RESUELTOS**: jobs `API Contract Test` (modo efímero local sin dependencia del owner) e `Integration (Postgres real)` verdes en CI.
- **TD-17 RESUELTA**: umbrales de cobertura elevados +5 pts (lines 51 / branches 40 / functions 44 / statements 50) tras verificar cobertura real de CI 60.48/49.53/54.42/61.96 (run 50643981144); regresión bloqueada por itest --coverage.
- **Tablero**: 29 deudas → 22 resueltas, 3 abiertas (TD-08, TD-17, TD-18), 1 bloqueada (TD-27) y 2 parciales (TD-23, TD-28).

---

## Noviembre 2026 - Consolidación documental del workspace

### ✅ 2026-11-01 - Consolidación del proyecto y de la documentación

- **Informe Maestro creado**: `docs/MASTER-REPORT-2026-11-01.md` — índice único de la consolidación: estado verificado del workspace, mapa documental completo, disposición de residuos, síntesis de deuda viva (19/29 resueltas) y próximos pasos.
- **Nuevo doc de estado vigente**: `docs/architecture/CURRENT-STATE.md` v1.0 — snapshot del stack real (Next.js 16.3.3, Drizzle 67 migraciones/78 tablas con paridad, 78 API routes en 25 dominios, 34 task IDs de Trigger.dev, 333 archivos de test), sustituye a SRS-V2 y Master-Database-V2 como referencia de estado.
- **Archivados los doc de diseño de la raíz del workspace**: `SRS-Strategic-AuditPro-V2.md`, `Master_Database_V2.md`, `Plan_de_Accion_StrategicAudit_Pro_v2.md` y `Plan_de_Mejoras_StrategicAudit_Pro.md` se movieron a `docs/archive/legacy-root-docs/` con banner **HISTÓRICO** (describían el stack aspiracional de mayo-2026).
- **Limpieza de residuos** (archivados sin eliminar, en `_archivados-2026-11-01/` de la raíz): `nuevo/` (borrador del action de disclaimer con errata de cookie, ya cubierto por `actions.ts` + `src/shared/lib/disclaimer.ts`), logs de desarrollo vacíos, `Foto.png`/`Foto2.png` y `.mig-pricing.html`.
- `docs/index.md` pasa a **v1.4**: enlaces al Informe Maestro y al Estado Actual + nota de vigencia de métricas.
- **Reclasificación de deuda (TD-20, TD-27)**: el tablero pasa de «8 ABIERTAS» a **6 ABIERTAS + 2 BLOQUEADAS en decisión** — TD-20 queda interna/técnica (desbloqueo documentado: contrato en vivo efímero en CI: Next server + BD de CI + API key de test + Newman contra localhost, sin dependencia del owner) y TD-27 queda como **dependencia externa** (credenciales de cuenta con hallazgos `critical` reales; limitación conocida del QA, reevaluación 2026-11-04). No se marca ninguna «RESUELTO» sin evidencia.

- **TD-29 IMPLEMENTADO** (queda "en validación CI"): `tests/integration/setup.ts` reescrito con arnés real (fixtures con `randomUUID()` + FK válidas, re-export `withRLSIntegration`/`directDb`/`eq`, limpieza con cascade) y las 4 suites de integración reescritas (`.returning()` en vez de `.rowCount`, enums válidos, sin pseudo-SQL). Nueva migración idempotente **`drizzle/2026-11-01_td29_tenant_fixture_rls.sql`** (idx 67): policies owner-only faltantes (`audits_update_owner`, `audits_delete_owner`, `intelligence_findings_delete_owner`) + grants DML completos a `authenticated`/`service_role` (users/projects/audits/findings). `ai-real-connections.test.ts` intacto (opt-in). El tablero pasa a RESUELTO cuando el job `Integration (Postgres real)` corra verde.

---

## Octubre 2026 - Sprint 5: Anti-monodependencia del pool IA

### ⚡ 2026-10-20 — H-09 cerrada en producción (self-RUM live) + fix beacon 307 + H-10 supabase fuera del first-load

**H-09 (self-RUM) — pipeline completo verificado en prod:**
- El beacon `vitals.js` vive en el layout de la app con el proyecto dedicado
  (`NEXT_PUBLIC_RUM_PROJECT_ID`) y el token real (`NEXT_PUBLIC_RUM_BEACON_TOKEN`, P0-3).
- Cadena verificada con navegador real (headless, sesión viva): `vitals.js` →
  `web-vitals.iife.js` → **3 × POST 204**; smoke POST manual → 204 con
  `session_id='smoke-ciclo-h09'`; filas confirmadas en `web_vitals_logs`.
- **Bug crítico del interstitial (commit `3143adc`):** el disclaimer gate
  redirigía `GET /scripts/vitals.js` → 307 HTML **también para los clientes**
  (cross-origin + SameSite=Lax => la cookie del disclaimer nunca viaja; el RUM
  comercial estaba roto por diseño). `/scripts` y `/vendor` ahora son
  rutas públicas del gate.
- **Incidente 2026-10-19 23:00** (commit `b125550`): una env opcional con valor
  inválido (`NEXT_PUBLIC_RUM_PROJECT_ID` no-UUID) tumbo toda la app (500) por
  re-lanzar el ZodError de validación en `instrumentation.register()`. Ahora
  `validateEnvSoft()` degrada las opcionales (log auditable) y solo los fallos
  duros abortan; el layout además valida el UUID antes de pintar el beacon.
- Card RUM: botones **Ver/Ocultar token** (A-3: owner/admin, re-enmascara tras
  rotar) y **Copiar token** directo; el snippet en pantalla muestra el token
  enmascarado — el real solo viaja por copiado (evita repetir el incidente del
  copy manual) (commit `ff3bad2`).

**H-10 (parcial) — supabase fuera del first-load de `/` (commit `ede6e94`):**
- El chunk EAGER de 214,9 KB (createClient + GoTrueClient + GoRealtime) venía
  de un import estático en `OverviewTab` usado solo tras mount; ahora entra vía
  `await import` con degradación a polling en fallo. Mismo shuffle en
  `LiveMetricsBar` y `useRealtimeMetrics`.
- **Medido en build**: first-load `/` 1.324 → **1.095,5 KB raw (−17,3%)** /
  399 → **330,3 KB gzip (−17,2%)**; 0 fingerprints de supabase en first-load.
- Queda pendiente: chunk `react-dom` en 388 KB [INFERRED] vs 229 KB del
  baseline 09-26 — investigación separada.

### 🤖 2026-10-19 — Failover inter-proveedor Groq/Gemini + fix del chatbot

**Problema:** el chatbot (Strategic Copilot, `/api/ai/copilot`) mostraba "⚠️ Motor de IA
temporalmente no disponible" cuando la cadena OpenRouter se agotaba (429
`free-models-per-day` del free tier, 50 req/día — verificado en vivo hoy).

**Solución:** `FALLBACK_PROVIDERS` en `src/server/ai/ai-router.ts` (enmienda owner
anti-monodependencia):

| Capa | Cambio |
|------|--------|
| Failover | Tras agotarse la cadena OpenRouter de la tarea, el router prueba **Groq `openai/gpt-oss-120b`** y **Gemini `gemini-3.8-flash`** (endpoints OpenAI-compatibles, circuit breaker propio, claves opcionales `GROQ_API_KEY`/`GEMINI_API_KEY`) |
| Env | `src/env.ts` + `src/shared/config/env-secrets.ts`: claves opcionales; sin clave el proveedor se salta |
| Robustez | Piso de **512 `max_tokens`** en el failover (los modelos reasoning consumen el budget y un cap corto devolvía "respuesta vacía" falsa) |
| Observabilidad | Healthcheck con probes del failover + guard env-parity (`groqConfigured`/`geminiConfigured` como recomendadas, no críticas) |
| Compatibles | Sin clave OpenRouter la llamada va directa al failover; los evals (`modelOverride`) no entran al failover; presupuesto Vercel respetado en routes (`maxDuration` 120s) |

**Verificación en vivo (2026-10-19):** con OpenRouter 429 en toda su cadena, el pool
responde vía `groq:openai/gpt-oss-120b` (1.3-1.8s) en general-chat e incident-brief
(e2e `src/scripts/e2e-ai-router.ts` 6/6); Groq y Gemini responden PONG + `json_object`
+ tools directos (`tests/integration/ai-real-connections.test.ts`, 8/9 con las 4
llamadas reales medidas OK — corrida final 9/9 ✅ tras el ajuste del prompt del test
live de Groq; corrida intermedia con prompt antiguo fue 8/9 antes de aplicar el piso
de 512 `max_tokens` en el failover).

### 📊 2026-10-19 — Self-RUM: auto-instrumentación CWV del propio sitio (H-09, paso 2)

**Snippet instalado** (faltaba el middleware de instrumentación): `src/app/layout.tsx`
renderiza `public/scripts/vitals.js` vía `next/script` con `strategy="lazyOnload"` cuando
`NEXT_PUBLIC_RUM_PROJECT_ID` está definida (+ `NEXT_PUBLIC_RUM_BEACON_TOKEN` opcional del
P0-3 anti-DB-bloat). Sin la env el beacon **no se renderiza** (fail-closed): las métricas
propias nunca se mezclan con las de clientes. Env validada en `src/env.ts`
(`env.test.ts` 14/14 ✅) y documentada en `.env.example`.

**Estado H-09:** paso 1 (owner seteó `ALLOWED_TELEMETRY_ORIGINS` en Vercel) ✅ — el
preflight a `/api/telemetry/vitals` ya devuelve el eco del origin propio; paso 2 (snippet)
✅ implementado en código (commit `07e1f20`, env-driven); hallazgo 500-opaco **FIXED**
(commit `931730e`): catch granular DB con 404/503 auto-diagnósticos · **VERIFICADO EN
PROD 2026-10-19 19:26** — POST `projectId` inexistente + origin permitido → **404
`{"error":"Project not found or inactive"}`** (era 500 opaco); OPTIONS preflight → 204 +
ACAO eco ✅; `{}` → 400 Zod ✅; origin externo → 403 ✅; JSON malformado → 500
estandarizado (el beacon emite JSON válido, no aplica en la práctica — pulido futuro no
crítico). Matriz completa: el 500 de la mañana era transient cold-start de la capa DB —
ahora cualquier repetición sale como 503 `telemetry_unavailable` con log `(stage,
pgCode)` visible en Vercel → Functions → Logs, sin necesidad de Sentry · **Queda para el
owner**: 1) ~~ALLOWED_TELEMETRY_ORIGINS~~ ✅; 2) ~~snippet~~ ✅ en código; 3) crear
proyecto self-RUM "scaudit.vercel.app" en dashboard + copiar UUID real; 4) setear
`NEXT_PUBLIC_RUM_PROJECT_ID` en Vercel → redeploy; 5) probar POST con el UUID real
(esperado 204) y luego `SELECT count(*) FROM web_vitals_logs;` > 0 — ahí H-09 queda
cerrado con beacon real; 6) revocar la antigua clave Gemini filtrada `AIzaSyA…` (sigue).

### 📄 2026-10-19 — Export PDF roto por html2canvas + Tailwind v4 OKLCH (fix renderizado)

**Problema:** «Hubo un error al generar el PDF» en la página de auditoría
(`/projects/[id]/audits/[auditId]`): `exportElementToPdf` capturaba el DOM con
`html2canvas@1.4.1`, cuya librería abandonada (2022) parsea los colores en JS y lanza
`Error: Attempting to parse an unsupported color function "oklch"` con los tokens del
design-system de Tailwind v4 (`--bg: oklch(23.5% 0.016 264)`). El hook `onclone` con el
regex `oklch→rgb` no alcanzaba: el throw ocurre al parsear estilos del documento
original antes del clone. **Reproducido en vivo** (playwright headless + las libs reales
+ los tokens reales de `globals.css`).

**Solución:** renderer migrado a `modern-screenshot@4.7.0` (`domToJpeg`, paint nativo
vía foreignObject — el motor CSS del navegador soporta oklch por definición; libería
mantenida, 2026-04). `pdf-utils.ts` mantiene el slicing multi-página A4 de jsPDF
(dataURL directo, mediando `getBoundingClientRect`); el tema claro white-label pasa a
inyectarse en `document.head` durante la captura y retirarse en `onAfterExport`
(finally), sustituyendo al ya inexistente `clonedDoc`. `+modern-screenshot −html2canvas`
(sin otros consumidores). Validado: reproducción playwright captura ok (JPEG válido
132 KB con oklch), pdf-utils tests 6/6 réescritos (mock de `domToJpeg`), typecheck +
eslint limpios.  ⚠️ Nota operacional: pruebas de captura reales requieren desplegar y
correr el export desde la UI de producción; el smoke local exacto está en
`TEMP/opencode/repro-oklch` (no versionado).

---

## Julio 2026 — Sprint 3: History + Alerting + API

### P0.2 ✅ Historical DNS/WHOIS Tracking

**Nuevo módulo:** `src/server/intelligence/history/`

Módulo completo de persistencia histórica y detección de cambios para registros DNS y WHOIS.

| Archivo | Propósito |
|---------|-----------|
| `src/server/intelligence/history/types.ts` | Tipos compartidos: `DnsSnapshot`, `WhoisSnapshot`, `DnsChange`, `WhoisChange` |
| `src/server/intelligence/history/dns-history.ts` | Persistencia de snapshots DNS + `detectDnsChanges()` con diff entre snapshots |
| `src/server/intelligence/history/whois-history.ts` | Persistencia WHOIS con SHA-256 dedup + diff automático (`diffSummary`) |
| `src/server/intelligence/history/orchestrator.ts` | `processDnsResults()` y `processWhoisResults()`: coordinan persist + change detection |
| `src/shared/db/schemas/history.ts` | Esquemas Drizzle: `dnsHistory`, `whoisHistory` |
| `drizzle/0010_dns_whois_history.sql` | Migración SQL con índices y FK a projects |

**Endpoints:**

| Endpoint | Descripción |
|----------|-------------|
| `GET /api/intelligence/history` | Query historial con filtros por tipo (dns/whois), dominio, fechas |

**UI:** HistoryPanel en IntelligenceTab con 3 tabs:
- 📡 DNS — registros A/AAAA/MX/NS/TXT con badges color-coded
- 📖 WHOIS — snapshots con badges de expiración y diff
- 📊 Timeline — cambios detectados entre snapshots consecutivos

### 🔐 API Pública REST

**Nuevo módulo:** `src/server/api/public-router.ts`

| Endpoint | Método | Auth | Propósito |
|----------|--------|------|-----------|
| `GET /api/public/v1/health` | GET | ❌ (público) | Health check del sistema |
| `GET /api/public/v1/intelligence` | GET | API Key | Listar investigaciones |
| `POST /api/public/v1/intelligence` | POST | API Key | Crear investigación |

**Middleware:** `withPublicApi()` — valida API Key + rate limit por key + audit log.

### 🔑 API Keys Dashboard

| Componente | Ruta |
|------------|------|
| Dashboard visual | `/settings/api-keys` |
| Stat cards | Active Keys, Used This Week, Total Requests, Expiring Soon |
| Create form | Expiración seleccionable (30/90/365d/Never) |
| Tabla | Búsqueda, filtros, sort, mini-bars de uso |
| Reveal modal | Raw key (una sola vez) + copiar |
| Revoke | Confirm dialog |
| Endpoint uso | `GET /api/api-keys/:id/usage` (consulta security_audit_logs) |

### 📄 Reportes PDF White-Label

| Archivo | Propósito |
|---------|-----------|
| `src/app/api/reports/pdf/route.ts` | Endpoint de generación POST |
| `src/app/api/reports/pdf/progress/route.ts` | Progress SSE para el botón |
| `src/server/reports/pdf-template.tsx` | Template @react-pdf con SVG charts |
| `src/app/components/DownloadPdfButton.tsx` | Botón con progress bar + toast |
| `src/app/components/PdfProgressBar.tsx` | Barra de progreso animada |

**Features:**
- Donut chart de severidad de findings (SVG)
- Bar chart de scores por investigación (SVG)
- Assets descubiertos (subdominios, IPs, certificados)
- Branding guardado en localStorage

### 📖 Swagger UI + API Documentation

| Ruta | Propósito |
|------|-----------|
| `/swagger` | Swagger UI interactiva (lazy-loaded con next/dynamic) |
| `/docs/api` | Documentación completa con ejemplos curl |
| `/docs/api/playground` | Try-it-yourself interactivo |
| `/openapi.json` | Especificación OpenAPI 3.0 |

### 🛡️ Security Audit Dashboard

**Ruta:** `/security/audit`

| Pestaña | Fuente | Propósito |
|---------|--------|-----------|
| 🛡️ Security Events | `security_audit_logs` | Todos los eventos de seguridad |
| 📡 SIEM Alerts | `siem_alert_logs` | Alertas enviadas por el SIEM exporter |
| 🔍 WHOIS Alerts | `siem_alert_logs` WHERE `whois_change_detected` | Cambios WHOIS con diff visual |
| 🌐 DNS Alerts | `siem_alert_logs` WHERE `dns_change_detected` | Cambios DNS con badges de record type |

### 🔐 API Key Expiry Alerts

| Archivo | Propósito |
|---------|-----------|
| `src/server/security/api-key-expiry-alert.ts` | Detecta keys próximas a expirar y alerta |
| `src/trigger/api-key-expiry.trigger.ts` | Cron diario 09:00 UTC via Trigger.dev |

### 📱 Push Notifications

| Archivo | Propósito |
|---------|-----------|
| `src/app/api/notifications/push-subscribe/route.ts` | Suscripción push |
| `src/shared/db/schemas/push-subscriptions.ts` | Tabla de suscripciones |
| `src/server/notifications/push.ts` | Servicio de envío push |

---

## Julio 2026 — Sprint 2: DNS/WHOIS Alerts + Security Dashboard

### 🌐 DNS Change Alerts (SIEM)

**Nuevo:** `src/server/security/dns-change-alert.ts`

`sendDnsChangeAlerts(domain, changes)` — envía alertas cuando `detectDnsChanges()` encuentra modificaciones en registros DNS.

| Cambio | Severidad | Ejemplo |
|--------|-----------|---------|
| MX/NS eliminado | 🔴 critical | `"10 mail.com" → null` |
| Cualquier registro modificado | 🟡 warning | `"1.2.3.4" → "5.6.7.8"` |
| Registro añadido | 🔵 info | `null → "ns3.backup.com"` |

### 🔍 WHOIS Change Alerts (SIEM)

**Nuevo:** `src/server/security/whois-change-alert.ts`

`sendWhoisChangeAlerts(domain, changes)` — envía alertas cuando `persistWhoisSnapshot()` detecta cambios.

| Cambio | Severidad | Ejemplo |
|--------|-----------|---------|
| 🏢 Registrador cambió | 🟡 warning | `"GoDaddy" → "Namecheap"` |
| 📅 Expiración cambió | 🔴 critical | `"2026-07-31" → "2026-09-15"` |
| 🌐 Nameservers cambiaron | 🟡 warning | `"ns1.old.com" → "ns1.new.com"` |

### ⚡ DNS Executors refactorizados

`dns-executors.ts`: 4 executors (lookup, mx, txt, ns) reemplazaron llamadas raw a `persistDnsSnapshot()` por `processDnsResults()` del orchestrator, que ejecuta batch persist + change detection automático.

### 🗺️ Mapa Geo Interactivo

**Nuevo:** `src/app/components/GeoMap.tsx`

- Leaflet.js con markers de activos GeoIP
- Clusters para múltiples IPs en misma región
- Tooltips con severidad y tipo de activo
- Integración en IntelligenceTab

---

## Julio 2026 — Sprint 1: Continuous Discovery + MITRE + Alertas

### P0.1 ✅ Descubrimiento Continuo de Activos

**Nuevo módulo:** `src/server/intelligence/discovery/`

| Archivo | Propósito |
|---------|-----------|
| `types.ts` | Tipos: `DiscoveryOptions`, `DiscoveryResult`, `DiscoveryAsset` |
| `dns-brute.ts` | DNS brute force con 50+ subdominios comunes |
| `ct-monitor.ts` | Certificate Transparency log monitoring |
| `shadow-detector.ts` | Shadow asset detection por similitud |
| `orchestrator.ts` | Orquestador que ejecuta los 3 módulos en paralelo |

**Trigger:** `src/trigger/discovery.trigger.ts` — Cron cada 6h via Trigger.dev

**API:** `GET /api/intelligence/discovery` — Ejecuta descubrimiento bajo demanda

### P1.6 ✅ MITRE ATT&CK Mapping

**Nuevos archivos:**

| Archivo | Propósito |
|---------|-----------|
| `src/shared/data/mitre-mapping.ts` | 25+ técnicas MITRE mapeadas por toolId |
| `src/server/intelligence/mitre/mapping.ts` | Mapping server-side + coverage stats |
| `src/app/components/MitreBadge.tsx` | Badge UI con tooltip de técnica |
| `src/app/mitre-coverage/page.tsx` | Dashboard de cobertura con gráficos |

**Cobertura:** Reconnaissance (TA0043), Resource Development (TA0042), Initial Access (TA0001), Discovery (TA0007), Command & Control (TA0011), Defense Evasion (TA0005)

### P0.3 ✅ Alertas Multi-Canal en Tiempo Real

**Canales:**

1. ✅ **Slack** — vía webhook con formato rico (mrkdwn + blocks)
2. ✅ **Email** — Resend con template HTML corporativo oscuro
3. ✅ **PagerDuty** — Events API v2 con dedup key
4. ✅ **Splunk** — HEC HTTP Event Collector
5. ✅ **Push notifications** — Web Push API con VAPID

### P1.1 ✅ API Pública REST (inicial)

- `src/server/api/public-router.ts` — withPublicApi middleware
- Endpoints: health, intelligence list, intelligence create

### 🧪 Tests de Integración

| Archivo | Propósito |
|---------|-----------|
| `src/server/intelligence/history/pipeline-test.ts` | Test end-to-end del pipeline P0.2 contra Supabase real |

---

## Junio 2026 — Sprint 0: Fundación

### Features base

- Magic Link Auth + email validation (400+ dominios bloqueados)
- Security headers: CSP, HSTS, X-Frame-Options, X-Content-Type-Options
- Rate limiting con Upstash Redis (decorator genérico `withRateLimit`)
- AI Router con fallback multi-modelo (OpenRouter free pool)
- Intelligence scanning (21 herramientas: DNS, WHOIS, GeoIP, SSL/TLS, OSINT)
- Attack Surface Graph con React Flow
- Score Gauge + Drift Detection
- Incident Brief con IA (C-suite reporting)
- AI Copilot Remediation (planes técnicos paso a paso)
- SEO auditing (GSC/GA4 integration)
- Security Audit Logs + SIEM exporter
- AI Health Dashboard
- Design System (índigo + chartreuse, OKLCH tokens)
- RUM (Real User Monitoring) con Web Vitals
- Uptime monitoring
- Integración con Trigger.dev (background jobs)
- Documentación GitHub Pages

---

## Métricas de progreso

| Fase | Items | Completado | % |
|------|-------|------------|---|
| Fase 0 — Cimientos | 15 | 15 | ✅ 100% |
| Fase 1 — P0 Fundación | 3 | 3 | ✅ **100%** |
| Fase 2 — P1 Core Features | 6 | 3 | 🟡 50% |
| Fase 3 — P2 UX/Dashboard | 6 | 1 | 🟢 17% |
| **Total** | **30** | **22** | **73%** |

---

## Alcance y objetivos

Este changelog registra la evolución de SCAUDIT Pro por sprints (Sprint 0 → Sprint 3), las features entregadas por fase y las métricas de progreso del roadmap. Alcance: cambios de producto, módulos, migraciones y mejoras de infraestructura verificables en el repositorio.

---

## Modelo de datos de las releases

| Entidad | Tabla/Origen | Propósito | Fuente |
|---------|-------------|-----------|--------|
| History DNS | `dns_history` | Snapshots de registros DNS | [VERIFIED] `src/shared/db/schemas/history.ts` |
| History WHOIS | `whois_history` | Snapshots de WHOIS | [VERIFIED] `src/shared/db/schemas/history.ts` |
| Anomalías | `anomaly_detections` | Detección de anomalías | [VERIFIED] `drizzle/0011` |
| Escenarios PTT | `adversary_scenarios` | Catálogo de escenarios | [VERIFIED] `drizzle/0017` |
| Engagements PTT | `adversary_engagements` | Ejecuciones de PTT | [VERIFIED] `drizzle/0017` |

---

## Requisitos del changelog

| REQ | Requisito | Estado |
|-----|-----------|--------|
| REQ-001 | Entrada por sprint con fecha | ✅ Julio 2026 (4 sprints) |
| REQ-002 | Features mapeadas a fases del roadmap | ✅ Fase 0-3 |
| REQ-003 | Métricas de progreso actualizadas | ✅ 73% total |
| REQ-004 | Referencias a módulos verificables | ✅ `src/server/...` |

---

## Arquitectura de evolución

### FIG-001 — Línea de tiempo de sprints

```mermaid
timeline
  title Evolución de SCAUDIT (Jun-Jul 2026)
  Sprint 0 (Jun) : Fundación : Auth, SIEM, AI Router
  Sprint 1 (Jul) : Continuous Discovery : MITRE : Alertas
  Sprint 2 (Jul) : DNS/WHOIS Alerts : Security Dashboard
  Sprint 3 (Jul) : History : Alerting multicanal : API pública
```

---

## Flujos

### FLOW-001 — De release a changelog

```mermaid
flowchart LR
  A[Merge a main] --> B[Deploy Vercel]
  B --> C[Verificar en producción]
  C --> D[Actualizar CHANGELOG]
  D --> E[Actualizar ROADMAP + QUALITY_GATE_REPORT]
```

---

## Deployment de releases

| Release | Deploy | Verificación |
|---------|--------|-------------|
| Cada push a `main` | Vercel automático | Health endpoint + checklist §10 |
| Migraciones nuevas | `drizzle-kit push` | `test-db` |
| CI | GitHub Actions (4 jobs) | Gates verdes |

---

## Operaciones y monitoreo

**Monitoreo:** cada release se verifica con el health endpoint (`/api/public/v1/health`), el dashboard de seguridad (`/security/audit`) y Vercel Analytics. **Runbook:** si un release falla, hacer rollback (deployment.md §11) y documentar el incidente en el changelog.

---

## Inventario visual

| ID | Tipo | Descripción | Audiencia | Nivel |
|----|------|-------------|-----------|-------|
| FIG-001 | Timeline | Evolución por sprints | Todos | L1 |
| FLOW-001 | Flowchart | Ciclo release→changelog | Dev/DevOps | L2 |

---

## Trazabilidad

| REQ | Componente | Test | Deploy |
|-----|-----------|------|--------|
| REQ-001 | `docs/CHANGELOG.md` | Quality gate | Docs CI |
| REQ-002 | `docs/improvements/ROADMAP.md` | — | Docs |
| REQ-003 | Tabla de métricas | Verificación manual | Docs |

---

## Validación cruzada (inconsistencias resueltas)

- **Conteos de progreso**: la tabla de métricas (22/30 = 73%) es consistente con los items listados por fase en el documento [VERIFIED].
- **Sprints**: los 4 sprints documentados (Sprint 0-3) coinciden con los módulos reales citados en cada sección [VERIFIED].

---

## Unknowns y supuestos

- [VERIFIED] Las features marcadas como entregadas fueron verificadas contra el código (`src/server/`, `src/app/`).
- [ASSUMPTION] Los porcentajes de fases P2/P3 pueden variar con futuros sprints.
- [UNKNOWN] Fechas exactas de cada feature individual dentro del sprint.

---

## Glosario

| Término | Definición |
|---------|-----------|
| Sprint | Iteración de desarrollo con entregables |
| Cimientos | Fase 0: base de producto |
| EASM | External Attack Surface Management |
| RLS | Row Level Security |

---

## Versionado

| Campo | Valor |
|-------|-------|
| Versión | 1.1 |
| Fecha | 2026-08-01 |
| Autor | Equipo SCAUDIT |
| Estado | Aprobado |
