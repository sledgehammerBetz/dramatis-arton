// Confere src/packs sem compilar: JSON, ids, pastas e link quebrado entre packs do módulo.
// Uso: npm run check
import fs from "node:fs";
import path from "node:path";
import { MODULE_ID, SRC, listJson, packNames, readModule } from "./lib.mjs";

const erros = [], ids = {}, links = [];
const idOk = id => /^[A-Za-z0-9]{16}$/.test(id ?? "");
const versao = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
if (versao !== readModule().version) erros.push(`package.json (${versao}) e module.json (${readModule().version}) têm versões diferentes`);

for (const pack of packNames()) {
  const docs = [];
  ids[pack] = new Set();
  for (const f of listJson(path.join(SRC, pack))) {
    const rel = path.relative(SRC, f);
    try {
      const texto = fs.readFileSync(f, "utf8"), doc = JSON.parse(texto);
      docs.push({ rel, doc });
      for (const m of texto.matchAll(new RegExp(`Compendium\\.${MODULE_ID}\\.([\\w-]+)\\.(?:Actor\\.|Item\\.)?([A-Za-z0-9]{16})`, "g"))) links.push({ rel, pack: m[1], id: m[2] });
    } catch (e) { erros.push(`${rel}: JSON inválido (${e.message})`); }
  }
  const pastas = new Set(docs.filter(d => d.doc._key?.startsWith("!folders!")).map(d => d.doc._id));
  for (const { rel, doc } of docs) {
    if (!idOk(doc._id)) erros.push(`${rel}: _id fora do padrão`);
    if (ids[pack].has(doc._id)) erros.push(`${rel}: _id repetido no pack`);
    ids[pack].add(doc._id);
    if (doc.folder && !pastas.has(doc.folder)) erros.push(`${rel}: pasta ${doc.folder} não existe`);
    const itens = new Set();
    for (const i of doc.items ?? []) {
      if (!idOk(i._id) || itens.has(i._id)) erros.push(`${rel}: item ${i.name} com _id repetido ou fora do padrão`);
      itens.add(i._id);
    }
    for (const e of [...(doc.effects ?? []), ...(doc.items ?? []).flatMap(i => i.effects ?? [])]) if (!idOk(e._id)) erros.push(`${rel}: efeito ${e.name} com _id fora do padrão`);
  }
}
for (const l of links) if (!ids[l.pack]?.has(l.id)) erros.push(`${l.rel}: link quebrado para ${l.pack}.${l.id}`);

if (erros.length) { console.error(`✖ ${erros.length} erros:\n${erros.join("\n")}`); process.exit(1); }
console.log(`✔ ${Object.values(ids).reduce((t, s) => t + s.size, 0)} documentos sem erro.`);
