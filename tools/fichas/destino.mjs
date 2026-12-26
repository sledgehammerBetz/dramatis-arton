// Em que compêndio e em que pastas cada ficha fica, a partir da fonte dela.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { SRC, safeName } from "../lib.mjs";
import { nivelDoNd } from "./sistema.mjs";

const COR = "#7a1f1f";
const TIPOS = { ani: "Animais", con: "Construtos", esp: "Espíritos", hum: "Humanoides", mon: "Monstros", mor: "Mortos-vivos" };
/** Capítulos de ameaças do Deuses de Arton, pela primeira página de cada um. Antes deles vêm os avatares. */
const DEUSES = [[306, "Gigantes"], [298, "Gênios"], [286, "Fadas"], [274, "Celestiais"], [264, "Aspectos"], [252, "Abissais"], [0, "Avatares"]];

const porNd = nd => {
  if (/^S/.test(nd)) return "4. ND 17 ou mais";
  if (!/^\d/.test(nd)) return "5. Sem ND";
  const n = nivelDoNd(nd);
  return n <= 4 ? "1. ND até 4" : n <= 10 ? "2. ND 5 a 10" : n <= 16 ? "3. ND 11 a 16" : "4. ND 17 ou mais";
};

/** { pack, pastas } de uma ficha. `fonte` sem o "T20 - " do começo; `tipo` é a sigla do sistema (ani, hum...). */
export function destino({ fonte, pagina, nd, tipo }) {
  const edicao = Number(fonte.match(/#(\d+)/)?.[1]);
  if (/^Livro Básico/.test(fonte)) return { pack: "ameacas-livro-basico", pastas: ["Outras"] };
  if (/^Ameaças de Arton/.test(fonte)) return { pack: "ameacas-de-arton", pastas: ["Outras"] };
  if (/^Bestiário de Arton/.test(fonte)) return { pack: "bestiario-de-arton", pastas: [TIPOS[tipo]] };
  if (/^Deuses de Arton/.test(fonte)) return { pack: "deuses-de-arton", pastas: [DEUSES.find(([p]) => pagina >= p)[1]] };
  if (/^Guia de NPCs/.test(fonte)) return { pack: "guia-de-npcs", pastas: [porNd(nd)] };
  if (/^Dragão Brasil/.test(fonte)) return { pack: edicao < 184 ? "regra-antiga" : "dragao-brasil", pastas: [`Dragão Brasil #${edicao}`] };
  if (/^Blog Jambô/.test(fonte)) return { pack: "regra-antiga", pastas: ["Blog Jambô"] };
  const pack = "aventuras-e-campanhas";
  if (/^Revista T20/.test(fonte)) return { pack, pastas: [edicao <= 20 ? "Duelo de Dragões" : "Fulgor dos Deuses", fonte.replace(/^Revista T20 (#\d+) - /, "$1 ")] };
  const arco = fonte.match(/^(Fim dos Tempos) (Arco \d)$/);
  return { pack, pastas: arco ? [arco[1], arco[2]] : [fonte] };
}

/** Id de 16 letras sempre igual para o mesmo texto: gerar de novo não troca os ids. */
export const id = texto => [...crypto.createHash("sha256").update(texto).digest()].slice(0, 16)
  .map(b => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[b % 62]).join("");

/** Cria as pastas que faltam em src/packs/<pack> e devolve { dir, folder } da última. */
export function criarPastas(pack, pastas, stats) {
  let dir = path.join(SRC, pack), folder = null;
  for (const [i, name] of pastas.entries()) {
    dir = path.join(dir, safeName(name));
    const arquivo = path.join(dir, "_Folder.json");
    if (!fs.existsSync(arquivo)) {
      const _id = id(`pasta/${pack}/${pastas.slice(0, i + 1).join("/")}`);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(arquivo, `${JSON.stringify({ type: "Actor", folder, name, color: COR, sorting: "a", _id, description: "", sort: 0, flags: {}, _stats: stats, _key: `!folders!${_id}` }, null, 2)}\n`);
    }
    folder = JSON.parse(fs.readFileSync(arquivo, "utf8"))._id;
  }
  return { dir, folder };
}
