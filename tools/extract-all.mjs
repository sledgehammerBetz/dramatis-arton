// packs/<pack> (LevelDB)  ->  src/packs/<pack>/**/*.json
// Uso: npm run extract            (todos os packs)
//      npm run extract -- ameacas-livro-basico
// ATENÇÃO: apaga e recria src/packs/<pack>. Só use para (re)criar o src a partir dos packs.
import fs from "node:fs";
import path from "node:path";
import { ClassicLevel } from "classic-level";
import { extractPack } from "@foundryvtt/foundryvtt-cli";
import { SRC, PACKS, packNames, safeName } from "./lib.mjs";

/** Monta o caminho (com nomes legíveis) de cada pasta do Foundry. */
async function folderPaths(packDir) {
  const db = new ClassicLevel(packDir, { keyEncoding: "utf8", valueEncoding: "json", createIfMissing: false });
  const folders = [];
  for await (const [k, v] of db.iterator({ gte: "!folders!", lt: "!folders!￿" })) folders.push(v);
  await db.close();
  // Nome de cada pasta; se duas irmãs tiverem o mesmo nome, acrescenta o id.
  const byParent = new Map();
  for (const f of folders) {
    const key = f.folder ?? "";
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(f);
  }
  const name = new Map();
  for (const sibs of byParent.values()) {
    const count = {};
    for (const f of sibs) { const n = safeName(f.name).toLowerCase(); count[n] = (count[n] ?? 0) + 1; }
    for (const f of sibs) {
      const n = safeName(f.name);
      name.set(f._id, count[n.toLowerCase()] > 1 ? `${n}_${f._id}` : n);
    }
  }
  const byId = new Map(folders.map(f => [f._id, f]));
  const full = new Map();
  for (const f of folders) {
    const parts = [];
    let cur = f; const seen = new Set();
    while (cur && !seen.has(cur._id)) { seen.add(cur._id); parts.unshift(name.get(cur._id)); cur = byId.get(cur.folder); }
    full.set(f._id, parts.join(path.sep));
  }
  return full;
}

for (const pack of packNames(process.argv.slice(2))) {
  const src = path.join(PACKS, pack);
  const dest = path.join(SRC, pack);
  if (!fs.existsSync(src)) { console.warn(`! ${pack}: packs/${pack} não existe, pulando.`); continue; }
  const fpath = await folderPaths(src);
  let n = 0;
  await extractPack(src, dest, {
    clean: true,
    transformName: (doc, { documentType }) => {
      if (documentType === "Folder") return path.join(fpath.get(doc._id), "_Folder.json");
      n++;
      const dir = doc.folder ? (fpath.get(doc.folder) ?? "") : "";
      return path.join(dir, `${safeName(doc.name)}_${doc._id}.json`);
    }
  });
  console.log(`✔ ${pack}: ${n} documentos -> src/packs/${pack}`);
}
