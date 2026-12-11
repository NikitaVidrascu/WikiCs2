import { createHash } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync, gunzipSync } from "node:zlib";

export const SOURCES = Object.freeze({
  steam: "https://prices.csgotrader.app/latest/steam.json",
  rates: "https://prices.csgotrader.app/latest/exchange_rates.json"
});
const PERIODS = ["last_24h", "last_7d", "last_30d", "last_90d", "last_ever"];
const MAX_BYTES = 32 * 1024 * 1024;
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const positive = value => typeof value === "number" && Number.isFinite(value) && value > 0;
const digest = value => createHash("sha256").update(value).digest("hex");
const sortEntries = object => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));

export function validatePagesSource(pages, expectedBranch) {
  // GET /pages puede omitir build_type; la fuente de publicación está en source.
  const source = pages?.source;
  if (!expectedBranch || source?.branch !== expectedBranch || source?.path !== "/") {
    const actual = JSON.stringify({ branch: source?.branch ?? null, path: source?.path ?? null });
    throw new Error(`GitHub Pages publica desde ${actual}; se esperaba ${expectedBranch || "la rama predeterminada"} y /(root). Consulta README.md.`);
  }
  return { branch: source.branch, path: source.path };
}

export function parseSnapshot(source) {
  const match = source.match(/(?:^|\n)const WikiSteamPriceSnapshot = (\{[\s\S]*\});\s*$/);
  if (!match) throw new Error("No se reconoce la copia de precios existente.");
  const metadata = JSON.parse(match[1]);
  if (metadata.encoding !== "gzip-base64" || metadata.currency !== "EUR" || typeof metadata.payload !== "string") {
    throw new Error("La copia existente tiene un formato incompatible.");
  }
  const data = JSON.parse(gunzipSync(Buffer.from(metadata.payload, "base64"), { maxOutputLength: MAX_BYTES }));
  if (!isObject(data.prices) || !Object.keys(data.prices).length || !isObject(data.identities)) {
    throw new Error("La copia existente no contiene precios e identidades válidos.");
  }
  return { metadata, data };
}

function sourceDate(value, label, previous, now) {
  const time = Date.parse(value);
  if (!Number.isFinite(time)) throw new Error(`${label}: falta una fecha Last-Modified válida.`);
  if (time > now.getTime() + 10 * 60 * 1000) throw new Error(`${label}: la fecha está en el futuro.`);
  if (now.getTime() - time > 7 * 24 * 60 * 60 * 1000) throw new Error(`${label}: la fuente lleva más de siete días sin actualizarse.`);
  const previousTime = Date.parse(previous);
  if (!Number.isFinite(previousTime)) throw new Error(`${label}: la copia anterior no tiene una fecha válida.`);
  if (time < previousTime) throw new Error(`${label}: la respuesta es anterior a la copia guardada.`);
  return new Date(time).toISOString().replace(".000Z", "Z");
}

export function buildSnapshot(previousSource, steam, rates, { steamModified, ratesModified, now = new Date() }) {
  const { metadata: previous, data } = parseSnapshot(previousSource);
  if (!isObject(steam) || !isObject(rates)) throw new Error("La fuente no contiene un catálogo JSON válido.");
  if (rates.USD !== 1 || !positive(rates.EUR) || rates.EUR < 0.1 || rates.EUR > 10) {
    throw new Error("El cambio USD/EUR no es válido.");
  }
  const updated = sourceDate(steamModified, "Steam", previous.updated, now);
  const ratesUpdated = sourceDate(ratesModified, "Divisas", previous.ratesUpdated, now);
  const prices = {};
  for (const [name, values] of Object.entries(steam)) {
    if (!name || name.length > 500 || !isObject(values)) continue;
    const period = PERIODS.findIndex(key => positive(values[key]));
    if (period === -1) continue;
    const amount = Math.round(values[PERIODS[period]] * rates.EUR * 1e6) / 1e6;
    if (positive(amount)) Object.defineProperty(prices, name, { value: [amount, period], enumerable: true });
  }
  const count = Object.keys(prices).length;
  const previousNames = Object.keys(data.prices);
  const retained = previousNames.filter(name => Object.hasOwn(prices, name)).length;
  if (count < 10000 || retained < previousNames.length * 0.8) {
    throw new Error(`Catálogo incompleto: ${count} precios; se conserva el ${Math.round(retained / previousNames.length * 100)} % de las referencias anteriores.`);
  }
  const payload = JSON.stringify({ prices: sortEntries(prices), identities: sortEntries(data.identities) });
  const metadata = {
    updated, currency: "EUR", originalCurrency: "USD", eurRate: rates.EUR, ratesUpdated,
    source: SOURCES.steam, ratesSource: SOURCES.rates, encoding: "gzip-base64",
    payload: gzipSync(payload, { level: 9 }).toString("base64")
  };
  const source = `/* Referencias públicas de ventas de Steam. Datos: CSGO Trader.
   Instantánea: ${updated}. Conversión USD/EUR: ${ratesUpdated}.
   Generado por scripts/actualizar-precios.mjs. No editar los datos a mano. */
"use strict";
const WikiSteamPriceSnapshot = ${JSON.stringify(metadata)};\n`;
  return { source, count, updated, ratesUpdated };
}

