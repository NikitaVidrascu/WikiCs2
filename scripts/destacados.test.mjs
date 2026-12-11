import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import vm from "node:vm";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = readFileSync(resolve(root, "competitivo-datos.js"), "utf8") + "\n" +
  readFileSync(resolve(root, "competitivo.js"), "utf8") + "\n" + readFileSync(resolve(root, "script.js"), "utf8");
const start = source.lastIndexOf("  seedContentRegistry();\n  loadArticles();\n  render();");
assert.ok(start > 0);
const prefix = "ipm.cs2.v1.articulo.";

class Storage {
  items = new Map();
  failWrites = false;
  getItem(key) { return this.items.get(key) ?? null; }
  setItem(key, value) { if (this.failWrites) throw new Error("quota"); this.items.set(key, String(value)); }
  key(index) { return [...this.items.keys()][index] ?? null; }
  get length() { return this.items.size; }
}

function app(localStorage = new Storage()) {
  const nodes = new Map(), handlers = new Map();
  const node = id => {
    if (!nodes.has(id)) nodes.set(id, {
      innerHTML: "", textContent: "", value: "", open: false, dataset: {},
      addEventListener(type, handler) { handlers.set(id + ":" + type, handler); },
      setAttribute() {}, removeAttribute() {}, focus() { this.focused = true; },
      classList: { toggle() {} }, querySelectorAll() { return []; }
    });
    return nodes.get(id);
  };
  const script = source.slice(0, start) + `return {
    setArticleFeatured, featuredResults, homePage, adminPage, adminResults, loadArticles, seedContentRegistry,
    refreshRegistryViews, fieldsFor, saveRecord, makeDraft, validArticle, WikiText, WikiTextRu,
    recordForSource, registerApiArticles, sourceArticles,
    records: () => articles,
    user: value => { authUser = value; adminMode = isAdministrator(); },
    lang: value => lang = value,
    route: value => { activeHash = value; route = readRoute(value); },
    api: (key, values) => { apiCatalogs.set(key, values); registerApiArticles(key, values); loadArticles(); }
  };})();`;
  const api = vm.runInNewContext(script, {
    document: { getElementById: node, addEventListener() {}, querySelector: () => node("meta"), querySelectorAll: () => [] },
    window: { addEventListener() {}, scrollTo() {} }, history: { replaceState() {} }, location: { hash: "#/admin" },
    localStorage, sessionStorage: new Storage(), URL, URLSearchParams, Intl, TextEncoder,
    setTimeout: fn => { const timer = setTimeout(fn, 0); timer.unref(); return timer; }, clearTimeout,
    console, HTMLElement: class {}, HTMLImageElement: class {}
  });
  api.seedContentRegistry();
  api.loadArticles();
  return { api, localStorage, node, change: handlers.get("main:change") };
}

const admin = { id: "builtin-admin", username: "admin" };
const stored = (storage, id) => JSON.parse(storage.getItem(prefix + id));
const sample = { id: "sticker-feature-test", name: "Sticker | Feature test", image: "https://example.com/sticker.png", rarity: { name: "High Grade" } };

test("solo el administrador puede elegir los destacados", () => {
  const { api, localStorage } = app();
  for (const user of [null, { id: "regular-user", username: "reader" }]) {
    api.user(user);
    assert.equal(api.setArticleFeatured("mirage", false), "authAdminRequired");
    assert.equal(localStorage.length, 0);
    assert.equal(api.homePage().includes("#/admin?destacados=1"), false);
  }
  api.user(admin);
  assert.ok(api.homePage().includes("#/admin?destacados=1"));
});

test("destaca y retira artículos sin exigir guardar el formulario completo", () => {
  const { api, localStorage } = app();
  api.user(admin);
  assert.equal(api.records().get("mirage").featured, true);
  assert.equal(api.setArticleFeatured("mirage", false), "");
  assert.equal(api.records().get("mirage").featured, false);
  assert.deepEqual(stored(localStorage, "mirage"), { featuredOnly: true, featured: false });
  assert.equal(api.setArticleFeatured("ak-47", true), "");
  assert.ok(api.featuredResults().includes('card-ak-47'));
  assert.equal(api.featuredResults().includes('card-mirage'), false);
  const reloaded = app(localStorage).api;
  assert.equal(reloaded.records().get("ak-47").featured, true);
  assert.equal(reloaded.records().get("mirage").featured, false);
  assert.equal(reloaded.makeDraft(reloaded.records().get("ak-47")).featured, true);
});

test("no congela títulos, imágenes ni datos del catálogo al cambiar los destacados", () => {
  const { api } = app();
  api.user(admin);
  api.setArticleFeatured("mirage", false);
  const original = api.sourceArticles.get("mirage");
  api.sourceArticles.set("mirage", { ...original, image: "assets/new-map.webp", es: { ...original.es, title: "Mirage actualizado" } });
  api.loadArticles();
  assert.equal(api.records().get("mirage").featured, false);
  assert.equal(api.records().get("mirage").es.title, "Mirage actualizado");
  assert.equal(api.records().get("mirage").image, "assets/new-map.webp");
});

