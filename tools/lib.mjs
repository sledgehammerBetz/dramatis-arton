// Funções comuns das ferramentas do Dramatis Arton.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SRC = path.join(ROOT, "src", "packs");
export const PACKS = path.join(ROOT, "packs");
export const MODULE_ID = "bestiario-de-arton";

/** Lê o module.json. */
export function readModule() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "module.json"), "utf8"));
}

/** Nomes dos packs do module.json, ou só os pedidos na linha de comando. */
export function packNames(args = []) {
  const all = readModule().packs.map(p => p.name);
  const wanted = args.filter(a => !a.startsWith("-"));
  if (!wanted.length) return all;
  const unknown = wanted.filter(w => !all.includes(w));
  if (unknown.length) {
    console.error(`Pack desconhecido: ${unknown.join(", ")}\nPacks do module.json: ${all.join(", ")}`);
    process.exit(1);
  }
  return wanted;
}

/** Nome de arquivo/pasta seguro no Windows, mantendo acentos. */
export function safeName(name, max = 60) {
  let s = String(name ?? "").normalize("NFC")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "_")
    .replace(/\s+/g, " ").trim();
  if (s.length > max) s = s.slice(0, max).trim();
  s = s.replace(/[. ]+$/, "");
  return s || "_";
}

/** Lista todos os .json de uma pasta (recursivo). */
export function listJson(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listJson(p));
    else if (e.isFile() && e.name.endsWith(".json")) out.push(p);
  }
  return out.sort();
}

/** Completa o _key de documentos embutidos (efeitos, itens e efeitos dos itens). */
function fillEmbedded(list, collection, parentIds) {
  let changed = false;
  for (const d of Array.isArray(list) ? list : []) {
    if (!d || typeof d !== "object" || !d._id) continue;
    const ids = `${parentIds}.${d._id}`;
    if (!d._key) { d._key = `!${collection}!${ids}`; changed = true; }
    if (fillEmbedded(d.effects, `${collection}.effects`, ids)) changed = true;
  }
  return changed;
}

/**
 * Garante o campo _key (que o Foundry CLI exige) em fichas (Actor), itens e pastas,
 * incluindo os documentos embutidos. Devolve true se mudou algo.
 */
export function fillKeys(doc) {
  if (!doc._id) return false;
  let changed = false;
  if (!doc._key) {
    const isFolder = "sorting" in doc && !("system" in doc);
    const isActor = "prototypeToken" in doc || Array.isArray(doc.items) || doc.type === "npc";
    doc._key = `!${isFolder ? "folders" : isActor ? "actors" : "items"}!${doc._id}`;
    changed = true;
  }
  const collection = doc._key.split("!")[1];
  if (collection === "folders") return changed;
  if (fillEmbedded(doc.effects, `${collection}.effects`, doc._id)) changed = true;
  if (collection === "actors" && fillEmbedded(doc.items, "actors.items", doc._id)) changed = true;
  return changed;
}