export function updateIndex(index, snapshot) {
  const pattern = /(<script\b[^>]*\bsrc=["']precios-steam\.js\?v=)[^"']+(["'][^>]*><\/script>)/g;
  if ([...index.matchAll(pattern)].length !== 1) throw new Error("index.html debe cargar exactamente una copia de precios-steam.js.");
  return index.replace(pattern, (_, prefix, suffix) => prefix + digest(snapshot).slice(0, 12) + suffix);
}

export async function fetchSource(url, { fetchImpl = fetch, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)) } = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let response;
    try {
      response = await fetchImpl(url, {
        headers: { Accept: "application/json", "User-Agent": "WikiCs2-price-update/1.0 (https://github.com/NikitaVidrascu/WikiCs2)" },
        signal: AbortSignal.timeout(35000), redirect: "error"
      });
    } catch (error) {
      if (attempt === 2) throw new Error(`No se puede descargar ${url}: ${error.message}`);
      await sleep(1000 * (attempt + 1));
      continue;
    }
    if (!response.ok) {
      const error = new Error(`La fuente ${url} respondió HTTP ${response.status}.`);
      await response.body?.cancel();
      if (attempt === 2 || (response.status !== 429 && response.status < 500)) throw error;
      await sleep(1000 * (attempt + 1));
      continue;
    }
    if (Number(response.headers.get("content-length")) > MAX_BYTES) throw new Error("La respuesta de precios es demasiado grande.");
    const raw = await response.text();
    if (Buffer.byteLength(raw) > MAX_BYTES) throw new Error("La respuesta de precios es demasiado grande.");
    return { data: JSON.parse(raw), modified: response.headers.get("last-modified") };
  }
}

export async function updatePrices({ root = resolve(dirname(fileURLToPath(import.meta.url)), ".."), check = false, fetchImpl, sleep, now = new Date() } = {}) {
  const snapshotPath = join(root, "precios-steam.js");
  const indexPath = join(root, "index.html");
  const [previous, index] = await Promise.all([readFile(snapshotPath, "utf8"), readFile(indexPath, "utf8")]);
  parseSnapshot(previous);
  updateIndex(index, previous);
  const [steam, rates] = await Promise.all([
    fetchSource(SOURCES.steam, { fetchImpl, sleep }), fetchSource(SOURCES.rates, { fetchImpl, sleep })
  ]);
  const next = buildSnapshot(previous, steam.data, rates.data, { steamModified: steam.modified, ratesModified: rates.modified, now });
  const nextIndex = updateIndex(index, next.source);
  const changed = previous !== next.source || index !== nextIndex;
  if (changed && !check) {
    const temporarySnapshot = `${snapshotPath}.tmp-${process.pid}`;
    const temporaryIndex = `${indexPath}.tmp-${process.pid}`;
    try {
      await Promise.all([writeFile(temporarySnapshot, next.source), writeFile(temporaryIndex, nextIndex)]);
      await rename(temporarySnapshot, snapshotPath);
      try {
        await rename(temporaryIndex, indexPath);
      } catch (error) {
        await writeFile(snapshotPath, previous);
        throw error;
      }
    } finally {
      await Promise.all([rm(temporarySnapshot, { force: true }), rm(temporaryIndex, { force: true })]);
    }
  }
  return { changed, count: next.count, updated: next.updated, ratesUpdated: next.ratesUpdated, check };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.some(arg => arg !== "--check")) throw new Error("Uso: node scripts/actualizar-precios.mjs [--check]");
    const result = await updatePrices({ check: args.includes("--check") });
    console.log(JSON.stringify(result));
  } catch (error) {
    console.error(`No se han actualizado los precios: ${error.message}`);
    process.exitCode = 1;
  }
}
