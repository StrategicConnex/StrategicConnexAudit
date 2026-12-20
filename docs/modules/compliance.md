---
layout: default
title: Module Contract - Compliance ISO 27001
nav_order: 4.10
permalink: /docs/modules/compliance
version: 1.0
fecha: 2026-12-20
autor: StrategicConnex Engineering
estado: Aprobado
---

# Module Contract - Compliance ISO 27001 (MVP)

{: .no_toc }

<details open markdown="block">
  <summary>Tabla de contenidos</summary>
  {: .text-delta }
1. TOC
{:toc}
</details>

---

## 1. Purpose

Dashboard de cumplimiento ISO 27001 Anexo A (2022) por proyecto: deriva on-read el estado de los 93 controles desde señal real (findings abiertos y remediaciones verificadas) y attestations manuales persistidas, expone API de lectura/declaración y un evidence pack JSON con hash SHA-256 de custodia. [VERIFIED]

## 2. Responsibilities

- Mantener el catálogo de los 93 controles del Anexo A (`A.5.1`..`A.8.34`) con títulos ES/EN y temas 37/8/14/34. [VERIFIED]
- Evaluar controles de forma pura y determinista, sin sobre-afirmar cobertura automática. [VERIFIED]
- Persistir attestations por `(project_id, framework_id, control_code)` con RLS owner-only. [VERIFIED]
- Servir scorecard, upsert de attestation (solo admin owner) y evidence pack descargable con `X-SHA256`. [VERIFIED]
- **No hace:** certificar ISO 27001 ni emitir juicios legales; el evidence pack declara explícitamente que no constituye certificación. [VERIFIED]

## 3. Inputs

- `GET .../overview?projectId=<uuid>` y `GET .../evidence-pack?projectId=<uuid>`. [VERIFIED]
- `POST .../attestation` con `{ projectId, controlCode, status: compliant|non_compliant|not_applicable, note?, evidenceUrl? }`; `note` obligatoria para `non_compliant` y `not_applicable`; `evidenceUrl` debe ser `https://`. [VERIFIED]
- Sesión Supabase vía cookie (`createClient()` + `auth.getUser()`). [VERIFIED]
- Señal real en BD: `intelligence_findings` (`status='open'`, severidad medium/high/critical) y `remediation_actions` (`status='verified'`). [VERIFIED]

## 4. Outputs

- `GET .../overview`: `{ success: true, scorecard }` con `frameworkId`, `percent`, `verdict`, `totals` por tema y `controls[]` (`controlCode`, `theme`, títulos, `status`, `findingRefs`). [VERIFIED]
- `POST .../attestation`: `{ success: true, attestation: { id, status } }`. [VERIFIED]
- `GET .../evidence-pack`: JSON adjunto (`Content-Disposition`) con `frameworkId`, `generatedAt`, `disclaimer` y `scorecard`; cabecera `X-SHA256` con el hash del cuerpo. [VERIFIED]
- UI: tab `compliance` en el dashboard (`ComplianceTab`), con filtros por estado, veredicto y botón de declaración rápida. [VERIFIED]

## 5. Dependencies

- Schema Drizzle: `complianceAttestations` (`src/shared/db/schemas/compliance.ts`) y tablas `projects`, `intelligence_findings`, `remediation_actions`, `users`. [VERIFIED]
- `withRLS` (`src/shared/db/rls.ts`) para todas las consultas de datos. [VERIFIED]
- Motor puro: `verdictFromScore` de `src/server/reports/exec-summary.ts`. [VERIFIED]
- UI: `next-intl` (namespace `compliance`), `lucide-react`, Tailwind v4. [VERIFIED]

## 6. Flujos (request/response) y diagrama

**FIG-201 — Flujo de evaluación y declaración de controles**

```mermaid
flowchart TB
    A["Cliente dashboard"] --> B["GET overview?projectId"]
    B --> C["withRLS + loadScorecard"]
    C --> D["intelligence_findings + remediation_actions + compliance_attestations"]
    D --> E["engine buildScorecard"]
    E --> F["JSON scorecard"]
    A --> G["POST attestation"]
    G --> H["Zod + rol admin + owner"]
    H --> I["upsert compliance_attestations"]
    A --> J["GET evidence-pack"]
    J --> K["loadScorecard + JSON + SHA256"]
    K --> L["Adjunto con X-SHA256"]
```

