import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../css/styles.css", import.meta.url), "utf8");
const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");
const schema = JSON.parse(await readFile(new URL("../schemas/project.schema.json", import.meta.url), "utf8"));
const example = JSON.parse(await readFile(new URL("../examples/projet-exemple.fkproject.json", import.meta.url), "utf8"));

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(ids.length, new Set(ids).size, "Les identifiants HTML doivent être uniques.");

const pages = [...html.matchAll(/<section\b[^>]*class="workspace(?: active)?"[^>]*data-page="([^"]+)"/g)].map((match) => match[1]);
assert.deepEqual(pages, ["accueil", "studio", "ecriture", "narration", "realisation", "robot"], "Les six espaces doivent être présents dans l’ordre prévu.");
for (const page of pages) assert.ok(html.includes(`data-page="${page}"`), `Bouton de navigation manquant : ${page}`);

for (const [, path] of html.matchAll(/(?:src|href)="((?:css|js|assets)\/[^\"]+)"/g)) {
  assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `Ressource locale absente : ${path}`);
}

assert.equal(schema.properties.format.const, example.format, "Le projet exemple doit utiliser le format du schéma.");
for (const field of schema.required) assert.ok(Object.hasOwn(example, field), `Champ requis absent de l’exemple : ${field}`);
assert.ok(Array.isArray(example.scenes) && Array.isArray(example.characters), "Le projet exemple doit avoir des séquences et des personnages.");
assert.ok(app.includes("falconkeys-scriptstudio-project"), "Le code doit reconnaître son format natif.");
assert.ok(!/(?:https?:)?\/\/(?:fonts\.googleapis|cdn\.|unpkg\.com|jsdelivr\.net)/i.test(`${html}\n${css}\n${app}`), "Aucune dépendance CDN ne doit être nécessaire.");
for (const token of ["data-studio-view", "data-writing-view", "data-narrative-view", "data-realisation-view", "data-robot-view", "production-export-form", "wide-data-table"]) assert.ok(html.includes(token) || app.includes(token) || css.includes(token), `Page ou fonction V0.4 manquante : ${token}`);
for (const token of ["function exportProductionTools", "function restoreVersion", "function addParagraph", "function renderEntityPanel", "function runAudit", "data-entity-field", "data-shot-column", "template-nonlinear", "PISTES DE TRAVAIL LOCALES"]) assert.ok(app.includes(token), `Interaction ou fonction V0.4 manquante : ${token}`);
const exchangeSchema = JSON.parse(await readFile(new URL("../schemas/production-exchange.schema.json", import.meta.url), "utf8"));
assert.equal(exchangeSchema.properties.format.const, "falconkeys-production-exchange", "Le schéma d’échange Production Tools doit correspondre au format exporté.");

console.log(`Contrôles statiques réussis : ${pages.length} espaces, ${ids.length} IDs uniques, pages V0.4, ressources locales, schémas natif/échange et projet exemple valides.`);
