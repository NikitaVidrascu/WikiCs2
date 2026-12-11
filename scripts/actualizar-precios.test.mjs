import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import vm from "node:vm";
import { gzipSync } from "node:zlib";
import { buildSnapshot, fetchSource, parseSnapshot, SOURCES, updateIndex, updatePrices, validatePagesSource } from "./actualizar-precios.mjs";

const now = new Date("2026-12-10T16:00:00Z");
const dates = { steamModified: "Thu, 10 Dec 2026 13:45:05 GMT", ratesModified: "Thu, 10 Dec 2026 13:32:47 GMT", now };
const rates = { USD: 1, EUR: 0.92 };
const steam = Object.fromEntries(Array.from({ length: 12500 }, (_, i) => [`Item ${i}`, { last_24h: 2 }]));
const identities = { "agent-1": "Sir Bloody Miami Darryl | The Professionals", "not-marketable": null };
const oldPayload = { prices: Object.fromEntries(Object.keys(steam).map(name => [name, [1, 0]])), identities };
const previous = '"use strict";\nconst WikiSteamPriceSnapshot = ' + JSON.stringify({
  encoding: "gzip-base64", currency: "EUR", updated: "2026-12-09T16:45:05Z", ratesUpdated: "2026-12-09T15:50:46Z",
  payload: gzipSync(JSON.stringify(oldPayload)).toString("base64")
}) + ";\n";
const index = '<script defer src="precios-steam.js?v=old"></script>\n<script src="script.js?v=keep"></script>\n';
const response = (data, modified, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Last-Modified": modified } });
const fakeFetch = async url => url === SOURCES.steam ? response(steam, dates.steamModified) : response(rates, dates.ratesModified);

test("acepta la respuesta de Pages con main y raíz aunque falte build_type", () => {
  // El ejemplo oficial de GET /pages contiene source y no incluye build_type.
  const pages = { status: "built", html_url: "https://nikitavidrascu.github.io/WikiCs2/", source: { branch: "main", path: "/" }, public: true };
  assert.deepEqual(validatePagesSource(pages, "main"), { branch: "main", path: "/" });
  assert.deepEqual(validatePagesSource({ ...pages, build_type: "legacy" }, "main"), { branch: "main", path: "/" });
});

test("Pages sigue rechazando ramas o carpetas diferentes y explica la fuente recibida", () => {
  for (const pages of [null, {}, { source: { branch: "precios-steam-buff-market", path: "/" } }, { source: { branch: "main", path: "/docs" } }]) {
    assert.throws(() => validatePagesSource(pages, "main"), /GitHub Pages publica desde .*se esperaba main/);
  }
  assert.throws(() => validatePagesSource({ source: { branch: "main", path: "/" } }, ""), /rama predeterminada/);
});

test("convierte a euros, respeta cada variante y elige el periodo válido más reciente", () => {
  const variants = {
    ...steam,
    "AK-47 | Redline (Field-Tested)": { last_24h: 5, last_7d: 2 },
    "StatTrak™ AK-47 | Redline (Field-Tested)": { last_24h: 0, last_7d: 10 },
    "Souvenir AWP | Dragon Lore (Factory New)": { last_24h: -1, last_7d: "2", last_30d: 20 },
    "Sticker | Example": { last_90d: 1.23456789 },
    "Charm | Example": { last_ever: 50 },
    "No price": { last_24h: null },
    "Non finite": { last_24h: Infinity }
  };
  const result = buildSnapshot(previous, variants, rates, dates);
  const parsed = parseSnapshot(result.source);
  assert.deepEqual(parsed.data.prices["AK-47 | Redline (Field-Tested)"], [4.6, 0]);
  assert.deepEqual(parsed.data.prices["StatTrak™ AK-47 | Redline (Field-Tested)"], [9.2, 1]);
  assert.deepEqual(parsed.data.prices["Souvenir AWP | Dragon Lore (Factory New)"], [18.4, 2]);
  assert.deepEqual(parsed.data.prices["Sticker | Example"], [1.135802, 3]);
  assert.deepEqual(parsed.data.prices["Charm | Example"], [46, 4]);
  assert.equal(Object.hasOwn(parsed.data.prices, "No price"), false);
  assert.equal(Object.hasOwn(parsed.data.prices, "Non finite"), false);
  assert.deepEqual(parsed.data.identities, identities);
  assert.equal(parsed.metadata.updated, "2026-12-10T13:45:05Z");
  assert.equal(parsed.metadata.ratesUpdated, "2026-12-10T13:32:47Z");
  assert.equal(parsed.metadata.eurRate, 0.92);
  const context = vm.createContext({});
  vm.runInContext(result.source, context);
  assert.equal(vm.runInContext("WikiSteamPriceSnapshot.currency", context), "EUR");
});

test("la salida es reproducible, incluso si cambia el orden del JSON de origen", () => {
  const first = buildSnapshot(previous, steam, rates, dates);
  const second = buildSnapshot(first.source, Object.fromEntries(Object.entries(steam).reverse()), rates, dates);
  assert.equal(second.source, first.source);
  const changedIndex = updateIndex(index, first.source);
  assert.match(changedIndex, /precios-steam\.js\?v=[a-f0-9]{12}/);
  assert.match(changedIndex, /script\.js\?v=keep/);
  assert.equal(updateIndex(changedIndex, first.source), changedIndex);
});

test("rechaza catálogos vacíos, parciales o con demasiadas referencias sustituidas", () => {
  assert.throws(() => buildSnapshot(previous, {}, rates, dates), /incompleto/);
  const partial = Object.fromEntries(Object.entries(steam).slice(0, 9999));
  assert.throws(() => buildSnapshot(previous, partial, rates, dates), /incompleto/);
  const replaced = Object.fromEntries(Object.entries(steam).map(([name, value], i) => [i < 3000 ? name + " replaced" : name, value]));
  assert.throws(() => buildSnapshot(previous, replaced, rates, dates), /incompleto/);
});

test("rechaza divisas incorrectas y fechas antiguas, futuras o ausentes", () => {
  for (const bad of [null, [], { EUR: 0.9 }, { USD: 1, EUR: 0 }, { USD: 1, EUR: "0.9" }, { USD: 1, EUR: Infinity }, { USD: 1, EUR: 50 }]) {
    assert.throws(() => buildSnapshot(previous, steam, bad, dates), /JSON válido|USD\/EUR/);
  }
  for (const overrides of [
    { steamModified: null }, { ratesModified: "invalid" },
    { steamModified: "2026-12-09T12:00:00Z" }, { ratesModified: "2026-12-09T12:00:00Z" },
    { steamModified: "2026-12-11T00:00:00Z" }, { now: new Date("2026-12-20T00:00:00Z") }
  ]) assert.throws(() => buildSnapshot(previous, steam, rates, { ...dates, ...overrides }), /fecha|anterior|siete días/);
});

test("no ejecuta código de la copia anterior y exige un único script de precios", () => {
  assert.throws(() => parseSnapshot(previous + "globalThis.hacked = true;"), /copia de precios/);
  assert.throws(() => updateIndex("<p>Sin precios</p>", previous), /exactamente una/);
  assert.throws(() => updateIndex(index + index, previous), /exactamente una/);
});

test("reintenta fallos transitorios sin reintentar un bloqueo HTTP o datos inválidos", async () => {
  let calls = 0;
  const sleeps = [];
  const result = await fetchSource(SOURCES.rates, {
    fetchImpl: async () => {
      calls++;
      if (calls === 1) throw new Error("network");
      return calls === 2 ? response({}, dates.ratesModified, 503) : response(rates, dates.ratesModified);
    }, sleep: async ms => sleeps.push(ms)
  });
  assert.deepEqual(result.data, rates);
  assert.equal(calls, 3);
  assert.deepEqual(sleeps, [1000, 2000]);
  calls = 0;
  await assert.rejects(fetchSource(SOURCES.rates, {
    fetchImpl: async () => { calls++; return response({}, "", 403); }, sleep: async () => {}
  }), /HTTP 403/);
  assert.equal(calls, 1);
  await assert.rejects(fetchSource(SOURCES.rates, { fetchImpl: async () => new Response("<html>error</html>") }), SyntaxError);
});

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "wikics2-precios-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await Promise.all([writeFile(join(root, "precios-steam.js"), previous), writeFile(join(root, "index.html"), index)]);
  return root;
}