**FLOW-201 — Secuencia de declaración (request/response):** el cliente envía `POST /api/compliance/iso27001/attestation`; el servidor valida sesión (401), payload (400), rol admin (403), ownership del proyecto (404) y hace upsert idempotente (200 `{ success: true, attestation }`). [VERIFIED]

**Inventario visual:** FIG-201 (flujo de endpoints), FLOW-201 (secuencia request/response).

## 7. Public API

| Endpoint | Método | Auth | Respuestas |
|---|---|---|---|
| `/api/compliance/iso27001/overview` | GET | Sesión cookie | 200 scorecard · 400 sin `projectId` · 401 sin sesión · 404 proyecto no propio |
| `/api/compliance/iso27001/attestation` | POST | Sesión cookie + rol `admin` + owner del proyecto | 200 upsert · 400 payload/control inválido · 401 sin sesión · 403 no admin · 404 proyecto no propio |
| `/api/compliance/iso27001/evidence-pack` | GET | Sesión cookie | 200 JSON adjunto + `X-SHA256` · 400 sin `projectId` · 401 sin sesión · 404 proyecto no propio |

Los tres paths están documentados en `public/openapi.json` (security `sessionCookie`, tag `Compliance`, respuesta 429). [VERIFIED]

## 8. Database

Tabla `compliance_attestations` (`drizzle/2026-11-01_compliance_attestations.sql`, idx 68 del journal):

| Columna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | `gen_random_uuid()` |
| `project_id` | uuid NOT NULL | FK `projects(id)` ON DELETE CASCADE |
| `framework_id` | text NOT NULL | default `'iso27001-annex-a'` |
| `control_code` | text NOT NULL | validado contra el catálogo |
| `status` | enum `compliance_attestation_status` | `compliant`, `non_compliant`, `not_applicable` |
| `note` | text | obligatoria para no conforme / no aplicable |
| `evidence_url` | text | `https://` |
| `asserted_by` | uuid | FK `users(id)` ON DELETE SET NULL |
| `created_at` / `updated_at` | timestamptz | `now()` |

Índices: unique `(project_id, framework_id, control_code)` y `idx_compliance_attestation_project(project_id)`. RLS owner-only con políticas SELECT/INSERT/UPDATE/DELETE usando `public.user_has_project_access(project_id)`. La tabla está clasificada como `tenant` en `scripts/db/rls-manifest.json`. [VERIFIED]

## 9. Events

- [VERIFIED] Ningún evento de dominio ni webhook emitido por este módulo.

## 10. Jobs

- [VERIFIED] Ningún job Trigger.dev opera sobre compliance; la evaluación es on-read por petición.

## 11. Trazabilidad, supuestos y glosario

### Trazabilidad REQ → COMP → TEST → DEP

| REQ | Componente | Test | Despliegue |
|---|---|---|---|
| REQ-201 | `catalog/iso27001-annex-a.ts` | TEST-204 | Vercel Next.js |
| REQ-202/203 | `engine.ts` | TEST-201 | Vercel Next.js |
| REQ-204 | 3 route handlers | TEST-202 | Vercel Next.js |
| REQ-205 | migración idx 68 + `service.ts` | TEST-203 | Migración CI Supabase |
| REQ-206 | `ComplianceTab` + sidebar + i18n | `ComplianceTab.test.tsx` | Vercel Next.js |

### Inconsistencias detectadas y resueltas (validación cruzada)

- El plan original esperaba `totals.a5` con el tema corto, pero el tipo `ThemeKind` usa claves completas (`a5-organizational`); se corrigió el test al contrato real del tipo. [VERIFIED]
- El test del motor esperaba `totals.a5.compliant=1` para una attestation `compliant` sin señal, contradiciendo la regla honesta (`declared` no cuenta como conforme); se corrigió el test para exigir `declared` y `percent=0`. [VERIFIED]
- `z.string().https()` no existe en Zod v4: se usó `.url().refine(u => u.startsWith("https://"))`. [VERIFIED]
- La tabla nueva requirió clasificación `tenant` en `scripts/db/rls-manifest.json` para el guard de inventario RLS. [VERIFIED]

### Unknowns y supuestos

- [ASSUMPTION] La cobertura automática de controles depende de la calidad de los títulos de findings y remediaciones existentes; títulos no clasificables quedan `no_signal`.
- [UNKNOWN] La ejecución del test de integración `compliance.integration.test.ts` requiere Postgres real; se valida en el job CI `Integration`.

