<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/StrategicConnex/StrategicConnexAudit/main/public/logo-dark.svg">
    <img alt="SCAUDIT Pro" src="https://raw.githubusercontent.com/StrategicConnex/StrategicConnexAudit/main/public/logo.svg" width="180" height="auto">
  </picture>
</p>

<h1 align="center">StrategicAudit Pro (SCAUDIT)</h1>

<p align="center">
  <strong>Enterprise Cyber Intelligence & Technical Auditing Platform</strong>
</p>

<p align="center">
  <a href="https://scaudit.vercel.app"><img src="https://img.shields.io/badge/scaudit.vercel.app-Live-6366f1?style=flat-square&logo=vercel" alt="Live"></a>
  <a href="https://github.com/StrategicConnex/StrategicConnexAudit/actions"><img src="https://github.com/StrategicConnex/StrategicConnexAudit/actions/workflows/ci.yml/badge.svg?style=flat-square" alt="CI"></a>
  <a href="https://codecov.io/gh/StrategicConnex/StrategicConnexAudit"><img src="https://codecov.io/gh/StrategicConnex/StrategicConnexAudit/branch/main/graph/badge.svg?style=flat-square" alt="Coverage"></a>
  <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License">
</p>

> **Sitio en vivo:** [scaudit.vercel.app](https://scaudit.vercel.app) · **Swagger UI:** [/swagger](https://scaudit.vercel.app/swagger) · **API Docs:** [/docs/api](https://scaudit.vercel.app/docs/api) · **MITRE Coverage:** [/mitre-coverage](https://scaudit.vercel.app/mitre-coverage)

---

StrategicAudit Pro (SCAUDIT) es una plataforma **enterprise-grade** de inteligencia de red, monitoreo de superficie de ataque, auditoría técnica SEO y ciberseguridad continua. Diseñada para equipos de seguridad, analistas de threat intelligence y consultores técnicos que necesitan visibilidad profunda de su infraestructura digital.

---

## Tabla de contenidos

- [Capacidades clave](#-capacidades-clave)
- [Roadmap de mejoras](#-roadmap-de-mejoras)
- [Arquitectura](#%EF%B8%8F-arquitectura)
- [Stack tecnológico](#-stack-tecnológico)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Módulos destacados](#-módulos-destacados)
  - [Descubrimiento Continuo de Activos](#-descubrimiento-continuo-de-activos-p01)
  - [MITRE ATT&CK Mapping](#-mitre-attck-mapping-p16)
  - [API Pública REST](#-api-pública-rest-p11)
  - [Reportes PDF White-Label](#-reportes-pdf-white-label-p12)
  - [Mapa Geo Interactivo](#-mapa-geo-interactivo-p21)
  - [Alertas Multi-Canal + SIEM](#-alertas-multi-canal--siem-p03)
  - [API Keys Dashboard](#-api-keys-dashboard)
  - [Swagger UI + Documentación API](#-swagger-ui--documentación-api)
  - [Security Audit Dashboard](#-security-audit-dashboard)
  - [AI Health Dashboard](#-ai-health-dashboard)
  - [Push Notifications](#-push-notifications)
  - [PWA Instalable (P3.1)](#-pwa-instalable-p31)
  - [Anomaly Detection (P3.2)](#-anomaly-detection-p32)
  - [Adversary Simulation (P3.3)](#-adversary-simulation-p33)
  - [Plugin Marketplace (P3.4)](#-plugin-marketplace-p34)
  - [Multi-language (P3.5)](#-multi-language-p35)
  - [Benchmarking (P3.6)](#-benchmarking-p36)
  - [Calidad & Arquitectura](#-calidad--arquitectura)
- [Documentación HTML](#-documentación-html)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Scripts](#-scripts)
- [Design System](#-design-system)
- [Seguridad](#-seguridad)
- [Pruebas](#-pruebas)
- [API & Endpoints](#-api--endpoints)
- [Deploy](#-deploy)
- [Contribuir](#-contribuir)
- [Licencia](#-licencia)

---

## 🚀 Capacidades clave

### 🖥️ Dashboard de Proyectos
- **Gestión multi-proyecto** con cards de estado visuales (health score, última auditoría, integraciones)
- **Monitoreo en vivo** con heartbeat pulse, latencia y uptime de cada proyecto
- **Auditorías técnicas** con crawler SEO profundo (títulos, metadatos, H1/H2, estructura de contenido)
- **Integraciones**: Google Search Console (GSC), Google Analytics 4 (GA4), Bing Webmaster Tools
- **Métricas de rendimiento**: Core Web Vitals (LCP, INP, CLS, TTFB, FCP), Lighthouse scores
- **Keywords**: seguimiento de posiciones, volumen de búsqueda, CPC, competencia
- **Exportación**: Reportes PDF white-label y CSV

### 🔍 Inteligencia Cibernética
- **Escaneo de infraestructura**: DNS (lookup, MX, TXT, NS, SOA, CNAME, DMARC, SPF), WHOIS, GeoIP
- **Monitoreo de superficie de ataque**: descubrimiento de subdominios, IPs, puertos abiertos
- **Ejecutores de red**: ping, traceroute, HTTP headers, SSL/TLS certificate inspection
- **OSINT**: shodan queries, email breach detection, reverse DNS
- **Análisis de drift**: detección de cambios en la postura de seguridad a lo largo del tiempo
- **Risk Engine**: scoring de vulnerabilidades con severidad y confianza
- **Tool Registry**: 42 herramientas de inteligencia disponibles con rate limiting y caching
- **Protección SSRF**: `egress-guard` con validación CIDR matemática IPv4/IPv6
- **Mapa Geo interactivo**: visualización GeoIP de activos con Leaflet.js

### 🌐 Descubrimiento Continuo de Activos (NUEVO)
- **DNS Brute Force**: descubrimiento de subdominios por diccionario
- **Certificate Transparency Logs**: monitoreo de logs CT para nuevos certificados
- **Shadow Asset Detection**: detección de activos olvidados o no autorizados
- **Orquestador automatizado**: ejecución cada 6h via Trigger.dev
- **Persistencia**: assets en `intelligence_assets`, cambios en `asset_changes`, hallazgos de seguridad

### 🎯 MITRE ATT&CK Mapping (NUEVO)
- **16 técnicas** MITRE mapeadas por toolId exacto (computado en vivo) sobre 39 tools
- **Badges visuales** en cada hallazgo con tooltip de técnica
- **Dashboard de cobertura** en `/mitre-coverage` con gráficos
- **Cobertura**: Reconnaissance, Resource Development, Discovery, Collection, Command and Control

### 🤖 AI Copilot & Reportes
- **Copilot de Infraestructura**: asistente IA para planes de remediación técnica
- **Incident Brief**: generación automática de resúmenes ejecutivos de seguridad
- **Reportes SEO**: análisis generativo con datos de GSC/GA4
- **Pool IA multi-proveedor** (anti-monodependencia, enmienda 2026-10-19): OpenRouter primario (meta-modelo `openrouter/free` + cadena de modelos `:free` por tarea, `MODEL_CAPABILITIES` + `TASK_ROUTING`) + **failover Groq → Gemini** si la cadena OpenRouter se agota, ambos con endpoints OpenAI-compatibles y verificados en vivo
- **Failover interno**: cadenas por tipo de tarea — chat general arranca con el meta-modelo; tareas JSON-críticas (triage, SEO report, adversary) solo usan modelos con `json_schema`/tools **verificados en vivo**; el failover respeta el mismo contrato (tools + `json_object` + self-heal de JSON)
- **Modelos failover** (verificados EN VIVO el 2026-10-19): Groq `openai/gpt-oss-120b` (0.65-1.1s, `reasoning_effort: low`) y Gemini `gemini-3.8-flash` vía `/v1beta/openai` (~2.9-4s) — sus `modelUsed` viajan con prefijo (`groq:…`, `gemini:…`) en `ai_usage`
- **Resiliencia total del pool**: sin clave de OpenRouter la cadena primaria se omite y la llamada va directo al failover; el mensaje de onboarding solo aparece si NO hay ninguna clave de IA; fallos transitorios del pool ya no se disfrazan de "configura tu API key" en el chat
- **Evidencia en vivo (2026-10-19)**: con el límite diario `free-models-per-day` de OpenRouter agotado (429 en toda la cadena), el chat corrigió su respuesta vía Groq en 1.3-1.8s (`groq:openai/gpt-oss-120b`); el e2e del pool (`src/scripts/e2e-ai-router.ts`) pasa 6/6 en ese escenario. El failover aplica un **piso de 512 `max_tokens`** (los modelos de reasoning consumen del mismo budget y un cap corto producía "respuesta vacía" falsa)
- **Presupuesto Vercel protegido**: el failover solo consume el restante de `maxDuration=120s` en las tasks que corren en routes (se omite si quedan <8s); las tasks de Trigger.dev no tienen cap
- **Health Check**: cron diario 04:00 (`vercel.json`) con guard de env-parity + probes del failover; dashboard
- **Trade-off conocido**: el free tier de Gemini usa el contenido para mejorar productos de Google (política de datos) — tenlo en cuenta para datos de tenants sensibles

### 🛡️ Seguridad & SIEM
- **CSP dinámico**: Content-Security-Policy con nonce por request (Next.js 16 proxy)
- **Rate limiting**: `withRateLimit` decorator genérico con contador en Postgres (producción) o memoria (dev/test), por IP o user. **Fail-closed con fallback acotado**: si el store cae, sigue limitando con la ventana en memoria del proceso + techo global por instancia (ADR-002 §16)
- **Headers estándar**: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` en todas las respuestas
- **Audit logging**: eventos estructurados en `security_audit_logs` con persistencia en Supabase
- **SIEM Exporter**: detección de patrones sospechosos (open redirect attacks, rate limit bypass, CSP spikes)
  - Alertas a **Slack**, **PagerDuty**, **Splunk** y **Email** (Resend)
  - Heartbeat cada 30 min para verificar pipeline
  - Push notifications al navegador
- **Egress Guard**: protección SSRF con validación CIDR matemática
- **Validación de email**: anti-spam, anti-desechables, anti-typosquatting (400+ dominios bloqueados)
- **Middleware de seguridad**: HSTS, X-Frame-Options, X-Content-Type-Options, Permissions-Policy
- **Security Audit Dashboard** en `/security/audit` con filtros por tipo, IP y fecha

### 🔐 API Pública REST (NUEVO)
- **Endpoints públicos** con autenticación via API Key
- **Rate limiting dedicado** por key
- **Documentación OpenAPI 3.0** en `/openapi.json`
- **Swagger UI interactiva** en `/swagger` (lazy-loaded)
- **API Playground** en `/docs/api/playground`
- **Health check público** en `GET /api/public/v1/health`
- **Documentación completa** en `/docs/api` con ejemplos curl

### 📊 Monitoreo & Telemetría
- **Real User Monitoring (RUM)**: Web Vitals desde el navegador del usuario
- **Self-RUM activo** 🆕: el propio `scaudit.vercel.app` reporta sus CWV a su
  proyecto dedicado (`NEXT_PUBLIC_RUM_PROJECT_ID` + token P0-3) — los datos de
  campo (p75 LCP/TBT) alimentan los gates del roadmap de performance
- **Uptime monitoring**: checks periódicos con Vercel Cron + Trigger.dev
- **Alertas de drift**: detección de cambios en infraestructura
- **AI Health Dashboard**: gráficos de salud por modelo, latencia promedio diaria, eventos de fallo
- **Live Streaming Metrics** 🆕: barra flotante con uptime %, latencia y findings en vivo (polling 15s)
- **Benchmarking** 🆕: percentiles P25/P75/P95 vs industria con radar chart recharts
- **Anomaly Detection** 🆕: moving Z-score sobre latencia y error rate (|Z|>2/3/5), cron cada 15 min

### 📱 PWA & Multi-language (NUEVO)
- **PWA instalable**: manifest.json, service worker con estrategias de caché, offline page, push notifications
- **Botón de instalación nativa**: `beforeinstallprompt` + `appinstalled` en el dashboard header
- **i18n completo**: `next-intl` con `es`/`en`, 518 keys, 11/11 tabs migrados + prompts de IA bilingües
- **LanguageSwitcher**: toggle es/en con detección por cookie → Accept-Language → default `es`

### 🛡️ Adversary Simulation (NUEVO)
- **12 escenarios MITRE ATT&CK** (Atomic Red Team style): Default Credentials, SQLi/WAF Probe, PowerShell Bypass, Web Shell, Password Spray, LSASS Dump, LLMNR Poison, Port Scan, RDP Brute Force, Cloud Exfiltration, Backup Deletion
- **Engine**: `scenario-runner.ts` con `runScenario()` + `reportScenarioResult()`
- **AdversaryTab**: dashboard con filtros, cards de escenarios y ejecución
- **Cron automático**: ejecución cada 6h via Trigger.dev

### 🔌 Plugin Marketplace (NUEVO)
- **8 plugins oficiales**: subdomain-enumerator, port-scanner, tech-stack-detector, threat-intel-feed, email-reputation, compliance-scanner, whois-enricher, certificate-monitor
- **ToolExecutor adapter**: los plugins se ejecutan como herramientas nativas desde IntelligenceTab
- **3 niveles de fallback**: executor nativo → built-in runner → mensaje informativo
- **Lazy init**: `dispatcher.executeTool()` inicializa plugins bajo demanda, 0 overhead para tools nativas

### 🔐 Autenticación
- **Magic Link**: login sin contraseña via Supabase Auth
- **Validación de email en tiempo real**: detecta correos desechables, temporales, typosquatting
- **Rate limiting por IP**: 40 intentos/min en validate-email, 10 intentos/min en callback
- **Email allowlist**: cuentas en `AUTH_EMAIL_ALLOWLIST` saltean el rate limit del login (el email del owner ya está incluido por defecto)
- **Protección anti-open-redirect**: validación estricta del parámetro `next`

---

## 🗺️ Roadmap de mejoras

Basado en análisis competitivo de 10 herramientas (Shodan, Censys, SecurityTrails, GreyNoise, AttackIQ, Detectify, Moz Pro, SEMrush, Datadog, Grafana).

| Fase | Items | Completado | % |
|------|-------|------------|---|
| Fase 0 — Cimientos | 15 | 15 | ✅ 100% |
| Fase 1 — P0 Fundación | 3 | 3 | ✅ **100%** |
| Fase 2 — P1 Core Features | 6 | 6 | ✅ **100%** |
| Fase 3 — P2 UX/Dashboard | 6 | 6 | ✅ **100%** |
| Fase 4 — P3 Deseable | 6 | 6 | 🟢 **100%** |
| **Total** | **36** | **36** | **✅ 100%** |

> 🎉 **Todas las fases del roadmap están completadas (36/36 items).** SCAUDIT Pro es **open source y no se monetizará** — los planes free/pro/business/enterprise son exclusivamente para rate limiting interno, sin Stripe ni facturación.

> 📖 Ver plan completo: [`docs/improvements/ROADMAP.md`](./docs/improvements/ROADMAP.md) · Análisis competitivo: [`docs/improvements/COMPETITIVE-ANALYSIS.md`](./docs/improvements/COMPETITIVE-ANALYSIS.md) · Changelog: [`docs/CHANGELOG.md`](./docs/CHANGELOG.md)

---

## 📚 Documentación HTML

Documentación completa en formato **HTML** con diagramas Mermaid, skeletons de código y gráficos (abre cada archivo en cualquier navegador):

| Documento | Descripción |
|-----------|-------------|
| [Centro de Documentación](docs/html/index.html) | Hub con navegación y diagrama de arquitectura de alto nivel |
| [Manual de Instalación](docs/html/manual-instalacion.html) | De cero a servidor corriendo: Supabase, OpenRouter, Trigger.dev, VAPID, SIEM |
| [Manual de Usuario Final](docs/html/manual-usuario.html) | Guía de uso completa: dashboard, inteligencia, reportes IA, adversary, plugins, PWA |
| [Manual de Funcionamiento Técnico](docs/html/manual-funcionamiento.html) | Arquitectura, pipeline de escaneo, executors tipados, history DNS/WHOIS, SIEM |

> ℹ️ **Nota:** estos archivos se abren localmente desde el repositorio. El sitio `scaudit.vercel.app/docs` renderiza los Markdown de `docs/` (instalación, API, seguridad, roadmap).

> 🤖 **AI Copilot:** la doctrina de ingeniería del Copilot (arquitectura, contratos, seguridad, UX, roadmap) vive en [`docs/CORE_SYSTEM.md`](docs/CORE_SYSTEM.md), con agentes especializados en [`agents/`](agents/README.md).

---

## 🏗️ Arquitectura

Diagrama C4 de containers (nivel L2) del estado actual — verificado contra el código (oct-2026):

```mermaid
flowchart TB
    subgraph PERSONAS["Usuarios"]
        P1["👤 Analista / CISO"]
        P2["🔌 Consumidores API v1"]
        P3["🤖 CI/CD (webhooks)"]
    end

    subgraph SCAUDIT["SCAUDIT Pro (Vercel)"]
        EDGE["🛡️ Edge Proxy<br/>proxy.ts · CSP nonce + HSTS<br/>updateSession (auth guard)"]

        subgraph WEB["Web App (Next.js 16 App Router)"]
            UI["🧩 Componentes<br/>DashboardContainer · IntelligenceShell<br/>features/intelligence"]
            ACT["⚡ Server Actions<br/>audits.ts · projects.ts · reports.ts"]
        end

        subgraph API["API Route Handlers (75)"]
            API_IT["intelligence/* · ai/* · benchmarking<br/>monitoring · plugins · reports/pdf"]
            API_PUB["public/v1/* (Bearer API key)"]
            API_WEB["webhooks/* · cicd (HMAC)"]
            API_CRON["cron/siem · cron/uptime<br/>(CRON_SECRET)"]
        end

        subgraph DOMAIN["Domain Engine (server-only)"]
            CORE["dispatcher · rate-limiter<br/>(fail-closed acotado)<br/>circuit-breaker (fail-open)"]
            EXEC["13 ejecutores registrados<br/>DNS · OSINT · CVE · TLS · email<br/>tech-profiler · takeover"]
            EG["🔒 egress-guard.ts (SSRF)<br/>16 CIDRs v4 + 7 v6 + ::ffff:"]
            SEC["security/ · siem-exporter<br/>cicd-helper (HMAC) · api-auth"]
        end

        subgraph JOBS["Background Jobs"]
            VC["☑️ Vercel Cron (garantizado)<br/>3 crons diarios (siem, uptime, ai-healthcheck)"]
            TD["Trigger.dev (activo)<br/>34 tasks · 27 archivos .trigger.ts · 10 schedules<br/>✅ 2026-10-18: fix TLS+credenciales en workers (v20261018.1)"]
        end

        subgraph DATA["Data"]
            DB["🗃️ Supabase Postgres<br/>105 tablas · 70 migraciones SQL · RLS"]
        end
    end

    subgraph EXT["Servicios externos"]
        AI["🤖 Pool IA multi-proveedor<br/>OpenRouter primario (free pool)<br/>+ failover Groq → Gemini<br/>(OpenAI-compatibles, 2026-10-19)"]
        SIEM["📡 SIEM<br/>Slack · PagerDuty · Splunk · Email"]
        OSINT["🌐 APIs OSINT / DNS / CVE"]
    end

    P1 --> EDGE
    P2 --> API_PUB
    P3 --> API_WEB
    EDGE --> UI
    EDGE --> API
    UI --> ACT
    ACT --> API
    API --> CORE
    CORE --> EXEC
    EXEC --> EG
    EG --> OSINT
    CORE --> SEC
    SEC --> SIEM
    VC --> API_CRON
    API_CRON --> CORE
    TD --> CORE
    CORE --> DB
    DB --> AI
    SEC --> DB
```

### Módulos server

```
src/server/
├── ai/                           # AI Router (model pool + fallback)
│   └── ai-router.ts              #   callAIWithFallback: OpenRouter (primario)
│                                 #   + failover inter-proveedor Groq → Gemini
├── api/
│   └── public-router.ts          #   withPublicApi middleware (API Key auth)
├── intelligence/
│   ├── core/                     #   Dispatcher, cache, circuit-breaker, rate-limiter
│   ├── discovery/                #   🆕 DNS brute force, CT monitor, shadow detection│   ├── executors/                 #   DNS, network, email, OSINT, website (42 tools)
│   ├── mitre/                    #   🆕 MITRE ATT&CK mapping + coverage
│   ├── registry/                 #   Tool registry + policies
│   └── security/                 #   Egress guard (SSRF protection)
├── notifications/                #   Push notification service (VAPID)
└── security/                     #   SIEM exporter, audit, API key expiry alerts
```

### Background jobs

**Mecanismo garantizado: Vercel Cron** (`vercel.json`, protegido con `CRON_SECRET`, 3 crons diarios: SIEM, uptime y healthcheck IA). **Alta frecuencia vía Trigger.dev** — **34 task ids en 27 archivos `.trigger.ts` · 10 schedules · deploy de producción verificado 2026-10-18 (`20261018.1`)**; detalles en `docs/improvements/ROADMAP.md` y `EXECUTIVO_TRIGGER_GAPS.md`.

| Fuente | Schedule | Descripción |
|--------|----------|-------------|
| Vercel Cron `/api/cron/siem` | Diario `0 3 * * *` | SIEM exporter + heartbeat |
| Vercel Cron `/api/cron/uptime` | Diario `30 3 * * *` | Verificación de uptime |
| Trigger.dev `siem.trigger.ts` | Cada 5 min | SIEM exporter + heartbeat |
| Trigger.dev `uptime.trigger.ts` | Cada 15 min | Verificación de uptime |
| Trigger.dev `anomaly.trigger.ts` | Cada 15 min | Detección de anomalías (Z-score) |
| Trigger.dev `scheduled-scan.trigger.ts` | Cada hora | Escaneo agendado (`monitoring_schedules` → auditoría) |
| Trigger.dev `discovery.trigger.ts` | 🆕 Cada 6h | Descubrimiento continuo de activos |
| Trigger.dev `adversary.trigger.ts` | Cada 6h | Simulación de adversarios |
| Trigger.dev `api-key-expiry.trigger.ts` | 🆕 Diario 09:00 UTC | Alertas de expiración de API Keys |
| Trigger.dev `cleanup.trigger.ts` | Diario 00:00 UTC | Limpieza de logs antiguos |
| Trigger.dev `audit.trigger.ts` | Bajo demanda | Auditorías programadas |
| Trigger.dev `monitoring.trigger.ts` | Bajo demanda + diario | Monitoreo de infraestructura |
| Trigger.dev `mitre/adversary-assessment/webhook` | Bajo demanda / asíncrono | Evaluaciones MITRE/adversario y dispatch de webhooks |
| `/api/ai/healthcheck` | Diario `0 4 * * *` (Vercel Cron) | Health check de modelos AI + guard env-parity + probes failover |

---

## 🛠️ Stack tecnológico

### Frontend
- **Framework**: Next.js 16.3.3 (App Router, Turbopack)
- **Lenguaje**: TypeScript 5
- **UI**: Tailwind CSS v4 + OKLCH tokens
- **Fonts**: Space Grotesk (display), Inter (body), JetBrains Mono (code)
- **Gráficos**: Recharts, React Flow, Leaflet.js 🆕
- **PDF**: @react-pdf/renderer 🆕
- **Documentación API**: swagger-ui-react 🆕
- **3D**: Three.js / React Three Fiber
- **Estado**: Zustand, TanStack React Query
- **Iconos**: Lucide React

### Backend & Database
- **ORM**: Drizzle ORM 0.45
- **Database**: PostgreSQL (Supabase)
- **Auth**: Supabase Auth (Magic Link)
- **Background Jobs**: Trigger.dev 4.4
- **AI**: OpenRouter (primario, free models) + Groq/Gemini (failover, enmienda anti-monodependencia 2026-10-19)

### Infraestructura
- **Hosting**: Vercel (builder nativo Next.js)
- **CI/CD**: GitHub Actions + Playwright + Vitest
- **Coverage**: Codecov
- **Push Notifications**: Web Push API (VAPID)

---

## 📁 Estructura del proyecto

```
src/
├── app/                          # Next.js App Router
│   ├── actions/                  # Server Actions (auth'd)
│   │   ├── audits.ts             #   Crear/ejecutar auditorías
│   │   ├── projects.ts           #   CRUD de proyectos
│   │   └── reports.ts            #   Generar reportes
│   ├── ai/                       # AI Health Dashboard 🆕
│   │   └── health/               #   Dashboard de salud de modelos
│   ├── api/                      # API Routes (78 endpoints)
│   │   ├── ai/                   #   Copilot, reportes, healthcheck
│   │   ├── api-keys/             #   🆕 CRUD + usage tracking + expiry
│   │   ├── auth/                 #   Validate email, callback
│   │   ├── cron/                 #   SIEM exporter, uptime
│   │   ├── docs/                 #   🆕 API documentation pages
│   │   ├── intelligence/         #   Investigaciones, tools, health, discovery
│   │   ├── monitoring/           #   Monitoreo y alertas
│   │   ├── notifications/        #   Push subscriptions 🆕
│   │   ├── public/v1/            #   🆕 Public REST API (API Key auth)
│   │   ├── reports/pdf/          #   🆕 PDF generation endpoint
│   │   └── security/             #   Audit logs, SIEM, CSP reports
│   ├── components/               # UI Components (Dashboard)
│   │   ├── tabs/                 #   Overview, Intelligence, Reports, etc.
│   │   ├── DashboardContainer.tsx
│   │   ├── DashboardSidebar.tsx
│   │   ├── ScoreGauge.tsx
│   │   ├── AttackSurfaceGraph.tsx
│   │   ├── MitreBadge.tsx        #   🆕 MITRE technique badge
│   │   └── DownloadPdfButton.tsx #   🆕 PDF download con progress
│   ├── docs/                     # 🆕 Documentation pages
│   │   └── api/                  #   API reference + playground
│   ├── intelligence/             # Intelligence page/layout
│   ├── login/                    # Login con Magic Link
│   ├── mitre-coverage/           # 🆕 MITRE ATT&CK coverage dashboard
│   ├── projects/                 # Project detail + audit pages
│   ├── security/                 # 🆕 Security audit dashboard
│   │   └── audit/                #   Audit logs + SIEM alerts
│   ├── settings/                 # 🆕 Settings pages
│   │   └── api-keys/             #   API Keys dashboard
│   └── swagger/                  # 🆕 Swagger UI (lazy-loaded)
│
├── features/                     # Feature modules
│   └── intelligence/             #   Intelligence Shell, Tool Catalog, Geo Map
│
├── server/                       # Server-only logic
│   ├── ai/                       #   AI Router (model pool, fallback)
│   ├── api/                      #   🆕 Public API middleware (withPublicApi)
│   ├── intelligence/
│   │   ├── core/                 #     Dispatcher, cache, circuit-breaker
│   │   ├── discovery/            #     🆕 DNS brute, CT monitor, shadow detector
│   │   ├── executors/            #     42 intelligence tools
│   │   ├── mitre/                #     🆕 MITRE ATT&CK mapping
│   │   └── security/             #     Egress guard
│   └── security/                 #     SIEM exporter, API key expiry alerts 🆕
│
├── shared/                       # Shared across app
│   ├── config/                   #   Env validation
│   ├── data/                     #   🆕 MITRE mapping data (shared)
│   ├── db/                       #   Drizzle schemas (105 tablas)
│   │   └── schemas/              #     health, intelligence, monitoring,
│   │                             #     security-audit, api-keys, push-subscriptions
│   ├── lib/                      #   Auth, ratelimit, audit-log, withPublicApi
│   └── utils/                    #   Network, PDF export, email validation
│
├── proxy.ts                      # Next.js 16 proxy (CSP, HSTS, security headers)
└── trigger/                      # Trigger.dev background tasks
    ├── siem.trigger.ts           #   SIEM exporter (cada 5 min)
    ├── discovery.trigger.ts      #   🆕 Discovery continuo (cada 6h)
    ├── api-key-expiry.trigger.ts #   🆕 Expiración API Keys (diario)
    ├── audit.trigger.ts          #   Auditorías programadas
    ├── monitoring.trigger.ts     #   Monitoreo de infraestructura
    ├── uptime.trigger.ts         #   Uptime checks
    ├── anomaly.trigger.ts        #   Detección de anomalías (cada 15 min)
    ├── cleanup.trigger.ts        #   Limpieza de logs (diario)
    ├── mitre-evaluation.trigger.ts       #   Evaluaciones MITRE (bajo demanda)
    ├── adversary-assessment.trigger.ts   #   Evaluaciones adversario (bajo demanda)
    └── webhook.trigger.ts        #   Webhook delivery
```

---

## 📦 Módulos destacados

### 🔄 Descubrimiento Continuo de Activos (P0.1)

```mermaid
flowchart LR
    A[Cron Trigger 6h] --> B[DNS Brute Force]
    A --> C[Certificate Transparency]
    A --> D[Shadow Detection]
    B --> E{New vs Known}
    C --> E
    D --> E
    E -->|New Asset| F[Insert intelligence_assets]
    E -->|Known| G[Update lastSeenAt]
    F --> H[Log asset_change]
    F --> I[Generate Finding]
    I --> J[Alert if exposed]
```

Módulo de descubrimiento automático que ejecuta cada 6 horas:
- **DNS Brute Force**: prueba miles de subdominios contra el dominio objetivo
- **CT Log Monitor**: consulta logs de Certificate Transparency para nuevos certificados
- **Shadow Detector**: compara activos descubiertos vs conocidos, detecta shadow IT

**Archivos:** `src/server/intelligence/discovery/` (6 archivos) · `src/trigger/discovery.trigger.ts`

---

### 🎯 MITRE ATT&CK Mapping (P1.6)

```mermaid
flowchart LR
    A[Tool Registry] -->|toolId| B[MITRE_MAPPING]
    B --> C{MitreTechnique}
    C --> D[Reconnaissance TA0043]
    C --> E[Resource Dev TA0042]
    C --> F[Initial Access TA0001]
    C --> G[Discovery TA0007]
    C --> H[C2 TA0011]
    C --> I[Defense Evasion TA0005]
    D --> J[Badge in IntelligenceTab]
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
    J --> K[/mitre-coverage dashboard]
```

Cada hallazgo de inteligencia se mapea automáticamente a técnicas MITRE ATT&CK:
- **16 técnicas** cubriendo 5 tácticas (computado en vivo en `/mitre-coverage`)
- **Badge visual** con tooltip: `T1583.001 · DNS Zone Transfer`
- **Dashboard** en `/mitre-coverage` con gráficos de cobertura por táctica
- **Tooltip expandible** con técnica ID, nombre, táctica, descripción y link a MITRE

**Archivos:** `src/server/intelligence/mitre/mapping.ts` · `src/features/dashboard/MitreBadge.tsx` · `src/app/mitre-coverage/`

---

### 🌐 API Pública REST (P1.1)

```mermaid
flowchart LR
    A[Client] -->|API Key| B[withPublicApi middleware]
    B --> C{Authenticate}
    C -->|Valid| D[Rate Limit Check]
    C -->|Invalid| E[401 Unauthorized]
    D -->|OK| F[Handler]
    D -->|Exceeded| G[429 Rate Limited]
    F --> H[Log usage → security_audit_logs]
    F --> I[Response]
```

Endpoints públicos con autenticación via API Key + rate limiting + audit logging:

| Endpoint | Método | Auth | Descripción |
|----------|--------|------|-------------|
| `GET /api/public/v1/health` | GET | ❌ | Health check público |
| `GET /api/public/v1/intelligence` | GET | ✅ API Key | Listar investigaciones |
| `POST /api/public/v1/intelligence` | POST | ✅ API Key | Crear investigación |
| `GET /api/public/v1/audits` | GET | ✅ API Key | Listar auditorías |
| `GET /api/public/v1/reports` | GET | ✅ API Key | Listar reportes |
| `GET /api/public/v1/uptime` | GET | ✅ API Key | Estado de monitoreo uptime |

**Arquitectura:** `withPublicApi(handler)` middleware reusable en `src/server/api/public-router.ts`

---

### 📄 Reportes PDF White-Label (P1.2)

```mermaid
flowchart LR
    A[Download Button] -->|POST| B[/api/reports/pdf]
    B --> C[Fetch Findings]
    B --> D[Fetch Assets]
    B --> E[Fetch Branding]
    C --> F[Generate PDF]
    D --> F
    E --> F
    F --> G[Buffer → Response]
    G --> H[Browser Download]
```

Reportes PDF profesionales con:
- **Logo y colores** del cliente (branding desde localStorage)
- **Donut chart** de severidad de findings (SVG nativo)
- **Bar chart** de scores por investigación
- **Página de assets** (subdominios, IPs, certificados)
- **Progress bar** durante la generación
- **Notificaciones toast** de éxito/error

**Archivos:** `src/app/api/reports/pdf/route.ts` · `src/features/dashboard/DownloadPdfButton.tsx`

**Export client-side (página de auditoría e inteligencia):** el snapshot del reporte
se captura con `modern-screenshot` (`domToJpeg`, paint nativo del navegador vía
foreignObject) + jsPDF multi-página (`src/shared/utils/pdf-utils.ts`). Migrado desde
html2canvas 1.4.1 el 2026-10-19: su parser de colores en JS lanzaba
`unsupported color function "oklch"` con los tokens de Tailwind v4 (design-system OKLCH)
— error reproducido en vivo y verificado el fix contra los tokens reales.

---

### 🗺️ Mapa Geo Interactivo (P2.1)

Mapa Leaflet.js incrustado en IntelligenceTab que muestra:
- **Markers** de IPs con coordenadas GeoIP
- **Clusters** para múltiples activos en misma región
- **Tooltips** con severidad y tipo de activo
- **Colores**: chartreuse (bajo), amber (medio), destructive (alto)
- **Interactivo**: zoom, pan, click para detalles

---

### 🚨 Alertas Multi-Canal + SIEM (P0.3)

```mermaid
flowchart LR
    A[Security Event] -->|logSecurityEvent| B[security_audit_logs]
    B --> C[SIEM Exporter cada 5min]
    C --> D{Pattern Matched?}
    D -->|Open Redirect Attack| E[WEBHOOK_FORMATTERS]
    D -->|Rate Limit Bypass| E
    D -->|CSP Spike| E
    D -->|AI Model Failure| E
    D -->|API Key Expiry| E
    E --> F[Slack Webhook]
    E --> G[Email via Resend]
    E --> H[PagerDuty Events]
    E --> I[Splunk HEC]
    E --> J[Push Notification]
    F --> K[persistDelivery → siem_alert_logs]
    G --> K
    H --> K
    I --> K
    J --> K
```

**7 reglas de detección:**
| Regla | Patrón | Canales |
|-------|--------|---------|
| Open Redirect Attack | Múltiples open_redirect_attempt desde misma IP | Slack, Email, PagerDuty |
| Rate Limit Bypass | rate_limit_hit desde IPs rotadas | Slack, Email |
| AI Model Failure | ai_model_health con status=down | Slack, Email, PagerDuty |
| CSP Spike | >10 csp_violation en 5 min | Slack, Email |
| Auth Failure Burst | auth_failure en 1 min | Slack, PagerDuty |
| API Key Expiry 🆕 | Keys expirando en 1-7 días | Slack, Email |
| Heartbeat | Ping cada 30 min | Todos los canales |

**Archivos:** `src/server/security/siem-exporter.ts` · `src/server/security/api-key-expiry-alert.ts` 🆕 · `src/trigger/siem.trigger.ts` · `src/trigger/api-key-expiry.trigger.ts` 🆕

---

### 🔑 API Keys Dashboard

Dashboard visual en `/settings/api-keys` para gestionar keys de acceso programático:

```mermaid
flowchart LR
    A[Dashboard /settings/api-keys] --> B[List Keys]
    A --> C[Create Key]
    A --> D[Revoke Key]
    B --> E[GET /api/api-keys]
    B --> F[GET /api/api-keys/:id/usage]
    C --> G[POST /api/api-keys]
    D --> H[DELETE /api/api-keys]
    E --> I[Display Table]
    F --> J[Usage Stats + Mini-bars]
    G --> K[Reveal Modal]
    G --> L[Daily Expiry Cron]
    L --> M[SIEM Alert]
```

| Feature | Descripción |
|---------|-------------|
| **Stat cards** | Active Keys, Used This Week, Total Requests, Expiring Soon |
| **Create form** | Nombre + expiración (30/90/365d o Never) + reveal modal one-time |
| **Key table** | Nombre, prefix, creado, último uso, requests con mini-bars, expiración |
| **Filters** | Búsqueda por nombre, checkbox expiring soon, sort newest/oldest, refresh |
| **Usage tracking** | `GET /api/api-keys/:id/usage` consulta `security_audit_logs` |
| **Expiry alerts** | Cron diario + alerta SIEM multi-canal (Slack/Email/PagerDuty) |

**Archivos:** `src/app/settings/api-keys/` (2 archivos) · `src/server/security/api-key-expiry-alert.ts` · `src/trigger/api-key-expiry.trigger.ts`

---

### 📖 Swagger UI + Documentación API

```mermaid
flowchart LR
    A[/swagger] --> B[Dynamic Import ~3MB]
    A --> C[Page Shell renders instantly]
    B --> D[swagger-ui-react loads]
    D --> E[openapi.json spec]
    E --> F[Interactive Try It]
    A --> G[/docs/api]
    G --> H[Static reference]
    G --> I[API Playground]
    I --> J[Execute real queries]
```

| Ruta | Descripción | Bundle |
|------|-------------|--------|
| `/swagger` | Swagger UI interactivo (lazy) | ~3MB (carga bajo demanda) |
| `/openapi.json` | OpenAPI 3.0 spec raw | ~5KB |
| `/docs/api` | Documentación estática con ejemplos | 0 (inline) |
| `/docs/api/playground` | Try-it-yourself con API keys | 0 (inline) |
| `/api/public/v1/health` | Health check público (sin auth) | 0 |

**Arquitectura:** swagger-ui-react cargado con `next/dynamic` + `ssr: false` para no impactar otras páginas

---

### 🛡️ Security Audit Dashboard

Dashboard en `/security/audit` para monitorear eventos de seguridad:

| Feature | Descripción |
|---------|-------------|
| **Timeline** | Lista paginada de últimos 100 eventos |
| **Filtros** | Por tipo de evento, IP, rango de fechas |
| **SIEM Alerts tab** | Historial de alertas enviadas + estado de delivery |
| **Test Webhooks** | Botón que dispara `GET /api/security/siem/test` |
| **Eventos trackeados** | rate_limit_hit, open_redirect_attempt, csp_violation, auth_failure, ai_model_health, api_key_expiry |

**Archivos:** `src/app/security/audit/` · `src/server/security/` · `src/shared/lib/audit-log.ts`

---

### 🤖 AI Health Dashboard

Dashboard en `/ai/health` que monitorea los modelos de IA:
- **Gráfico de salud** por modelo (healthy/degraded/down)
- **Latencia promedio** diaria por modelo
- **Timeline de fallos** con eventos de error
- **Uptime** por modelo en porcentaje

**Backend:** `GET /api/ai/healthcheck` (cron diario 04:00 en `vercel.json`, protegido con `CRON_SECRET`; también manual/on-demand desde el hero del dashboard). El guard de **env-parity** reporta 5 booleanos (OpenRouter, Groq, Gemini, Resend, telemetría — nunca valores) y registra evento SIEM `env_parity_drift` ante drift de las claves críticas; las probes del failover (Groq/Gemini, solo con clave) viajan igualadas como `modelResults` con prefijo. Pool actual (cadena por tarea, verificada en vivo · oct-2026):

| Modelo | Proveedor | Rol |
|--------|-----------|-----|
| `openrouter/free` | OpenRouter | Meta-router, primero en cadenas de chat libre |
| `nvidia/nemotron-3-super-120b-a12b:free` | OpenRouter | Calidad general + tools |
| `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free` | OpenRouter | General + tools + JSON |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | OpenRouter | Tareas JSON-críticas (triage/exec-brief) |
| `cohere/north-mini-code:free` | OpenRouter | Fallback del router |
| `openai/gpt-oss-120b` | **Groq (failover 1)** | Toda la tarea si OpenRouter se agota (0.65-1.1s) |
| `gemini-3.8-flash` | **Gemini (failover 2)** | Último recurso (~2.9-4s, `json_object` + tools) |

> ⚠️ Las cadenas JSON-críticas (`seo-report`, `finding-triage`, `exec-brief`, `adversary-analysis`) **excluyen el meta-modelo** y solo usan modelos con capacidad estructurada verificada en vivo — el router aleatorio no es aceptable cuando la salida debe ser JSON parseable. El failover mantiene el mismo contrato (tools + `json_object` + self-heal); los evals con `modelOverride` miden al modelo real y **no** entran al failover.

---

### 📱 Push Notifications

Sistema de notificaciones push al navegador:
- **Web Push API** con claves VAPID
- **Botón de suscripción** en el dashboard
- **Alertas SIEM** enviadas como push
- **Suscripción persistida** en `push_subscriptions` table

**Archivos:** `src/server/notifications/push.ts` · `src/components/PushSubscribeButton.tsx`

---

### 📱 PWA Instalable (P3.1)

```mermaid
flowchart LR
    A[manifest.json] --> B[Service Worker sw.js]
    B --> C{Cache Strategy}
    C -->|API| D[Network-first]
    C -->|Assets| E[Cache-first]
    C -->|Offline| F[offline page]
    A --> G[InstallPwaButton]
    G -->|beforeinstallprompt| H[Instalación nativa]
    B --> I[Push events]
```

App instalable con modo standalone, soporte offline y push notifications:
- **manifest.json**: `display: standalone`, shortcuts, launch_handler
- **sw.js**: network-first para APIs, cache-first para assets, offline fallback
- **InstallPwaButton**: captura `beforeinstallprompt` + `appinstalled` + dismiss
- **Offline page**: ruta `/offline` con diseño SCAUDIT dark

---

### 🕵️ Anomaly Detection (P3.2)

```mermaid
flowchart LR
    A[Trigger.dev cada 15 min] --> B[runAllDetections]
    B --> C[Latencia 24h]
    B --> D[Error rate/hora]
    C --> E[calculateZScore]
    D --> E
    E -->|Z>2| F[info]
    E -->|Z>3| G[warning]
    E -->|Z>5| H[critical]
    F --> I[persistAnomaly → anomaly_detections]
    G --> I
    H --> I
```

Detección estadística de anomalías (sin dependencias ML externas) sobre métricas de uptime:
- **Moving Z-score** con ventana de 24h
- **Métricas**: latencia (`uptime_logs.responseTimeMs`) y error rate (`intelligence_run_events`)
- **Severidad**: |Z|>2 info · |Z|>3 warning · |Z|>5 critical
- **API**: `GET /api/intelligence/anomalies` con filtros por proyecto/métrica/severidad

---

### ⚔️ Adversary Simulation (P3.3)

```mermaid
flowchart LR
    A[AdversaryTab] --> B[POST /api/intelligence/adversary]
    B --> C[scenario-runner.ts]
    C --> D{12 escenarios MITRE}
    D --> E[Default Credentials]
    D --> F[Password Spray]
    D --> G[RDP Brute Force]
    D --> H[Web Shell]
    D --> I[SQLi / WAF Probe]
    C --> J[reportScenarioResult]
    J --> K[adversary_runs table]
    A --> L[Trigger.dev c/6h]
```

Simulación de adversarios estilo Atomic Red Team:
- **12 escenarios** MITRE ATT&CK cubriendo 8 tácticas
- **Ejecución on-demand** desde el dashboard + **cron cada 6h**
- **Resultados** persistidos en `adversary_runs` con status y findings

---

### 🔌 Plugin Marketplace (P3.4)

```mermaid
flowchart LR
    A[MarketplaceTab] --> B[GET /api/plugins]
    B --> C[plugin_packages table]
    A --> D[POST /api/plugins → install]
    D --> E[registerSinglePluginExecutor]
    E --> F[ToolExecutor adapter]
    F --> G{3 fallback levels}
    G -->|1| H[PLUGIN_TO_NATIVE_MAP]
    G -->|2| I[BUILTIN_PLUGIN_RUNNERS]
    G -->|3| J[Mensaje informativo]
    A --> K[IntelligenceTab ejecuta plugin.*]
```

Marketplace de plugins con ejecución real como herramientas nativas:
- **8 plugins oficiales**: subdomain-enumerator, port-scanner, tech-stack-detector, threat-intel-feed, email-reputation, compliance-scanner, whois-enricher, certificate-monitor
- **3 niveles de fallback** + lazy init en el dispatcher (0 overhead para tools nativas)
- **withRLS** en todas las operaciones de `plugin_instances`

---

### 🌐 Multi-language (P3.5)

```mermaid
flowchart LR
    A[Request] --> B[i18n/request.ts]
    B --> C{Cookie scaudit-lang?}
    C -->|sí| D[idioma elegido]
    C -->|no| E{Accept-Language}
    E -->|en| F[en]
    E -->|otro| G[es default]
    D --> H[NextIntlClientProvider]
    F --> H
    G --> H
    H --> I[11/11 tabs traducidos]
```

Internacionalización completa con `next-intl` v4 (cookie-based, sin restructuring de URLs):
- **es + en**, 518 keys en `messages/` (+ namespaces `benchmarking`, `live`)
- **11/11 tabs migrados**: login, sidebar, IntelligenceTab, OverviewTab, ProjectsTab, ReportsTab, SettingsTab, PerformanceTab, MonitoringTab, KeywordsTab, AdversaryTab
- **Prompts de IA bilingües** en `ai-router.ts` (4 task types)
- **LanguageSwitcher** en el header del dashboard

---

### 📊 Benchmarking (P3.6)

```mermaid
flowchart LR
    A[GET /api/benchmarking] --> B[Aggregations SQL]
    B --> C[Uptime stats]
    B --> D[Latencia stats]
    B --> E[Health score stats]
    C --> F[Percentiles P25/P75/P95]
    D --> F
    E --> F
    F --> G[ScoreGauge con badge]
    F --> H[BenchmarkingSection radar chart]
    G --> I[OverviewTab]
    H --> I
```

Comparación de tu proyecto vs la industria:
- **Aggregations en SQL** (GROUP BY, sin descargar tablas completas a JS)
- **Radar chart** recharts con 3 dimensiones normalizadas (uptime, latencia invertida, health score)
- **Percentiles** P25/P75/P95 + badge en ScoreGauge

---

### 🛠️ Calidad & Arquitectura

Refactorizaciones de la fase de consolidación (C-series + best practices):
- **Tool registry consolidado** (C05): `registerTool()` como entry point único, 42 tools registradas (nativas + huérfanas) + plugins dinámicos con guard de colisión
- **Tipado fuerte de executors** (C06/C07): `ToolExecutor<TInput, TOutput>` con interfaces concretas (`DnsLookupOutput`, `TlsScanOutput`, etc.), sin `ToolExecutor<any>` en DNS/TLS/red
- **scan-response.ts tipado**: lecturas con accessors tipados — corrigió el bug de keys DNS mayúsculas/minúsculas
- **Error handling centralizado**: `AppError`, `NotFoundError`, `ValidationError`, `AuthError`, `RateLimitError` + `withErrorHandler` en las rutas
- **Rate limiting global + CORS** en `proxy.ts`
- **Reportes IA robustos**: timeout 110s alineado a `maxDuration=120`, barra de progreso con tope 90%, reportes con **gráficos recharts + diagramas mermaid**

---

## 💻 Instalación

### Requisitos

- Node.js >= 20
- pnpm >= 9
- Una cuenta de [Supabase](https://supabase.com) (gratuita)
- Una cuenta de [OpenRouter](https://openrouter.ai/keys) (gratuita, sin tarjeta) — *opcional pero recomendado: claves de [Groq](https://console.groq.com/keys) y [Gemini](https://aistudio.google.com/app/apikey) como failover del pool (también gratis)*

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/StrategicConnex/StrategicConnexAudit.git
cd StrategicConnexAudit

# 2. Instalar dependencias
pnpm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales (ver sección Configuración)

# 4. Ejecutar migraciones de base de datos
pnpm db:push

# 5. Iniciar servidor de desarrollo
pnpm dev
# Abrir http://localhost:3000
```

---

## ⚙️ Configuración

### Variables de entorno

```env
# ─── Supabase (obligatorio) ─────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx  # alias legacy: NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=eyJ...    # Para bypass de RLS en server
DATABASE_URL=postgresql://...       # Pooler :6543 (lecturas app)
DIRECT_URL=postgresql://...         # Directa :5432 (workers/migraciones)

# ⚠️ Si tu password contiene `$` seguido de letra/dígito (ej. `$1ab`),
# Next.js lo expande como variable vacía y rompe la auth (28P01).
# Escápalo como `\$` o, mejor, rota el password a uno sin `$`.

# ─── IA: OpenRouter (primario) + Groq/Gemini (failover, opcional) ───
OPENROUTER_API_KEY=sk-or-v1-...    # https://openrouter.ai/keys (requerida)
OPENROUTER_BASE_URL=optional       # Default público: https://openrouter.ai/api/v1
GROQ_API_KEY=gsk_...               # opcional: failover 1 (gpt-oss-120b)
GEMINI_API_KEY=AQ....              # opcional: failover 2 (gemini-3.8-flash)
# Sin ninguna de las tres el chat muestra onboarding; con OpenRouter sola
# funciona el pool completo; Groq/Gemini solo reciben tráfico si OpenRouter
# se agota o no está configurada.

# ─── SIEM Webhooks (opcional) ───────────────────────────────────
SIEM_WEBHOOK_SLACK=https://hooks.slack.com/services/...
SIEM_WEBHOOK_PAGERDUTY=https://events.pagerduty.com/v2/...
SIEM_WEBHOOK_SPLUNK=https://http-inputs-mysplunk.splunkcloud.com/...
SIEM_PAGERDUTY_ROUTING_KEY=xxx

# ─── Email (Resend) para SIEM y Magic Links ─────────────────────
RESEND_API_KEY=re_xxx                # https://resend.com/api-keys
SIEM_EMAIL_FROM=alerts@scaudit.com   # Remitente de alertas SIEM
SIEM_EMAIL_TO=admin@company.com      # Destinatario de alertas SIEM

# ─── Push Notifications (opcional) ──────────────────────────────
VAPID_PUBLIC_KEY=xxx               # npx web-push generate-vapid-keys
VAPID_PRIVATE_KEY=xxx

# ─── Auth / Login (opcional) ────────────────────────────────────
# Emails que saltean el rate limit del login (validate-email + callback).
# Comma-separated. Palacios_Juan@hotmail.com ya está incluido por defecto
# en código; agrega aquí cuentas adicionales sin tocar el código.
AUTH_EMAIL_ALLOWLIST=admin@empresa.com,dev@empresa.com

# ─── Desarrollo (opcional) ──────────────────────────────────────
NEXT_PUBLIC_DEV_BYPASS_AUTH=true   # Saltea auth en dev
CRON_SECRET=xxx                    # Para endpoints de cron

# ─── Self-RUM (H-09, opcional) ──────────────────────────────────
# Id del proyecto DEDICADO a las CWV propias (crea "scaudit.vercel.app"
# self-RUM en el dashboard y copia su id). Sin la var el beacon no se
# carga. Ver más en .env.example.
NEXT_PUBLIC_RUM_PROJECT_ID=c1000000-1000-4000-8000-000000000000
```

### Base de datos

El proyecto usa Drizzle ORM con migraciones SQL. Para sincronizar:

```bash
pnpm db:generate   # Generar migración desde schemas
pnpm db:push       # Aplicar migraciones a Supabase
```

Las migraciones se almacenan en `drizzle/` — **70 ficheros SQL** en el journal de `drizzle-kit` (`drizzle/meta/_journal.json`), destacando: tablas `developer_api_keys`, `security_audit_logs`, `siem_alert_logs`, `ai_health_logs`, `push_subscriptions` y la migración `0052` (purga de `project_members` → modo **owner-only**). El drift del esquema se vigila con `pnpm db:drift-check`, `pnpm db:fk-guard`, `pnpm db:index-guard` y `pnpm check:cascade-drop` (guards en CI).

---

## 📜 Scripts

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Iniciar servidor de desarrollo (Turbopack) |
| `pnpm build` | Build de producción |
| `pnpm start` | Iniciar servidor de producción |
| `pnpm lint` | Ejecutar ESLint |
| `pnpm test` | Tests unitarios (Vitest) |
| `pnpm test:coverage` | Tests con reporte de cobertura |
| `pnpm test:contract` | Tests de contrato API |
| `pnpm test:e2e` | Tests E2E con Playwright |
| `pnpm generate:collection` | Generar colección Postman/API |
| `pnpm db:generate` | Generar migración Drizzle |
| `pnpm db:push` | Aplicar migraciones a la BD |
| `pnpm setup-admin` | Crear usuario administrador |

---

## 🎨 Design System

SCAUDIT Pro usa un **design system propietario** definido en OKLCH, inspirado en instrumentos de precisión forense y consolas de monitoreo SOC.

### Paleta de color (dark por defecto; light completo)

| Token | OKLCH (dark) | Uso |
|-------|--------------|-----|
| `--bg` | `oklch(4% 0.015 100)` | Fondo near-black oliva |
| `--fg` | `oklch(92% 0.008 100)` | Texto principal |
| `--card` | `oklch(6% 0.018 100)` | Cards |
| `--primary` | `oklch(72% 0.14 85)` | Oro — acciones, links, foco |
| `--secondary` | `oklch(55% 0.08 185)` | Teal — secundario |
| `--chartreuse` | `oklch(72% 0.14 85)` | Señal viva, indicadores OK |
| `--destructive` | `oklch(55% 0.22 25)` | Errores, severidad crítica |
| `--border` | `oklch(14% 0.012 100)` | Bordes de cards |
| `--muted-fg` | `oklch(58% 0.02 100)` | Texto secundario (AA en ambos temas) |

### Tipografía

| Rol | Fuente | Pesos |
|-----|--------|-------|
| Display | Space Grotesk | 300–700 |
| Body | Inter | 400–800 |
| Mono | JetBrains Mono | 400–600 |

### Glass utilities

- `glass-panel`: Panel translúcido para sidebars/headers
- `glass-card`: Card estándar con gradiente sutil
- `glass-card-hero`: Card destacada con glow primario

### Animaciones globales

`scan-pulse`, `pulse-beat`, `fade-in`, `slide-in-right`, `scale-check`, `message-in`, `shimmer`

> **Ver documentación completa:** [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) (vigente) · históricos en [`docs/archive/`](./docs/archive/)

---

## 🛡️ Seguridad

### Content Security Policy (CSP)
- Aplicada dinámicamente por `proxy.ts` con nonce por request
- `strict-dynamic` para scripts (excepto en dev con `unsafe-eval`)
- Report endpoint: `/api/security/csp-report`
- Meta tag CSP defense-in-depth para páginas prerendered
- Header `Permissions-Policy` para restringir APIs de navegador

### Rate Limiting
- **Decorator genérico**: `withRateLimit(config, handler)` envuelve cualquier route handler
- **Headers estándar**: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` en todas las respuestas
- **Identificación por IP**: extracción jerárquica (x-vercel-forwarded-for → x-real-ip → x-forwarded-for)
- **Fail-closed con fallback acotado** ante un fallo del store (nunca "permitir todo"): ventana en memoria del proceso + techo global por instancia durante la ventana de enfriamiento (ADR-002 §16)
- **Fail-open** en caché, circuit breaker e idempotencia: sólo el rate limit es fail-closed
- **Audit logging**: cada rate limit hit se registra en `security_audit_logs`
- **Rate limit por API Key**: 60 req/min en API pública

### Protección SSRF
- `egress-guard.ts`: validación CIDR matemática para IPv4 e IPv6
- 16 rangos privados IPv4 + 7 rangos IPv6 bloqueados
- `assertPublicHostname()`: verifica resolución DNS contra IPs privadas
- `safeFetch()`: wrapper de fetch con timeout, redirect manual y validación de destino

### SIEM (Security Information & Event Management)
- **Exportador** con doble cadencia: Trigger.dev cada 5 min + Vercel Cron diario (respaldo)
- **7 reglas de detección**: open redirect attacks, rate limit bypass, AI model failure, CSP spikes, auth failure bursts, API key expiry, heartbeat
- **4 canales de alerta**: Slack, PagerDuty, Splunk, Email (Resend)
- **2 alertas adicionales**: Push notifications + heartbeat cada 30 min
- **Dashboard** en `/security/audit` con filtros por tipo, IP y fecha

### Autenticación
- Magic Link sin contraseña
- Validación de email anti-spam/anti-desechables (400+ dominios bloqueados)
- Protección anti-open-redirect en callback
- Rate limiting dedicado por endpoint (40/min validate-email, 10/min callback)
- **Email allowlist**: cuentas en `AUTH_EMAIL_ALLOWLIST` (env var, comma-separated) saltean el rate limit del login — el email del owner ya está incluido por defecto

### API Keys Security
- Keys generadas con criptografía segura (`crypto.randomBytes(64)`)
- Solo se muestra una vez (reveal modal)
- Rate limiting por key
- Detección de keys expiradas o próximas a expirar
- Audit trail de cada uso

---

## 🧪 Pruebas

### Unitarias (Vitest)

```bash
pnpm test              # Ejecutar todas las pruebas
pnpm test:coverage     # Con reporte de cobertura
```

**Cobertura medida (2026-10-18, `pnpm test:coverage`):** 58.8% líneas, 45.8%
branches, 57.4% statements, 50.8% funciones — todos los umbrales de CI
(`vitest.config.ts`: lines 46 · branches 35 · functions 39 · statements 45)
se cumplen con ~11-13 puntos de margen.

| Archivo | Cobertura |
|---------|-----------|
| `ratelimit.ts` | ✅ Probado (rate limiting + IP extraction) |
| `siem-exporter.ts` | ✅ Probado (pattern detection + webhooks) |
| `network.ts` | ✅ Probado (utilidades de red) |
| `egress-guard.ts` | ✅ Probado (SSRF prevention) |
| `executors.ts` | ✅ Probado (tool execution) |
| `supabase-live-test.mjs` | 🟡 Live tests (requiere BD real) |

### E2E & Penetración (Playwright)

```bash
pnpm test:e2e          # Ejecutar todos los tests E2E
npx playwright test    # Con interfaz gráfica
```

**Tests incluidos:**
- Autenticación (login, callback, magic link)
- Rate limiting (20+ requests en 60s, bypass por IP rotation)
- CSP (bloqueo de inline scripts maliciosos)
- Open redirect (next parameters maliciosos)
- Visual regression (login, ScoreGauge, AttackSurfaceGraph, IntelligenceTab SVGs)
- API key auth (public endpoints)

### CI/CD Pipeline

El pipeline de GitHub Actions ejecuta:

1. **Guards estáticos**: RULE-001 (secretos server-only), CDN (bundle sin CDNs externos), entrypoint único (Next.js 16), contrast WCAG AA, i18n parity (es/en)
2. **Lint** (ESLint) + **TypeScript type-check** (obligatorio, P1-7)
3. **Tests unitarios** (Vitest) — con cobertura → Codecov
4. **Tests de contrato** API (Newman)
5. **Tests de penetración** con Playwright
6. **Guards de BD** (con `DIRECT_URL`): FK drift, índices FK, inherited grants, RLS surface, DROP CASCADE

Guards core que protegen la superficie de seguridad (falla CI si se rompe el freeze):

| Guard | Propósito |
|-------|-----------|
| FK drift guard | Esquema declarado vs BD |
| RLS surface guard | Superficie RLS congelada (llamadas fuera de `withRLS`) |
| Inherited grants guard | Grants peligrosos heredados |
| Index guard | Índices FK declarados vs BD |
| CASCADE-DROP guard | Prevención de pérdida silenciosa de policies |
| Entrypoint único | `proxy.ts` como único middleware (Next.js 16) |
| i18n parity | Paridad es/en |
| RULE-001 / CDN / contrast | Secretos server-only, sin CDNs externos, WCAG AA |

---

## 📋 Estado del proyecto (2026-10-20)

Ver detalles completos en [`FINAL-SUMMARY.md`](./FINAL-SUMMARY.md). Resumen medido:

| Métrica | Valor |
|---------|-------|
| Tests unitarios (Vitest) | **2.785** (286 archivos, verdes — run completo verificado 2026-10-20) |
| Migraciones registradas | **64** (`drizzle/meta/_journal.json`) |
| Superficie RLS a auditar | **272** llamadas (congelada por guard en CI) |
| Proveedores IA funcionales | **3/3** (OpenRouter primario + Groq/Gemini failover, verificados con datos reales) |
| Claves IA en `.env` | **3** (OPENROUTER + GROQ + GEMINI — las 2 últimas son failover opcional) |
| Estados de fases | P0, P1, P2 completadas |
| Self-RUM (telemetría propia) | **LIVE en prod** — beacon `vitals.js` + proyecto dedicado; POSTs 204 verificados y filas en `web_vitals_logs` |
| First-load JS `/` | **1.095,5 KB raw / 330,3 KB gzip** (−17,3% tras H-10; supabase queda fuera del first-load) |
| Clave IA filtrada | **0** (la `AIzaSyA…` fue revocada por el owner el 2026-10-20 — THREAT-REGISTER) |

### Sprint 5 (2026-10-19 → 2026-10-20)

- **Failover anti-monodependencia**: OpenRouter primario; Groq y Gemini como
  failover (ver H-02 arriba).
- **H-09 self-RUM cerrado**: beacon de Core Web Vitals propio, token P0-3,
  pipeline verificado en prod (3 × 204 reales del beacon + smoke POST).
  Fixes de la racha: `/scripts` + `/vendor` exentos del disclaimer gate (el
  interstitial 307 rompía el beacon incluso cross-origin para clientes);
  `validateEnvSoft()` — una env opcional malformada ya no tumba prod
  (incidente 2026-10-19 23:00); card RUM con Ver/Ocultar/Copiar token.
- **H-10 (parcial)**: chunk supabase fuera del first-load de `/`
  (`await import` en los 3 puntos realtime con degradación a polling).
  El resto (+69,9 KB del chunk react-dom) está ticketado en
  [`docs/performance/H-10b-react-dom-investigation.md`](./docs/performance/H-10b-react-dom-investigation.md),
  gateado por p75 de campo con 48h de RUM (revisión 2026-10-22).

### Failover anti-monodependencia (2026-10-19)

- OpenRouter sigue siendo el primario (única clave requerida). Si su cadena de
  tarea se agota (o su clave no está configurada), `FALLBACK_PROVIDERS` enruta
  por Groq `openai/gpt-oss-120b` y luego Gemini `gemini-3.8-flash`
  (endpoints OpenAI-compatibles, circuit breakers propios, `modelUsed` con prefijo).
- **Probado en vivo el mismo día**: con OpenRouter en 429 (`free-models-per-day`
  agotado), `general-chat` y `finding-triage` se sirvieron por Groq en
  despliegue real (`tests/integration/ai-real-connections.test.ts`, 9/9 verdes).

Refactorizaciones estructurales congeladas por guard:

- **Autorización owner-only** (ADR-0XX): modelo de acceso por ownership de proyecto, sin membresías de equipo. La tabla `project_members` fue eliminada en la migración `0052` (ADR-010 revocado — proyecto gratuito sin monetización).
- **RLS con envoltorio `withRLS`**: ningún acceso a datos crudo en rutas con sesión; el guard de surface impide regresiones.
- **Rate limiting fail-closed** con fallback acotado (ADR-002 §16): si el store cae, el sistema sigue limitando — nunca «permitir todo».

---

## 🌐 API & Endpoints

### AI & Copilot

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/ai/copilot` | POST | Chat con AI Copilot de infraestructura |
| `/api/ai/report` | POST | Generar reporte SEO ejecutivo |
| `/api/ai/healthcheck` | GET | Health check de modelos AI (manual / bajo demanda) |

### Inteligencia

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/intelligence` | GET/POST | Investigaciones de inteligencia |
| `/api/intelligence/copilot` | POST | Plan de remediación técnica |
| `/api/intelligence/brief` | POST | Incident Brief ejecutivo |
| `/api/intelligence/health` | GET | Estado del engine de inteligencia |
| `/api/intelligence/runs` | POST | Ejecutar herramientas |
| `/api/intelligence/drift` | GET/POST | Análisis de drift de seguridad |
| `/api/intelligence/assets/graph` | GET | Graph de activos descubiertos |
| `/api/intelligence/discovery` | 🆕 GET/POST | Descubrimiento continuo de activos |
| `/api/intelligence/history` | 🆕 GET | Historial DNS/WHOIS con diff y timeline |
| `/api/intelligence/anomalies` | 🆕 GET | Detección de anomalías (filtros, paginación) |
| `/api/intelligence/adversary` | 🆕 GET/POST/PATCH | Escenarios MITRE + ejecución |
| `/api/intelligence/live` | 🆕 GET | Métricas en vivo (uptime, latencia, findings) |
| `/api/intelligence/graph` | 🆕 GET | Traversal del graph de activos |

### Plugins / Marketplace

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/plugins` | 🆕 GET/POST | Catálogo + instalación de plugins |

### Benchmarking

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/benchmarking` | 🆕 GET | Aggregations SQL + percentiles por proyecto |

### API Pública (REST)

| Endpoint | Método | Auth | Descripción |
|----------|--------|------|-------------|
| `GET /api/public/v1/health` | GET | ❌ | Health check público |
| `GET /api/public/v1/intelligence` | GET | ✅ API Key | Listar investigaciones |
| `POST /api/public/v1/intelligence` | POST | ✅ API Key | Crear investigación |
| `GET /api/public/v1/audits` | GET | ✅ API Key | Listar auditorías |
| `GET /api/public/v1/reports` | GET | ✅ API Key | Listar reportes |
| `GET /api/public/v1/uptime` | GET | ✅ API Key | Estado de monitoreo uptime |

### API Keys

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `GET /api/api-keys` | GET | Listar todas las keys |
| `POST /api/api-keys` | POST | Crear nueva key |
| `DELETE /api/api-keys` | DELETE | Revocar key |
| `GET /api/api-keys/:id/usage` | 🆕 GET | Estadísticas de uso real |

### Reportes

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `POST /api/reports/pdf` | 🆕 POST | Generar PDF white-label descargable |

### Seguridad

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/security/audit-logs` | GET | Logs de auditoría (paginados) |
| `/api/security/siem-alerts` | GET | Historial de alertas SIEM |
| `/api/security/csp-report` | POST | Reportes de violación CSP |
| `/api/security/siem/run` | POST | Ejecutar SIEM exporter manualmente |
| `/api/security/siem/test` | GET | Probar conectividad de webhooks |

### Auth

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/auth/validate-email` | POST | Validación de email en tiempo real |
| `/auth/callback` | GET | Callback de Magic Link |

### Notificaciones

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `POST /api/notifications/push-subscribe` | 🆕 POST | Suscribir navegador a push notifications |

### Monitoreo

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/monitoring` | GET | Estado de monitoreo de proyectos |
| `/api/telemetry/vitals` | POST | Web Vitals desde RUM |
| `/api/webhooks` | POST | Webhooks de integración externa |

### Cron (Vercel Cron Jobs + Trigger.dev)

| Task | Schedule | Descripción |
|------|----------|-------------|
| `api/cron/uptime` | Diario `0 3 * * *` (Vercel, plan Hobby) | Verificación de uptime |
| `api/cron/siem` | Diario `30 3 * * *` (Vercel, plan Hobby) | SIEM exporter |
| `api/ai/healthcheck` | Diario `0 4 * * *` (Vercel Cron) | Health check de modelos AI + env-parity |
| `trigger/discovery.trigger` | 🆕 Cada 6h | Descubrimiento continuo de activos |
| `trigger/api-key-expiry.trigger` | 🆕 Diario 09:00 UTC | Alertas de expiración API Keys |

---

## 🚢 Deploy

### Vercel (recomendado)

El proyecto está preconfigurado para Vercel con el builder nativo de Next.js (sin `output: standalone`, que interfiere con las lambdas de Vercel):

```bash
# 1. Conectar repo a Vercel
vercel connect

# 2. Configurar variables de entorno en Vercel Dashboard
# Ver sección "Configuración" arriba

# 3. Deploy
vercel --prod
```

El archivo `vercel.json` ya incluye:
- Framework `nextjs` (sin standalone output)
- 3 cron jobs: uptime y SIEM diarios (03:00/03:30, la alta frecuencia vive en Trigger.dev) + healthcheck IA a las 04:00
- Configuración de imágenes y headers de seguridad

**Importante:** NO configurar `NEXT_PUBLIC_DEV_BYPASS_AUTH=true` en producción — el guard `NODE_ENV === 'development'` lo desactiva automáticamente.

### Base de datos

Las migraciones se ejecutan automáticamente al hacer `pnpm db:push`. Para entornos de producción:

1. Configurar `DIRECT_URL` en Vercel (la URL directa de Supabase)
2. Ejecutar `pnpm db:push` en el pipeline de CI o manualmente

---

## 🤝 Contribuir

1. Hacer fork del repositorio
2. Crear rama: `git checkout -b feature/nueva-funcionalidad`
3. Commit: `git commit -m 'feat: agregar nueva funcionalidad'`
4. Push: `git push origin feature/nueva-funcionalidad`
5. Abrir Pull Request

### Convenciones

- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `security:`, `docs:`, `refactor:`)
- **Branch**: `feature/`, `fix/`, `security/`, `docs/`
- **Tests**: Toda nueva funcionalidad debe incluir tests unitarios

---

## 📄 Licencia

MIT © [StrategicConnex](https://github.com/StrategicConnex)

---

<p align="center">
  <sub>Built with ❤️ by the StrategicConnex Team</sub><br>
  <sub>© 2026 StrategicConnex — Enterprise Cyber Intelligence</sub>
</p>
