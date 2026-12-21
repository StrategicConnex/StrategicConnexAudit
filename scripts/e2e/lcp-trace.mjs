// lcp-trace.mjs - Traza temporal TTFB→LCP con Long Animation Frames (TD-26).
//
// Complemento de `lcp-diag.mjs` (gate G-1) y `lcp-profile.mjs` (coste CPU por
// función con sampling profiler, que infla el reloj). Este script no perfila:
// usa la API nativa `long-animation-frame` (LoAF) para registrar qué scripts y
// qué trabajo de render/estilo ocurrieron entre el TTFB y el LCP, con marcas de
// tiempo reales y sin overhead de muestreo. También recoge las métricas
// acumuladas del renderer vía CDP (`Performance.getMetrics`).
//
// Uso: LCP_PROFILE=mobile LCP_RUNS=10 node scripts/e2e/lcp-trace.mjs
// Salida: JSON por stdout. Las filas de RUM van marcadas `synthetic` (TD-25).
import fs from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.AUDIT_BASE_URL || "https://scaudit.vercel.app";
const RUNS = Number(process.env.LCP_RUNS || 10);
const PROFILE = (process.env.LCP_PROFILE || "mobile").toLowerCase() === "mobile" ? "mobile" : "desktop";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])
);
const SUPA = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const EMAIL = env.TEST_AUTH_EMAIL || "smoke-test@strategicconnex.test";
const PASS = env.TEST_AUTH_PASSWORD || "Smoke2026!Playwright";
const HOST = new URL(BASE).hostname;

const authRes = await fetch(`${SUPA}/auth/v1/token?grant_type=password`, {
  method: "POST",
  headers: { "Content-Type": "application/json", apikey: KEY },
  body: JSON.stringify({ email: EMAIL, password: PASS }),
});
const auth = await authRes.json();
if (!auth.access_token) throw new Error("Auth failed: " + JSON.stringify(auth).slice(0, 300));
const ref = new URL(SUPA).hostname.split(".")[0];
const cookieName = `sb-${ref}-auth-token`;
const cookieValue = "base64-" + Buffer.from(JSON.stringify({
  access_token: auth.access_token,
  token_type: auth.token_type || "bearer",
  expires_at: auth.expires_at,
  expires_in: auth.expires_in,
  refresh_token: auth.refresh_token,
  user: auth.user,
})).toString("base64url");

const OBSERVERS = `
  window.__t = { paints: [], lcp: null, longTasks: [], loaf: [], loafError: null, fontsDone: null };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__t.paints.push({ name: e.name, t: Math.round(e.startTime) });
  }).observe({ type: "paint", buffered: true });
  new PerformanceObserver((l) => {
    const e = l.getEntries().at(-1);
    const el = e && e.element;
    window.__t.lcp = e ? {
      t: Math.round(e.startTime),
      size: e.size,
      url: e.url || null,
      tag: el ? el.tagName : null,
      cls: el ? String(el.className).slice(0, 120) : null,
      text: el ? String(el.textContent || "").slice(0, 80) : null,
    } : null;
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__t.longTasks.push({
      t: Math.round(e.startTime), dur: Math.round(e.duration),
    });
  }).observe({ type: "longtask", buffered: true });
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        window.__t.loaf.push({
          start: Math.round(e.startTime),
          dur: Math.round(e.duration),
          renderStart: e.renderStart ? Math.round(e.renderStart) : null,
          styleStart: e.styleAndLayoutStart ? Math.round(e.styleAndLayoutStart) : null,
          blocking: Math.round(e.blockingDuration || 0),
          scripts: (e.scripts || []).map((s) => ({
            start: Math.round(s.startTime),
            dur: Math.round(s.duration),
            style: Math.round(s.forcedStyleAndLayoutDuration || 0),
            invoker: s.invoker || null,
            invokerType: s.invokerType || null,
            fn: s.sourceFunctionName || null,
            url: s.sourceURL ? String(s.sourceURL).split("/").pop().slice(0, 80) : null,
            pos: s.sourceCharPosition ?? null,
            pause: Math.round(s.pauseDuration || 0),
          })),
        });
      }
    }).observe({ type: "long-animation-frame", buffered: true });
  } catch (err) {
    window.__t.loafError = String(err);
  }
  document.fonts.ready.then(() => {
    window.__t.fontsDone = Math.round(performance.now());
  });
`;