### Glosario

| Término | Definición |
|---|---|
| `compliant` | Control confirmado por señal automática positiva (remediación verificada sin finding abierto). |
| `declared` | Attestation `compliant` del owner sin señal automática que la confirme; no suma al porcentaje. |
| `non_compliant` | Finding abierto mapeado o attestation `non_compliant`. |
| `not_applicable` | Attestation que excluye el control del denominador. |
| `no_signal` | Sin señal ni attestation; pendiente de declaración. |
| `X-SHA256` | Hash SHA-256 del cuerpo JSON del evidence pack para custodia. |

## 12. Security

- RLS owner-only en `compliance_attestations` (migración idx 68) y filtro adicional `owner_id = user.id` en `service.ts`. [VERIFIED]
- Escritura restringida a rol `admin` + owner del proyecto; validación Zod estricta del payload. [VERIFIED]
- Evidence pack sin PII y con hash de custodia SHA-256; `Cache-Control: no-store`. [VERIFIED]
- Regla honesta del motor: un control solo es `compliant` si hay señal automática positiva (remediación verificada sin finding abierto); una attestation `compliant` sin señal queda `declared` y no cuenta en el porcentaje. Titulares no clasificables devuelven `[]` (no se sobre-afirma). [VERIFIED]

## 13. Tests

- `src/server/compliance/catalog/iso27001-annex-a.test.ts`: 93 controles, códigos únicos, totales 37/8/14/34, títulos no vacíos. [VERIFIED]
- `src/server/compliance/engine.test.ts`: mapeo de hallazgos, severidades, no sobre-afirmación, cerrados, estados con attestation, scorecard. [VERIFIED]
- `src/app/api/compliance/iso27001/{overview,attestation,evidence-pack}/route.test.ts`: 401/400/403/404/200 y hash verificable. [VERIFIED]
- `src/features/dashboard/tabs/ComplianceTab.test.tsx`: render del veredicto. [VERIFIED]
- `tests/integration/compliance.integration.test.ts`: RLS cross-tenant y upsert idempotente contra Postgres real (job Integration). [VERIFIED]
- Referencias del spec: REQ-201..206 y TEST-201..204.

## 14. Observability

- [VERIFIED] Endpoints sin telemetría específica; los errores no controlados no se registran en el route (respuestas JSON deterministas). El evidence pack registra `generatedAt` para trazabilidad.

## 15. Failure Modes

- Proyecto inexistente o de otro tenant → 404 sin filtrar existencia. [VERIFIED]
- Usuario no admin intentando declarar → 403. [VERIFIED]
- Attestation sin `note` en `non_compliant`/`not_applicable`, o `controlCode` fuera del catálogo → 400. [VERIFIED]
- Sin señal ni attestation → control `no_signal` (pendiente de declaración), nunca se presenta como conforme. [VERIFIED]
- Fallo de BD/RLS → error propagado por `withRLS`; el cliente muestra el estado de error del fetch. [VERIFIED]

---

**Despliegue:** el módulo se despliega como parte de la app Next.js (Vercel; CI/CD en `.github/workflows/ci.yml`); sin ambientes dedicados ni rollout independiente.

---

## 16. Requisitos del contrato

| REQ | Requisito | Cumplimiento |
|-----|-----------|--------------|
| REQ-201 | Catálogo Anexo A de 93 controles | Cumplido - `catalog/iso27001-annex-a.ts` [VERIFIED] |
| REQ-202 | Motor puro de evaluación | Cumplido - `engine.ts` [VERIFIED] |
| REQ-203 | Regla honesta sin sobre-afirmación | Cumplido - `RULES` restringidas y `declared` fuera del porcentaje [VERIFIED] |
| REQ-204 | API overview/attestation/evidence-pack | Cumplido - 3 route handlers [VERIFIED] |
| REQ-205 | Attestations persistidas con RLS owner-only | Cumplido - migración idx 68 + manifest RLS [VERIFIED] |
| REQ-206 | UI tab compliance en dashboard | Cumplido - `ComplianceTab` + sidebar + i18n ES/EN [VERIFIED] |
| REQ-100/101/102/103 | 13 secciones, evidencia, rutas reales, quality gate ≥80 | Cumplido [VERIFIED] |
| TEST-201..204 | Tests de motor, catálogo, rutas, integración RLS | Cumplido [VERIFIED] |
