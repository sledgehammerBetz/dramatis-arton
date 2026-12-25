/** Contas do sistema Tormenta20 (1.5.013 a 1.5.015) para fichas de ameaça, usadas para gerar e conferir atores. */

/** Perícias do sistema: [atributo, só treinada, penalidade de armadura, tamanho, rótulo]. */
export const PERICIAS = {
  acro: ["des", false, true, false, "Acrobacia"], ades: ["car", true, false, false, "Adestramento"], atle: ["for", false, false, false, "Atletismo"],
  atua: ["car", true, false, false, "Atuação"], cava: ["des", false, false, false, "Cavalgar"], conh: ["int", true, false, false, "Conhecimento"],
  cura: ["sab", false, false, false, "Cura"], dipl: ["car", false, false, false, "Diplomacia"], enga: ["car", false, false, false, "Enganação"],
  fort: ["con", false, false, false, "Fortitude"], furt: ["des", false, true, true, "Furtividade"], guer: ["int", true, false, false, "Guerra"],
  inic: ["des", false, false, false, "Iniciativa"], inti: ["car", false, false, false, "Intimidação"], intu: ["sab", false, false, false, "Intuição"],
  inve: ["int", false, false, false, "Investigação"], joga: ["car", true, false, false, "Jogatina"], ladi: ["des", true, true, false, "Ladinagem"],
  luta: ["for", false, false, false, "Luta"], mist: ["int", true, false, false, "Misticismo"], nobr: ["int", true, false, false, "Nobreza"],
  perc: ["sab", false, false, false, "Percepção"], pilo: ["des", true, false, false, "Pilotagem"], pont: ["des", false, false, false, "Pontaria"],
  refl: ["des", false, false, false, "Reflexos"], reli: ["sab", true, false, false, "Religião"], sobr: ["sab", false, false, false, "Sobrevivência"],
  vont: ["sab", false, false, false, "Vontade"]
};
const TAMANHO = { min: 5, peq: 2, med: 0, gra: -2, eno: -5, col: -10 };

export const nivelDoNd = nd => ["S", "S+"].includes(nd) ? 20 : Number(nd) || 1;
export const treinoDoNivel = nivel => nivel > 14 ? 6 : nivel > 6 ? 4 : 2;

const inteiro = v => { const n = Number(v); return Number.isFinite(n) ? Math.trunc(n) : 0; };

/** Totais que a ficha mostra no Foundry: Defesa, perícias e resistências, com itens equipados e efeitos ligados. */
export function totais(ator) {
  const s = ator.system, nivel = nivelDoNd(s.attributes.nd), meio = Math.floor(nivel / 2), treino = treinoDoNivel(nivel);
  // O sistema usa legacyTransferral: valem os efeitos do ator, não os que estão só dentro dos itens.
  const efeitos = (ator.effects ?? [])
    .filter(e => !e.disabled && !e.flags?.tormenta20?.onuse && !e.flags?.tormenta20?.durationScene);
  const extra = {};
  for (const e of efeitos) for (const c of e.changes ?? []) extra[c.key] = (extra[c.key] ?? 0) + inteiro(c.value);
  const soma = (lista = []) => (lista ?? []).reduce((t, v) => t + inteiro(v), 0);
  const at = {};
  for (const [k, a] of Object.entries(s.atributos)) at[k] = a.base + (a.racial ?? 0) + (a.bonus ?? 0) + (extra[`system.atributos.${k}.bonus`] ?? 0);

  const vestidos = (ator.items ?? []).filter(i => i.type === "equipamento" && (i.system.equipado || i.system.equipado2?.slot));
  const armadura = vestidos.find(i => ["leve", "pesada"].includes(i.system.tipo)), escudo = vestidos.find(i => i.system.tipo === "escudo");
  const outros = vestidos.filter(i => !["leve", "pesada", "escudo"].includes(i.system.tipo));
  const d = s.attributes.defesa, desDefesa = at[d.atributo ?? "des"];
  const defesa = d.base + (armadura?.system.tipo === "pesada" ? Math.max(0, Math.min(desDefesa, armadura.system.armadura.maxAtr ?? 0)) : desDefesa)
    + [armadura, escudo, ...outros].reduce((t, i) => t + inteiro(i?.system.armadura?.value), 0) + inteiro(d.outros) + soma(d.bonus) + (extra["system.attributes.defesa.bonus"] ?? 0);
  const pda = [armadura, escudo, ...outros].reduce((t, i) => t + inteiro(i?.system.armadura?.penalidade), 0);

  const pericias = {}, m = s.modificadores?.pericias ?? {};
  for (const [k, p] of Object.entries(s.pericias)) {
    const def = PERICIAS[k];
    let v = meio + (at[p.atributo ?? def?.[0]] ?? 0) + (p.treinado ? treino : 0) + inteiro(p.outros) + soma(p.bonus) + (extra[`system.pericias.${k}.bonus`] ?? 0) + soma(m.geral) + (extra["system.modificadores.pericias.geral"] ?? 0);
    if (p.size) v += TAMANHO[s.tracos.tamanho] ?? 0;
    if (p.pda) v -= Math.abs(pda);
    if (["fort", "refl", "vont"].includes(k)) v += soma(m.resistencia) + (extra["system.modificadores.pericias.resistencia"] ?? 0);
    pericias[k] = v;
  }
  return { atributos: at, defesa, pericias };
}
