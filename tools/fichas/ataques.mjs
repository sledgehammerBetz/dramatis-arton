import { semAcento } from "./pericias.mjs";

const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10 };
const TIPOS = { acido: "acido", corte: "corte", eletricidade: "eletricidade", essencia: "essencia", fogo: "fogo", frio: "frio", impacto: "impacto", luz: "luz", psiquico: "psiquico", perfuracao: "perfuracao", perfurante: "perfuracao", gelo: "frio", trevas: "trevas" };
const singular = p => p.replace(/ões$/, "ão").replace(/preênseis$/, "preênsil").replace(/eis$/, "el").replace(/([aeiou])s$/, "$1").replace(/res$/, "r");

/** Dano do livro ("2d8+14, 19/x3, mais 1d6 fogo e veneno, alcance 3m") em partes para a rolagem. */
export function lerDano(texto) {
  const d = { partes: [], criticoM: 20, criticoX: 2, alcance: "", notas: [] };
  let mais;
  // O livro às vezes esquece a vírgula antes do crítico: "4d6+19 x3".
  const limpo = texto.replace(/[−–]/g, "-").replace(/(d\d+[+-]\d+)\/x/g, "$1, x").replace(/(\d) +(?=(?:1\d|20)?\/?x\d)/g, "$1, ");
  for (let p of limpo.split(/\s*,(?!\d+m)\s*|\s+(?=mais\s)|\s+e\s+/)) {
    p = p.trim();
    mais = false;
    if (/^mais\s/.test(p)) { mais = true; p = p.slice(5).trim(); }
    let m;
    if (!mais && d.partes.length && /^\d+$/.test(p)) d.criticoM = Number(p);
    else if ((m = p.match(/^(\d*d\d+(?:\s*[+-]\s*\d+)?|\d+)(?:\s+(?:de\s+)?(\p{L}+))?$/u)) && (!m[2] || TIPOS[semAcento(m[2])])) d.partes.push([m[1].replace(/\s/g, ""), m[2] ? TIPOS[semAcento(m[2])] : ""]);
    else if ((m = p.match(/^(\d+)?\/?\s*(?:x\s*(\d+))?$/)) && p) { if (m[1]) d.criticoM = Number(m[1]); if (m[2]) d.criticoX = Number(m[2]); }
    // "mais 4d8 contra humanoides não humanos" depende do alvo: fica escrito, fora da rolagem.
    else if (/^\d*d\d+ contra /.test(p)) d.notas.push(`mais ${p}`);
    else if ((m = p.match(/^(\d*d\d+(?:\s*[+-]\s*\d+)?)\s+letal$/))) { d.partes.push([m[1].replace(/\s/g, ""), ""]); d.notas.push("dano letal"); }
    else if ((m = p.match(/^(\d*d\d+(?:\s*[+-]\s*\d+)?)\s+(.+)$/))) { d.partes.push([m[1].replace(/\s/g, ""), ""]); d.notas.push(`${m[1]} de dano de ${m[2]}`); }
    else if (TIPOS[semAcento(p)] && d.partes.length) d.partes[0][1] ||= TIPOS[semAcento(p)];
    else if ((m = p.match(/^alcance\s+(.+)$/))) d.alcance = m[1];
    else if (p) d.notas.push(mais ? `mais ${p}` : p);
  }
  return d;
}

/** Linha de ataques do livro em ataques separados: { nome, qtd, bonus, forma, ...dano }. */
export function lerAtaques(texto) {
  const ataques = [];
  let forma = "";
  const re = /(?:•\s*(\p{L}+)\.\s*)?([^•()]*?)\s*\+\s*(\d+)\s*\(([^)]*)\)/gu;
  // "Espada-calibre +17 x2 (15, 19)": o número de ataques depois do bônus.
  const ordem = texto.replace(/\[Bando\]\s*/g, "").replace(/(\s*\+\s*\d+) x\s*(\d+)(?= \()/g, " x$2$1");
  for (const m of ordem.matchAll(re)) {
    if (m[1]) forma = m[1];
    let nome = m[2].replace(/^[\s.,;]*(?:e|ou)\s+/, "").replace(/^[\s.,;]+/, "").trim(), qtd = 1;
    const x = nome.match(/^(.*?)\s*x\s*(\d+)$/i);
    if (x) { nome = x[1]; qtd = Number(x[2]); }
    const n = nome.match(/^(\p{L}+|\d)\s+(.+)$/u), num = n && (Number(n[1]) || NUMEROS[semAcento(n[1])]);
    if (num) { nome = num > 1 ? n[2].split(" ").map(p => p.length > 3 ? singular(p) : p).join(" ") : n[2]; qtd *= num; }
    nome = nome.charAt(0).toUpperCase() + nome.slice(1);
    const veja = /veja|um ataque de cada/.test(m[4]);
    ataques.push({ nome, qtd, bonus: Number(m[3]), forma, ...(veja ? { partes: [], criticoM: 20, criticoX: 2, alcance: "", notas: [m[4]] } : lerDano(m[4])) });
  }
  // O livro esqueceu o bônus: "Ataque desarmado x2 (1d6+4)".
  const sem = !ataques.length && texto.match(/^([^+()]+?)(?:\s*x\s*(\d+))? \(([^)]*d\d[^)]*)\)/);
  if (sem) ataques.push({ nome: sem[1], qtd: Number(sem[2] ?? 1), bonus: null, forma, ...lerDano(sem[3]) });
  return ataques;
}