async function assertUnchanged(root) {
  assert.equal(await readFile(join(root, "precios-steam.js"), "utf8"), previous);
  assert.equal(await readFile(join(root, "index.html"), "utf8"), index);
  assert.deepEqual((await readdir(root)).sort(), ["index.html", "precios-steam.js"]);
}

test("una descarga fallida conserva intactos los dos archivos", async t => {
  const root = await fixture(t);
  await assert.rejects(updatePrices({ root, now, sleep: async () => {}, fetchImpl: async () => { throw new Error("offline"); } }), /descargar/);
  await assertUnchanged(root);
});

test("una respuesta parcial o inválida conserva intactos los dos archivos", async t => {
  const root = await fixture(t);
  await assert.rejects(updatePrices({ root, now, fetchImpl: async url => url === SOURCES.steam ? response({}, dates.steamModified) : response(rates, dates.ratesModified) }), /incompleto/);
  await assertUnchanged(root);
  await assert.rejects(updatePrices({ root, now, fetchImpl: async () => new Response("not json") }), SyntaxError);
  await assertUnchanged(root);
});

test("comprueba sin escribir y solo modifica los archivos cuando hay datos nuevos", async t => {
  const root = await fixture(t);
  const checked = await updatePrices({ root, now, check: true, fetchImpl: fakeFetch });
  assert.equal(checked.changed, true);
  await assertUnchanged(root);
  const first = await updatePrices({ root, now, fetchImpl: fakeFetch });
  assert.equal(first.changed, true);
  const snapshot = await readFile(join(root, "precios-steam.js"), "utf8");
  assert.equal(await readFile(join(root, "index.html"), "utf8"), updateIndex(index, snapshot));
  assert.deepEqual(parseSnapshot(snapshot).data.identities, identities);
  const second = await updatePrices({ root, now, fetchImpl: fakeFetch });
  assert.equal(second.changed, false);
  assert.deepEqual((await readdir(root)).sort(), ["index.html", "precios-steam.js"]);
});
