/**
 * TD-21 - Higiene de particiones de `uptime_logs`.
 *
 * La migración `2026-10-21_partition_uptime_logs.sql` crea la tabla
 * particionada RANGE(checked_at) y pre-crea las particiones sep-2026 .. feb-2027.
 * En PG16 el routing ocurre ANTES de los triggers BEFORE INSERT del parent, así
 * que un insert fuera de rango falla cerrado con 23514: la pre-creación es la
 * única cobertura. Este módulo mantiene ese horizonte sin crear un cron nuevo
 * (presupuesto de schedules 10/10): lo invoca `cleanup-old-logs` en cada tick.
 *
 * Reglas:
 *  - Asegura las particiones del mes actual (N, auto-reparación idempotente) y
 *    de los dos meses siguientes (N+1 y N+2) en UTC.
 *  - Elimina (DROP TABLE) las particiones cuyo rango termina en o antes de
 *    `inicio del mes actual - 13 meses`. El DROP sólo se aplica a hijos reales
 *    de `uptime_logs` cuyo nombre encaja con `uptime_logs_YYYY_MM`.
 *  - Todo es idempotente (`CREATE TABLE IF NOT EXISTS` / `DROP TABLE IF EXISTS`).
 */

export type YearMonth = { year: number; month: number }; // month: 1-12

const PARTITION_PREFIX = "uptime_logs_";
const PARTITION_NAME_RE = /^uptime_logs_(\d{4})_(\d{2})$/;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** Normaliza (year, month) tras sumar un delta de meses (mes 1-12). */
export function addMonths(ym: YearMonth, delta: number): YearMonth {
  const zeroBased = ym.year * 12 + (ym.month - 1) + delta;
  const year = Math.floor(zeroBased / 12);
  const month = (zeroBased % 12) + 1;
  return { year, month };
}

/** Año/mes UTC de una fecha. */
export function yearMonthUtc(date: Date): YearMonth {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

/** Nombre de partición: `uptime_logs_YYYY_MM`. */
export function partitionName(ym: YearMonth): string {
  return `${PARTITION_PREFIX}${ym.year}_${pad2(ym.month)}`;
}

/** Inicio del mes en UTC como literal ISO (determinista en cualquier sesión). */
export function monthStartIso(ym: YearMonth): string {
  return `${ym.year}-${pad2(ym.month)}-01T00:00:00.000Z`;
}

/** Especificación de partición mensual (rango [from, to) en UTC). */
export function partitionSpec(ym: YearMonth): {
  name: string;
  from: string;
  to: string;
} {
  return {
    name: partitionName(ym),
    from: monthStartIso(ym),
    to: monthStartIso(addMonths(ym, 1)),
  };
}

/** Meses que el tick debe asegurar: N (auto-reparación), N+1 y N+2. */
export function ensurePartitionMonths(now: Date): YearMonth[] {
  const current = yearMonthUtc(now);
  return [
    current,
    addMonths(current, 1),
    addMonths(current, 2),
  ];
}

/**
 * Corte de retención: inicio del mes actual menos 13 meses. Una partición
 * expira cuando su fin (inicio del mes siguiente) es <= este corte.
 */
export function retentionCutoffMonth(now: Date): YearMonth {
  return addMonths(yearMonthUtc(now), -13);
}

/** Mes (year, month) a partir del nombre de partición, o null si no encaja. */
export function partitionMonthFromName(name: string): YearMonth | null {
  const m = PARTITION_NAME_RE.exec(name);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

/** Compara dos YearMonth: negativo si a < b, 0 si igual, positivo si a > b. */
function compareYearMonth(a: YearMonth, b: YearMonth): number {
  if (a.year !== b.year) return a.year - b.year;
  return a.month - b.month;
}

/**
 * Nombres de particiones existentes que deben eliminarse por antigüedad.
 * Ignora cualquier nombre que no sea un hijo con formato `uptime_logs_YYYY_MM`.
 */
export function selectExpiredPartitions(existingNames: string[], now: Date): string[] {
  const cutoff = retentionCutoffMonth(now);
  const expired: string[] = [];
  for (const name of existingNames) {
    const ym = partitionMonthFromName(name);
    if (!ym) continue;
    // La partición cubre [inicio(ym), inicio(ym + 1)); expira si fin <= corte.
    const end = addMonths(ym, 1);
    if (compareYearMonth(end, cutoff) <= 0) expired.push(name);
  }
  return expired.sort();
}

/** SQL idempotente para crear la partición mensual. */
export function createPartitionSql(ym: YearMonth): string {
  const { name, from, to } = partitionSpec(ym);
  return (
    `CREATE TABLE IF NOT EXISTS ${name} PARTITION OF uptime_logs ` +
    `FOR VALUES FROM ('${from}') TO ('${to}')`
  );
}

/** SQL para borrar una partición. Valida el nombre antes de interpolar. */
export function dropPartitionSql(name: string): string {
  if (!PARTITION_NAME_RE.test(name)) {
    throw new Error(`Nombre de partición no válido: ${name}`);
  }
  return `DROP TABLE IF EXISTS ${name}`;
}

export const LIST_PARTITIONS_SQL = `
  SELECT c.relname AS relname
  FROM pg_inherits i
  JOIN pg_class c ON c.oid = i.inhrelid
  WHERE i.inhparent = to_regclass('uptime_logs')
`;

/** Ejecutor mínimo: devuelve las filas de un statement SQL. */
export type PartitionExecutor = (
  sqlText: string,
) => Promise<Array<Record<string, unknown>>>;

export interface PartitionHygieneResult {
  ensured: string[];
  dropped: string[];
}

/**
 * Aplica la higiene completa usando un ejecutor inyectable (BD real en la
 * task, PGlite en tests). Lanza si falla cualquier statement: el tick de
 * cleanup reintenta (maxAttempts 3) y no continúa con la purga a medias.
 */
export async function runUptimePartitionHygiene(
  execute: PartitionExecutor,
  now: Date = new Date(),
): Promise<PartitionHygieneResult> {
  const existingRows = await execute(LIST_PARTITIONS_SQL);
  const existingNames = existingRows.map((r) => String(r.relname ?? ""));

  const ensured: string[] = [];
  for (const ym of ensurePartitionMonths(now)) {
    await execute(createPartitionSql(ym));
    ensured.push(partitionName(ym));
  }

  const dropped = selectExpiredPartitions(existingNames, now);
  for (const name of dropped) {
    await execute(dropPartitionSql(name));
  }

  return { ensured, dropped };
}
