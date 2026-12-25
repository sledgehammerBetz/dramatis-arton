// src/packs/<pack>/**/*.json  ->  packs/<pack> (LevelDB)
// Uso: npm run build                    (todos os packs)
//      npm run build -- ameacas-livro-basico (só um)
// Feche o Foundry antes (ele trava os arquivos do pack).
import fs from "node:fs";
import path from "node:path";
import { compilePack } from "@foundryvtt/foundryvtt-cli";
import { SRC, PACKS, packNames, listJson, fillKeys } from "./lib.mjs";

let erros = 0;
for (const pack of packNames(process.argv.slice(2))) {
  const src = path.join(SRC, pack);
  if (!fs.existsSync(src)) { console.warn(`! ${pack}: src/packs/${pack} não existe, pulando.`); continue; }
  // Completa _key em documentos novos (o CLI ignora arquivos sem _key).
  const files = listJson(src);
  for (const f of files) {
    let doc;
    try { doc = JSON.parse(fs.readFileSync(f, "utf8")); }
    catch (e) { console.error(`✖ JSON inválido: ${path.relative(SRC, f)}\n  ${e.message}`); erros++; continue; }
    if (fillKeys(doc)) {
      fs.writeFileSync(f, JSON.stringify(doc, null, 2) + "\n");
      console.log(`  _key preenchido: ${path.relative(SRC, f)}`);
    }
  }
  if (erros) break;
  try {
    await compilePack(src, path.join(PACKS, pack), { recursive: true });
    console.log(`✔ ${pack}: ${files.length} arquivos -> packs/${pack}`);
  } catch (e) {
    erros++;
    console.error(`✖ ${pack}: ${e.message}`);
    if (/lock/i.test(e.message)) console.error("  O Foundry está aberto? Feche o mundo/Foundry e rode de novo.");
  }
}
process.exit(erros ? 1 : 0);