test("conserva las ediciones previas y es compatible con el editor existente", () => {
  const { api, localStorage } = app();
  api.user(admin);
  const article = api.records().get("mirage");
  const edited = {
    id: article.id, category: article.category, updated: "2026-12-11T12:00:00Z", keywords: "custom map", featured: false,
    image: "data:image/png;base64,dGVzdA==", fields: { ...article.fields, mapMode: "hostage" },
    es: { ...article.es, title: "Mi mapa" }, en: { ...article.en }, ru: { ...article.ru }
  };
  assert.equal(api.saveRecord(article.id, edited, null), "");
  const staleRevision = localStorage.getItem(prefix + article.id);
  assert.equal(api.setArticleFeatured(article.id, true), "");
  assert.deepEqual(stored(localStorage, article.id), { ...edited, featured: true });
  assert.equal(api.saveRecord(article.id, edited, staleRevision), "conflict");
  assert.equal(api.records().get(article.id).featured, true);
  assert.equal(api.saveRecord(article.id, { ...edited, featured: false }, localStorage.getItem(prefix + article.id)), "");
  assert.equal(api.records().get(article.id).featured, false);
});

test("funciona con skins, agentes y todos los tipos de objetos importados", () => {
  const { api } = app();
  api.user(admin);
  for (const kind of ["stickers", "keychains", "crates", "loot"]) {
    const item = { ...sample, id: kind + "-featured-test", type: kind === "crates" ? "Case" : "Music Kit" };
    api.api(kind, [item]);
    const article = api.recordForSource(kind, item.id);
    assert.ok(article, kind);
    assert.equal(api.setArticleFeatured(article.id, true), "", kind);
    assert.equal(api.records().get(article.id).featured, true, kind);
  }
  for (const kind of ["skin", "agent", "competition"]) {
    const article = [...api.records().values()].find(item => item.kind === kind);
    assert.ok(article, kind);
    assert.equal(api.setArticleFeatured(article.id, true), "", kind);
    assert.equal(api.records().get(article.id).featured, true, kind);
  }
  assert.doesNotThrow(() => api.featuredResults());
});

test("recupera un destacado después de cargar su catálogo y actualiza la portada", () => {
  const first = app();
  first.api.user(admin);
  first.api.api("stickers", [sample]);
  const id = first.api.recordForSource("stickers", sample.id).id;
  first.api.setArticleFeatured(id, true);
  const second = app(first.localStorage);
  assert.equal(second.api.records().has(id), false);
  second.api.route("#/");
  second.api.api("stickers", [sample]);
  second.api.refreshRegistryViews();
  assert.equal(second.api.records().get(id).featured, true);
  assert.ok(second.node("home-featured-results").innerHTML.includes("card-" + id));
});

test("el filtro de destacados respeta el buscador y la categoría", () => {
  const { api } = app();
  api.user(admin);
  api.setArticleFeatured("ak-47", true);
  api.route("#/admin?destacados=1&cat=armas&q=AK-47");
  const results = api.adminResults();
  assert.ok(results.includes('data-featured-id="ak-47"'));
  assert.equal(results.includes('data-featured-id="mirage"'), false);
  assert.ok(api.adminPage().includes('value="1" selected'));
  api.setArticleFeatured("ak-47", false);
  assert.equal(api.adminResults().includes('data-featured-id="ak-47"'), false);
});

test("la casilla guarda mediante el evento real y devuelve el foco", () => {
  const { api, change, node } = app();
  api.user(admin);
  const target = { matches: selector => selector === "[data-featured-id]", dataset: { featuredId: "ak-47" }, checked: true };
  change({ target });
  assert.equal(api.records().get("ak-47").featured, true);
  assert.ok(node("featured-ak-47").focused);
  assert.ok(node("notice").innerHTML.includes("AK-47"));
});

test("un fallo de almacenamiento revierte la casilla y conserva la selección anterior", () => {
  const { api, localStorage, change, node } = app();
  api.user(admin);
  localStorage.failWrites = true;
  const target = { matches: selector => selector === "[data-featured-id]", dataset: { featuredId: "mirage" }, checked: false };
  change({ target });
  assert.equal(target.checked, true);
  assert.equal(api.records().get("mirage").featured, true);
  assert.equal(localStorage.length, 0);
  assert.ok(node("notice").innerHTML.includes('role="alert"'));
});

test("la gestión y las etiquetas están traducidas en los tres idiomas", () => {
  const { api } = app();
  api.user(admin);
  api.route("#/admin?q=Mirage&destacados=1");
  for (const lang of ["es", "en", "ru"]) {
    api.lang(lang);
    const text = lang === "ru" ? api.WikiTextRu.featuredColumn : api.WikiText.featuredColumn[lang === "es" ? 0 : 1];
    assert.ok(api.adminPage().includes(text));
    assert.ok(api.adminResults().includes('type="checkbox"'));
    assert.ok(api.homePage().includes("#/admin?destacados=1"));
  }
});
