// Gera dist/dramatis-arton-<versão>.zip com o que o Foundry precisa
// (module.json, README, CHANGELOG, CREDITOS, assets/, scripts/ e packs/). Rode npm run build antes.
import fs from "node:fs";
import path from "node:path";
import archiver from "archiver";
import { ROOT, MODULE_ID, readModule } from "./lib.mjs";

const { version } = readModule();
const dist = path.join(ROOT, "dist");
fs.mkdirSync(dist, { recursive: true });
const out = path.join(dist, `${MODULE_ID}-${version}.zip`);
const zip = archiver("zip", { zlib: { level: 9 } });
zip.pipe(fs.createWriteStream(out));
for (const f of ["module.json", "README.md", "CHANGELOG.md", "CREDITOS.md", "LICENSE"]) {
  if (fs.existsSync(path.join(ROOT, f))) zip.file(path.join(ROOT, f), { name: `${MODULE_ID}/${f}` });
}
for (const d of ["assets", "scripts", "packs"]) {
  // LOCK/LOG são arquivos temporários do LevelDB; não vão no zip.
  zip.glob("**/*", { cwd: path.join(ROOT, d), ignore: ["**/LOCK", "**/LOG", "**/LOG.old"] }, { prefix: `${MODULE_ID}/${d}` });
}
await zip.finalize();
console.log(`✔ ${path.relative(ROOT, out)}`);
