import { PERICIAS } from "./sistema.mjs";

export const semAcento = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const POR_NOME = Object.fromEntries(Object.entries(PERICIAS).map(([k, p]) => [semAcento(p[4]), k]));

/** Lê a linha de perícias do livro: { conhecidas: {chave: valor}, oficios: [[nome, valor]], notas, sobra }. */
export function lerPericias(texto) {
  const saida = { conhecidas: {}, oficios: [], notas: [], sobra: "" };
  let resto = texto.replace(/[−–]/g, "-");
  // "Todas +23": luta e pontaria ficam de fora, porque vêm dos ataques.
  const todas = resto.match(/^Todas \+(\d+)/);
  if (todas) for (const k of Object.values(POR_NOME)) if (k !== "luta" && k !== "pont") saida.conhecidas[k] = Number(todas[1]);
  for (const m of resto.matchAll(/([A-ZÀ-Ú][a-zà-ú]+)((?:\s*\([^)]*\))?)\s*([+-])\s*(\d+)(\s*\([^)]*\))?/g)) {
    const nome = semAcento(m[1]), valor = Number(m[4]) * (m[3] === "-" ? -1 : 1);
    if (POR_NOME[nome] && !m[2]) saida.conhecidas[POR_NOME[nome]] = valor;
    else saida.oficios.push([`${m[1]}${m[2]}`.trim(), valor]);
    if (m[5]) saida.notas.push(m[0].trim());
    resto = resto.replace(m[0], "");
  }
  saida.sobra = resto.replace(/[\s,.;e]+/g, " ").trim();
  return saida;
}
