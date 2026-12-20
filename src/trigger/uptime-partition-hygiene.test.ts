import { describe, expect, it } from "vitest";
import {
  addMonths,
  createPartitionSql,
  dropPartitionSql,
  ensurePartitionMonths,
  LIST_PARTITIONS_SQL,
  monthStartIso,
  partitionMonthFromName,
  partitionName,
  partitionSpec,
  retentionCutoffMonth,
  runUptimePartitionHygiene,
  selectExpiredPartitions,
  yearMonthUtc,
} from "./uptime-partition-hygiene";

describe("uptime-partition-hygiene (TD-21)", () => {
  it("addMonths cruza años correctamente", () => {
    expect(addMonths({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(addMonths({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
    expect(addMonths({ year: 2026, month: 12 }, -13)).toEqual({ year: 2025, month: 11 });
  });

  it("ensurePartitionMonths asegura N, N+1 y N+2 en UTC", () => {
    const now = new Date("2026-12-20T23:30:00-05:00"); // 2026-12-21T04:30Z
    expect(ensurePartitionMonths(now)).toEqual([
      { year: 2026, month: 12 },
      { year: 2027, month: 1 },
      { year: 2027, month: 2 },
    ]);
    expect(ensurePartitionMonths(new Date("2026-12-31T23:59:59Z"))).toEqual([
      { year: 2026, month: 12 },
      { year: 2027, month: 1 },
      { year: 2027, month: 2 },
    ]);
  });

  it("partitionSpec genera nombre y rango mensual UTC determinista", () => {
    expect(partitionSpec({ year: 2027, month: 1 })).toEqual({
      name: "uptime_logs_2027_01",
      from: "2027-01-01T00:00:00.000Z",
      to: "2027-02-01T00:00:00.000Z",
    });
    expect(partitionSpec({ year: 2026, month: 12 }).to).toBe(monthStartIso({ year: 2027, month: 1 }));
    expect(partitionName({ year: 2026, month: 9 })).toBe("uptime_logs_2026_09");
  });

  it("retentionCutoffMonth es el inicio del mes actual menos 13 meses", () => {
    expect(retentionCutoffMonth(new Date("2026-12-20T12:00:00Z"))).toEqual({
      year: 2025,
      month: 11,
    });
    expect(yearMonthUtc(new Date("2027-02-01T00:00:00Z"))).toEqual({
      year: 2027,
      month: 2,
    });
  });

  it("selectExpiredPartitions sólo devuelve hijos con formato y fin <= corte", () => {
    const now = new Date("2026-12-20T12:00:00Z"); // corte 2025-11-01
    const existing = [
      "uptime_logs_2025_09", // fin 2025-10-01 <= corte -> expira
      "uptime_logs_2025_10", // fin 2025-11-01 <= corte -> expira
      "uptime_logs_2025_11", // fin 2025-12-01 > corte -> se conserva
      "uptime_logs_2026_12",
      "uptime_logs_2027_02",
      "otra_tabla_2025_01", // no encaja -> se ignora
      "uptime_logs_2025_13", // mes inválido -> se ignora
    ];
    expect(selectExpiredPartitions(existing, now)).toEqual([
      "uptime_logs_2025_09",
      "uptime_logs_2025_10",
    ]);
  });

  it("partitionMonthFromName valida formato y mes", () => {
    expect(partitionMonthFromName("uptime_logs_2027_02")).toEqual({ year: 2027, month: 2 });
    expect(partitionMonthFromName("uptime_logs_2027_00")).toBeNull();
    expect(partitionMonthFromName("uptime_logs_legacy")).toBeNull();
    expect(partitionMonthFromName("users")).toBeNull();
  });

  it("createPartitionSql es idempotente y con rango UTC", () => {
    const sql = createPartitionSql({ year: 2027, month: 3 });
    expect(sql).toBe(
      "CREATE TABLE IF NOT EXISTS uptime_logs_2027_03 PARTITION OF uptime_logs " +
        "FOR VALUES FROM ('2027-03-01T00:00:00.000Z') TO ('2027-04-01T00:00:00.000Z')",
    );
  });

  it("dropPartitionSql rechaza identificadores fuera de patrón", () => {
    expect(dropPartitionSql("uptime_logs_2025_10")).toBe(
      "DROP TABLE IF EXISTS uptime_logs_2025_10",
    );
    expect(() => dropPartitionSql("users; DROP TABLE users")).toThrow(/no válido/);
    expect(() => dropPartitionSql("uptime_logs_legacy")).toThrow(/no válido/);
  });

  it("runUptimePartitionHygiene orquesta listado, creates y drops en orden", async () => {
    const calls: string[] = [];
    const execute = async (text: string) => {
      calls.push(text);
      if (text === LIST_PARTITIONS_SQL) {
        return [{ relname: "uptime_logs_2025_01" }, { relname: "uptime_logs_2026_12" }];
      }
      return [];
    };
    const res = await runUptimePartitionHygiene(execute, new Date("2026-12-20T12:00:00Z"));
    expect(res.ensured).toEqual([
      "uptime_logs_2026_12",
      "uptime_logs_2027_01",
      "uptime_logs_2027_02",
    ]);
    expect(res.dropped).toEqual(["uptime_logs_2025_01"]);
    expect(calls[0]).toBe(LIST_PARTITIONS_SQL);
    expect(calls).toContain("DROP TABLE IF EXISTS uptime_logs_2025_01");
    expect(calls.filter((c) => c.startsWith("CREATE TABLE IF NOT EXISTS"))).toHaveLength(3);
  });
});
