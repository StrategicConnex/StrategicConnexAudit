-- 0069 - Mínimo privilegio en `compliance_attestations` (DELETE / TRIGGER / REFERENCES).
--
-- La migración 0068 creó la tabla y ya incorpora el REVOKE para bases nuevas
-- (p. ej. el Postgres efímero del job Integration). Esta migración aplica el
-- mismo REVOKE sobre bases donde 0068 ya estaba aplicada antes de ese cambio,
-- porque el event trigger `pgrst_ddl_watch` de Supabase concede `arwdDxtm` a
-- `authenticated` en cada tabla nueva de `public`. Idempotente y puramente
-- restrictivo: la aplicación solo usa SELECT/INSERT/UPDATE bajo RLS.

REVOKE DELETE, TRIGGER, REFERENCES ON public.compliance_attestations FROM authenticated;