const SYNTHETIC_INIT = `window.__scauditSynthetic = true; window.__scauditSyntheticProfile = ${JSON.stringify(PROFILE)};`;

const browser = await chromium.launch({ channel: "chrome" });
const runs = [];
for (let i = 0; i < RUNS; i++) {
  const ctx = await browser.newContext();
  await ctx.addCookies([
    { name: cookieName, value: cookieValue, domain: HOST, path: "/" },
    { name: "disclaimer_accepted", value: "true", domain: HOST, path: "/" },
  ]);
  await ctx.addInitScript(OBSERVERS);
  await ctx.addInitScript(SYNTHETIC_INIT);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Performance.enable");
  if (PROFILE === "mobile") {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await page.setViewportSize({ width: 412, height: 915 });
  }
  const tNav = performance.now();
  await page.goto(`${BASE}/`, { waitUntil: "load", timeout: 60_000 });
  const navWallMs = Math.round(performance.now() - tNav);
  await page.waitForTimeout(4_000);
  const data = await page.evaluate(() => ({
    ...window.__t,
    nav: (() => {
      const n = performance.getEntriesByType("navigation")[0];
      return n ? {
        ttfb: Math.round(n.responseStart),
        requestStart: Math.round(n.requestStart),
        responseEnd: Math.round(n.responseEnd),
        domContentLoaded: Math.round(n.domContentLoadedEventEnd),
        loadEvent: Math.round(n.loadEventEnd),
        transferSize: n.transferSize,
      } : null;
    })(),
    resources: performance.getEntriesByType("resource").map((r) => ({
      file: r.name.split("/").pop().slice(0, 60),
      kind: /\\.woff2?/.test(r.name) ? "font" : /\\.css/.test(r.name) ? "css"
        : /\\.js/.test(r.name) ? "js" : r.initiatorType || "other",
      start: Math.round(r.startTime),
      dns: Math.round(r.domainLookupEnd - r.domainLookupStart),
      connect: Math.round(r.connectEnd - r.connectStart),
      wait: Math.round(r.responseStart - r.requestStart),
      download: Math.round(r.responseEnd - r.responseStart),
      end: Math.round(r.responseEnd),
      size: r.transferSize || 0,
    })),
  }));
  const metrics = await cdp.send("Performance.getMetrics");
  const metricMap = Object.fromEntries(metrics.metrics.map((m) => [m.name, m.value]));
  const fcp = data.paints.find((p) => p.name === "first-contentful-paint")?.t ?? null;
  const lcpT = data.lcp?.t ?? null;
  runs.push({
    run: i + 1,
    navWallMs,
    fcp,
    lcp: data.lcp,
    fontsDone: data.fontsDone,
    nav: data.nav,
    loafError: data.loafError,
    loaf: data.loaf,
    loafBeforeLcp: data.loaf.filter((e) => lcpT !== null && e.start < lcpT),
    longTasksBeforeLcp: data.longTasks.filter((t) => lcpT !== null && t.t < lcpT),
    resources: data.resources,
    renderer: {
      TaskDuration: Math.round((metricMap.TaskDuration || 0) * 1000),
      ScriptDuration: Math.round((metricMap.ScriptDuration || 0) * 1000),
      LayoutDuration: Math.round((metricMap.LayoutDuration || 0) * 1000),
      RecalcStyleDuration: Math.round((metricMap.RecalcStyleDuration || 0) * 1000),
      LayoutCount: metricMap.LayoutCount ?? null,
      RecalcStyleCount: metricMap.RecalcStyleCount ?? null,
    },
  });
  await ctx.close();
}
await browser.close();

const lcps = runs.map((r) => r.lcp?.t).filter((v) => typeof v === "number");
const sorted = [...lcps].sort((a, b) => a - b);
const p75 = sorted.length ? sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.75) - 1)] : null;
console.log(JSON.stringify({
  base: BASE,
  at: new Date().toISOString(),
  profile: PROFILE,
  runs: runs.length,
  lcp: { values: lcps, min: sorted[0] ?? null, p50: sorted[Math.floor((sorted.length - 1) / 2)] ?? null, p75 },
  data: runs,
}, null, 2));
