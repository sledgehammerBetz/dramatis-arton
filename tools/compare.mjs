// Compara dois diretórios de packs (LevelDB), documento por documento.
// Uso: node tools/compare.mjs <packs-A> <packs-B>
// Use cópias: abrir um pack do LevelDB altera os arquivos de controle dele.
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { ClassicLevel } from "classic-level";
import { packNames } from "./lib.mjs";

async function load(dir) {
  const db = new ClassicLevel(dir, { valueEncoding: "json", createIfMissing: false });
  const docs = new Map();
  for await (const [k, v] of db.iterator()) docs.set(k, v);
  await db.close();
  return docs;
}

const [a, b] = process.argv.slice(2);
if (!a || !b) { console.error("Uso: node tools/compare.mjs <packs-A> <packs-B>"); process.exit(1); }
let total = 0;
for (const pack of packNames()) {
  const [A, B] = await Promise.all([load(path.resolve(a, pack)), load(path.resolve(b, pack))]);
  const falta = [...A.keys()].filter(k => !B.has(k));
  const sobra = [...B.keys()].filter(k => !A.has(k));
  const muda = [...A.keys()].filter(k => B.has(k) && !isDeepStrictEqual(A.get(k), B.get(k)));
  total += falta.length + sobra.length + muda.length;
  console.log(`${pack}: ${A.size} registros em A, ${B.size} em B; faltam ${falta.length}, sobram ${sobra.length}, diferentes ${muda.length}`);
  for (const k of [...falta, ...sobra, ...muda].slice(0, 10)) console.log(`  ${k}`);
}
process.exit(total ? 1 : 0);
