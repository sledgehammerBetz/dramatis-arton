// Gera atores do Foundry (src/packs) a partir das fichas de um livro (dados/fichas/fichas/<livro>.json).
// Uso: node tools/fichas/gerar-atores.mjs "T20 - Bestiário de Arton"             (só as que ainda não existem)
//      node tools/fichas/gerar-atores.mjs "Duelo de Dragões"                       (campanha: junta as revistas dela)
//      node tools/fichas/gerar-atores.mjs "T20 - Bestiário de Arton" --refazer   (sobrescreve; perde ajustes feitos à mão)
import fs from "node:fs";
import path from "node:path";
import { ROOT, SRC, fillKeys, listJson, safeName } from "../lib.mjs";
import { lerAtaques, lerDano } from "./ataques.mjs";
import { criarPastas, destino, id } from "./destino.mjs";
import { icone, imagem } from "./icones.mjs";
import { lerPericias, semAcento } from "./pericias.mjs";
import { nivelDoNd, totais } from "./sistema.mjs";

const ler = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const MODELO = ler("./modelo-ator.json"), INDICE = ler("./indice-sistema.json");
const copia = o => structuredClone(o);
const escapar = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const TIPOS = { animal: "ani", construto: "con", espirito: "esp", humanoide: "hum", monstro: "mon", "morto-vivo": "mor" };
/** Regra antiga (nível 4): a linha de tipo traz a raça no lugar do tipo ("Osteon 11, Médio"). */
const RACAS = /^(humano|humana|ana|anao|elfa|elfo|meio-elfo|orc|trog|troglodita|kobold|minotauro|medusa|osteon|sulfure|tritao|silfide|dahllan|homem-rato|refugiado|xama|goblin|gigante)\b/;
/** Os livros variam a escrita: "Morta-viva", "Morto Vivo", "Constructo", e "Gigante" no lugar de humanoide (gigante). */
const tipoDe = tipo => TIPOS[tipo.replace(/^mort[oa][- ]viv[oa]/, "morto-vivo").replace(/^constructo/, "construto").replace(/^gigante/, "humanoide").match(/^[a-z-]+/)[0]];
const TAMANHOS = { minusculo: ["min", 0.5], pequeno: ["peq", 1], medio: ["med", 1], grande: ["gra", 2], enorme: ["eno", 3], colossal: ["col", 6] };
const EXECUCOES = { padrao: "action", movimento: "move", completa: "full", completo: "full", reacao: "reaction", livre: "free" };
const ALCANCES = { curto: "short", medio: "medium", longo: "long" };
const DANOS = ["acido", "corte", "eletricidade", "essencia", "fogo", "frio", "impacto", "luz", "psiquico", "perfuracao", "trevas"];
/** Imunidades que o sistema conhece como condição ou efeito. */
const IMUNIDADES = {
  atordoamento: ["atordoamento", "atordoado"], atordoado: ["atordoado"], cansaco: ["cansaco", "fatigado", "exausto"], cego: ["cego"], confusao: ["confuso"],
  doencas: ["doente"], medo: ["medo", "abalado", "apavorado"], mentais: ["mental"], metabolismo: ["metabolismo"], metamorfose: ["metamorfose"], movimento: ["movimento"],
  ofuscado: ["ofuscado"], paralisia: ["paralisado"], petrificacao: ["petrificado"], petrificado: ["petrificado"], sangramento: ["sangrando"], sentidos: ["sentidos"],
  surpreendido: ["surpreendido"], veneno: ["veneno", "envenenado"]
};
const DANO_NATURAL = {
  mordida: "perfuracao", garra: "corte", garras: "corte", chifres: "perfuracao", ferrao: "perfuracao", presas: "perfuracao", espinhos: "perfuracao", pincas: "corte",
  "cauda-lamina": "corte", "lamina de mitral": "corte", "espada de sombras": "corte", "serra giratoria": "corte", bisturi: "corte", perfuratriz: "perfuracao", seringa: "perfuracao",
  balestra: "perfuracao", canhao: "impacto", corrente: "impacto", "chicote de mana": "essencia"
};

/** "imunidade a ácido e medo, redução de dano 10/mágico" para os campos de resistência da ficha. */
function aplicarDefesas(system, texto) {
  const res = system.tracos.resistencias, ic = new Set(), sobra = [];
  // As vírgulas separam tanto defesas quanto itens de uma lista: um trecho sem cabeça continua a anterior.
  const cabeca = /^(imunidade|redução|resistência|vulnerabilidade|cura acelerada|fortificação|evasão|incorpóre|natureza|maior que|não pode)/i;
  const defesas = [];
  for (const p of texto.split(/\s*,\s*/).filter(Boolean)) {
    if (cabeca.test(p) || !defesas.length) defesas.push(p); else defesas[defesas.length - 1] += `, ${p}`;
  }
  for (const d of defesas) {
    const s = semAcento(d), partes = s.replace(/^\S+ (?:a|as|de) /, "").replace(/\s*\d+$/, "").split(/\s*,\s*|\s+e\s+/).map(p => p.replace(/^(?:de |a )?(?:efeitos? )?(?:de |a )?(?:dano (?:de )?)?/, "").trim());
    if (/^imunidade/.test(s)) for (const p of partes) {
      if (DANOS.includes(p)) res[p].imunidade = true;
      else if (IMUNIDADES[p]) IMUNIDADES[p].forEach(x => ic.add(x));
      else if (p) sobra.push(p);
    }
    else if (/^vulnerabilidade/.test(s)) partes.forEach(p => { if (DANOS.includes(p)) res[p].vulnerabilidade = true; });
    else if (/^reducao/.test(s)) {
      const valor = Number(s.match(/(\d+)(?:\s*\/|$)/)?.[1] ?? 0);
      const tipos = DANOS.filter(t => new RegExp(`\\b${t}\\b`).test(s.replace(/\/.*/, "")));
      // Com duas reduções gerais ("5 e 10/mágico") o campo fica com a que vale sempre.
      if (tipos.length) tipos.forEach(t => { res[t].base = valor; }); else res.dano.base ||= valor;
    }
  }
  system.tracos.ic.value = [...ic];
  // O que o sistema não tem em lista fica escrito.
  system.tracos.ic.custom = sobra.length ? sobra.map(p => originais(texto, p)).join("; ") : "";
}
const originais = (texto, p) => texto.slice(...(i => [i, i + p.length])(semAcento(texto).indexOf(p)));

/** "12m (8q), voo 18m" para os números de deslocamento. */
function lerDeslocamento(texto) {
  const m = { walk: 0, fly: 0, climb: 0, swim: 0, burrow: 0 };
  for (const p of texto.split(/,(?!\d)|;/)) {
    const valor = p.match(/(\d+(?:,\d)?)\s*m\b/);
    if (!valor) continue;
    const k = /v[oô]o/i.test(p) ? "fly" : /escal/i.test(p) ? "climb" : /nata/i.test(p) ? "swim" : /escav/i.test(p) ? "burrow" : "walk";
    m[k] ||= parseFloat(valor[1].replace(",", "."));
  }
  return m;
}

/** CD mais citada na ficha: o sistema tem uma só por criatura. A das magias vem primeiro. */
function cdDaFicha(habilidades) {
  const magias = habilidades.find(h => h.nome === "Magias")?.texto.match(/CD (\d+)/);
  if (magias) return Number(magias[1]);
  const conta = {};
  // Fora perícias comuns com CD fixa ("Percepção CD 35"), que não são testes contra a criatura.
  for (const h of habilidades) for (const m of h.texto.matchAll(/(?:Fort\w*|Ref\w*|Von\w*)[^.;]{0,25}?CD (\d+)/g)) conta[m[1]] = (conta[m[1]] ?? 0) + 1;
  if (!Object.keys(conta).length) for (const h of habilidades) for (const m of h.texto.matchAll(/(?<!Percepção )CD (\d+)/g)) conta[m[1]] = (conta[m[1]] ?? 0) + 1;
  return Number(Object.entries(conta).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? 0);
}

const ROTULO = { fort: "Fortitude", ref: "Reflexos", von: "Vontade" };
/** Teste de resistência do texto ("Ref CD 24 reduz à metade") no campo do item. */
function resistencia(texto, cd, magia) {
  // Só há um campo: com mais de um teste diferente, quem decide é o texto.
  const testes = [...texto.matchAll(/\b(Fort|Ref|Von)(?:itude|lexos|tade)?\b\s*(?:\(?CD (\d+)\)?\s*)?((?:reduz|evita|anula|desacredita|parcial)[^).;]{0,40})?/g)].filter(m => m[2] || m[3]);
  if (!testes.length || new Set(testes.map(m => m[1])).size > 1) return "";
  const [, qual, numero, efeito = ""] = testes[0];
  if (numero ? Number(numero) !== cd : !magia && !/Mente Alienígena/.test(texto)) return "";
  const curto = /metade/.test(efeito) ? "reduz à metade" : /^reduz/.test(efeito) ? "parcial" : efeito.split(" ")[0];
  return `${ROTULO[qual.toLowerCase()]} ${curto}`.trim();
}

/** Magia do compêndio do sistema, que tira o nome do dono ("Seta Infalível de Talude") ou o troca ("Soco de Arsenal"). */
function magiaOficial(nome) {
  const chave = semAcento(nome).replace(/^soco de arsenal$/, "soco do mestre").replace(/^explosao flamejante$/, "explosao de chamas"), nomes = Object.keys(INDICE.magias);
  return INDICE.magias[nomes.find(k => semAcento(k) === chave) ?? nomes.find(k => chave.startsWith(`${semAcento(k)} de `))];
}

/** Rolagens de dano e cura citadas no texto. */
function rolagens(texto) {
  const rolls = [], vistos = new Set(), dado = "(\\d+d\\d+(?:[+-]\\d+)?)";
  const por = (parts, nome) => { const k = JSON.stringify(parts); if (!vistos.has(k)) { vistos.add(k); rolls.push({ name: `${nome}${rolls.filter(r => r.name.startsWith(nome)).length ? ` ${rolls.filter(r => r.name.startsWith(nome)).length + 1}` : ""}`, key: `dano${rolls.length}`, type: "dano", parts, adaptavel: "", versatil: "" }); } };
  const tipo = t => DANOS.includes(semAcento(t ?? "")) ? semAcento(t) : "";
  const re = new RegExp(`${dado} (?:pontos? de (dano|vida)|PV)(?: (?:de )?(\\p{L}+))?(?:(?: e|,? mais) ${dado}(?: pontos? de dano)?(?: de (\\p{L}+)))?`, "gu");
  for (const m of texto.matchAll(re)) {
    const antes = texto.slice(Math.max(0, m.index - 40), m.index);
    if (/para diminuir|\bpor \d|em vez de|\+$/.test(antes)) continue;
    if (m[2] === "dano") por([[m[1], tipo(m[3])], ...(m[4] && tipo(m[5]) ? [[m[4], tipo(m[5])]] : [])], "Dano");
    else if (/(?:recupera|cura|ganha|recebe)m?\s*$/.test(antes)) por([[m[1], /tempor/.test(m[3] ?? "") ? "curatpv" : "curapv"]], "Cura");
    else if (/perdem?\s*$/.test(antes)) por([[m[1], "perda"]], "Perda");
  }
  return rolls;
}

function item(tipo, dono, nome, extra) {
  const i = copia(MODELO.itens[tipo]);
  i._id = id(`${dono._id}/${tipo}/${nome}/${dono.items.length}`);
  i.name = nome;
  i.sort = (dono.items.length + 1) * 100000;
  dono.items.push(i);
  extra(i, i.system);
  return i;
}

function execucao(acao) {
  const [quando, custo] = (acao ?? "").split(/,\s*/);
  return { execucao: EXECUCOES[semAcento(quando)] ?? (acao ? "" : "passive"), custo: Number((custo ?? acao ?? "").match(/(\d+) PM/)?.[1] ?? 0) };
}

const alcanceDe = texto => { const a = new Set([...texto.matchAll(/alcance (curto|médio|longo)/g)].map(m => ALCANCES[semAcento(m[1])])); return a.size === 1 ? [...a][0] : ""; };

/** Descrição em HTML de uma habilidade lida só do texto corrido. */
const paraHtml = h => `<p>${escapar(h.itens?.length ? h.texto.split("•")[0].trim() : h.texto)}</p>${h.itens?.length ? `<ul>${h.itens.map(i => `<li>${escapar(i)}</li>`).join("")}</ul>` : ""}`;

/** A regra antiga imprime o valor do atributo (18), e o sistema guarda o modificador (4); o tipo vem com nível e raça ("Osteon 11, Médio"). */
function regraAntiga(ficha) {
  for (const [k, v] of Object.entries(ficha.atributos)) if (v != null) ficha.atributos[k] = Math.floor((v - 10) / 2);
  let tipo = ficha.tipo.replace(/\s*\(alto\)/, "").replace(/,?\s*\d+(?=,|\s|$)/, "").replace(/,/g, "").trim();
  if (RACAS.test(semAcento(tipo))) tipo = tipo.replace(/^(.+?)(?:\s+(\S+))?$/, (_, a, b) => /^(minuscul|pequen|medi|grande|enorme|colossal)/.test(semAcento(b ?? "")) ? `Humanoide (${a.toLowerCase()}) ${b}` : `Humanoide (${`${a} ${b ?? ""}`.trim().toLowerCase()})`);
  ficha.tipo = tipo;
}

function gerar(ficha) {
  if (ficha.nivel >= 3) regraAntiga(ficha);
  for (const h of ficha.habilidades) h.html ??= paraHtml(h);
  const fonte = `${ficha.fonte.replace(/^T20 - /, "")} (pág. ${ficha.pagina})`;
  const ator = {
    folder: null, name: ficha.nome, type: "npc", img: imagem(ficha), system: copia(MODELO.system), prototypeToken: copia(MODELO.prototypeToken),
    items: [], effects: [], flags: { "dramatis-arton": { fonte } }, _stats: copia(MODELO._stats), ownership: { default: 0 }, _id: id(`${ficha.fonte}/${ficha.nome}`), sort: 0
  };
  const s = ator.system, tipo = semAcento(ficha.tipo);

  for (const [k, v] of Object.entries(ficha.atributos)) if (s.atributos[k]) s.atributos[k].base = v ?? 0;
  s.attributes.nd = ficha.nd;
  // Os navios fantasmas não têm PV no livro (são imunes a dano): 1 PV evita que o token apareça como morto.
  Object.assign(s.attributes.pv, { value: ficha.pv ?? 1, max: ficha.pv ?? 1 });
  // Na Dragão Brasil é a revista que esqueceu os PV.
  if (ficha.pv == null && !/^Dragão Brasil/.test(ficha.fonte)) s.tracos.resistencias.dano.imunidade = true;
  Object.assign(s.attributes.pm, { value: ficha.pm ?? 0, max: ficha.pm ?? 0 });
  s.attributes.cd = cdDaFicha(ficha.habilidades);
  Object.assign(s.attributes.movement, lerDeslocamento(ficha.deslocamento));
  const [tamanho, largura] = TAMANHOS[tipo.replace(/\b(medi|pequen|minuscul)a\b/, "$1o").match(/minusculo|pequeno|medio|grande|enorme|colossal/)?.[0] ?? "medio"];
  s.tracos.tamanho = tamanho;

  const sentidos = semAcento(ficha.sentidos ?? ""), cegas = sentidos.match(/percepcao as cegas(?: \((curto|medio|longo)[^)]*\))?/);
  s.attributes.sentidos.value = [["escuro", /visao no escuro/], ["penumbra", /penumbra/], ["faro", /faro/], ["cegas", /cegas/]].filter(([, r]) => r.test(sentidos)).map(([k]) => k);
  s.attributes.sentidos.custom = [ficha.sentidos?.match(/percepção às cegas \([^)]*\)/)?.[0], ficha.sentidos?.match(/^\(([^)]*)\)/)?.[1]?.replace(/^/, "Percepção ")].filter(Boolean).join("; ");

  Object.assign(s.detalhes, {
    tipo: tipoDe(tipo), raca: ficha.tipo.match(/\(([^)]*)\)/)?.[1] ?? "", role: ficha.papel ?? "",
    equipamento: ficha.equipamento ?? "", tesouro: ficha.tesouro ?? "", resistencias: ficha.defesas ?? "", ataquescac: ficha.corpoACorpo ?? "", ataquesad: ficha.aDistancia ?? "",
    movimento: ficha.deslocamento
  });
  aplicarDefesas(s, ficha.defesas ?? "");

  const { conhecidas, oficios } = lerPericias(ficha.pericias ?? "");
  const alvo = { ...conhecidas, fort: ficha.fort, refl: ficha.ref, vont: ficha.von, inic: ficha.iniciativa, perc: ficha.percepcao };
  const cac = lerAtaques(ficha.corpoACorpo ?? ""), ad = lerAtaques(ficha.aDistancia ?? "");
  if (cac.length) alvo.luta ??= cac[0].bonus ?? undefined;
  if (ad.length) alvo.pont ??= ad[0].bonus;
  for (const k of Object.keys(conhecidas)) s.pericias[k].treinado = true;
  oficios.forEach(([nome], n) => {
    s.pericias[`ofi${n}`] = { ...copia(MODELO.system.pericias.ofi0), treinado: true, st: true, custom: true, label: nome };
  });
  // Defesa e perícias: a base completa o que falta para dar o número do livro.
  const conta = totais(ator);
  s.attributes.defesa.base += ficha.defesa - conta.defesa;
  for (const [k, v] of Object.entries(alvo)) if (v != null) s.pericias[k].outros += v - conta.pericias[k];
  oficios.forEach(([, v], n) => { s.pericias[`ofi${n}`].outros += v - conta.pericias[`ofi${n}`]; });

  const arma = (a, pericia) => {
    const base = INDICE.armas[Object.keys(INDICE.armas).find(k => semAcento(k) === semAcento(a.nome)) ?? Object.keys(INDICE.armas).filter(k => semAcento(a.nome).startsWith(`${semAcento(k)} `)).sort((x, y) => y.length - x.length)[0]];
    item("arma", ator, a.forma ? `${a.nome} (${a.forma.toLowerCase()})` : a.nome, (i, w) => {
      const chave = semAcento(a.nome), natural = !base;
      const padrao = base?.dano || DANO_NATURAL[chave] || DANO_NATURAL[chave.split(" ")[0]] || (/^(machado|espada|lamina|gadanho|adaga)/.test(chave) ? "corte" : "") || "impacto";
      i.img = base?.img ?? icone(a.nome, "arma");
      const partes = a.partes.map(([dado, t], n) => [dado, t || (n ? "" : padrao)]);
      w.rolls[0].parts = [["1d20", ""], [pericia, ""], [String(a.bonus == null ? 0 : a.bonus - alvo[pericia] || 0), ""]];
      if (partes.length) w.rolls[1].parts = [...partes, ["", ""]]; else w.rolls.splice(1);
      const longe = pericia === "pont";
      const alcance = semAcento(a.alcance), curto = ALCANCES[alcance];
      Object.assign(w, {
        source: fonte, criticoM: a.criticoM, criticoX: a.criticoX, ataques: a.qtd,
        alcance: curto ?? (longe ? base?.alcance || "short" : ""), proficiencia: natural ? "natural" : base.proficiencia,
        proposito: longe ? (["disparo", "arremesso"].includes(base?.proposito) ? base.proposito : natural ? "disparo" : "arremesso") : "corpo-a-corpo", empunhadura: base?.empunhadura ?? "leve"
      });
      const notas = [...a.notas, ...(a.alcance && !curto ? [`alcance ${a.alcance}`] : [])];
      if (notas.length) w.description.value = `<p>${escapar(notas.join(", ").replace(/^./, c => c.toUpperCase()))}.</p>`;
    });
  };
  // "Espada e garra ou duas garras": a mesma arma com os mesmos números vira um item só, com o maior número de ataques.
  const juntar = lista => lista.reduce((l, a) => {
    const igual = l.find(b => ["nome", "forma", "bonus", "criticoM", "criticoX"].every(k => a[k] === b[k]) && JSON.stringify(a.partes) === JSON.stringify(b.partes));
    if (igual) igual.qtd = Math.max(igual.qtd, a.qtd); else l.push(a);
    return l;
  }, []);
  // "Quatro caudas (veja Múltiplas Caudas)": o dano de cada cauda está na habilidade.
  const porHabilidade = lista => lista.flatMap(a => {
    const opcoes = a.partes.length ? [] : ficha.habilidades.flatMap(h => h.itens ?? []).map(t => t.match(/^([^.]+)\. Dano ([^.(]+)/)).filter(Boolean);
    return opcoes.length ? opcoes.map(([, nome, dano]) => ({ ...a, ...lerDano(dano.replace("esmagamento", "impacto")), nome, qtd: 1 })) : [a];
  });
  juntar(porHabilidade(cac)).forEach(a => arma(a, "luta"));
  juntar(ad).forEach(a => arma(a, "pont"));

  // Lista de magias, também com outro nome ("Cavaleiro Místico"): todos os itens têm execução e custo, e o sistema conhece algum.
  const ehMagia = i => /^.+? \([^)]*\d+ PM[^)]*\)/.test(i), conhecida = i => { const n = semAcento(i.split(" (")[0]); return Object.keys(INDICE.magias).some(k => semAcento(k) === n); };
  for (const h of ficha.habilidades) {
    const listaDeMagias = /^(Outras Magias|Magias Conhecidas|Magia Inerente|Magias)$/.test(h.nome);
    const porCirculo = listaDeMagias && !h.itens?.length && /\dº — /.test(h.texto);
    const comMagias = h.itens?.length && (h.nome === "Magias" || (h.itens.every(ehMagia) && h.itens.some(conhecida)));
    item("poder", ator, h.nome, (i, p) => {
      i.img = icone(h.nome, "poder");
      p.source = fonte;
      // Cada magia vira um item próprio; aqui fica só a abertura ("Como um clérigo de 5º nível").
      p.description.value = comMagias ? h.html.replace(/<ul>[\s\S]*$/, "") : porCirculo ? `<p>${escapar(h.texto.replace(/\s*1º — [\s\S]*$/, ""))}</p>` : h.html;
      Object.assign(p.ativacao, comMagias ? { execucao: "passive" } : execucao(h.acao));
      if (/^\+\d+ PM$|\bPV\b/.test(h.acao ?? "")) p.ativacao.special = h.acao;
      if (comMagias) return;
      p.alcance = alcanceDe(h.texto);
      p.resistencia.txt = resistencia(h.texto, s.attributes.cd, false);
      p.rolls = rolagens(h.texto);
      if (h.magica) p.description.value += "<p><em>Habilidade mágica.</em></p>";
    });
    if (comMagias) for (const linha of h.itens) magia(linha, h.nome);
    if (porCirculo) for (const [, lista] of h.texto.matchAll(/\dº — ([^;.]+)/g)) lista.split(/,\s*/).forEach(magiaDoSistema);
  }

  // "2º — Bola de Fogo, Velocidade": o livro só dá o nome. Os números básicos e o texto são os do compêndio do sistema.
  function magiaDoSistema(citada) {
    const [, nome, limite] = citada.trim().replace(/\*/g, "").match(/^(.+?)(?: \(([^)]*)\))?$/), oficial = magiaOficial(nome);
    if (!oficial) throw new Error(`Magia fora do sistema em ${ficha.nome}: ${citada}`);
    item("magia", ator, nome, (i, g) => {
      i.img = oficial.img;
      Object.assign(g, { tipo: oficial.tipo, circulo: Number(oficial.circulo), escola: oficial.escola, source: fonte, alcance: oficial.alcance, area: oficial.area });
      g.description.value = `<p>${limite ? `${escapar(limite.replace(/^./, c => c.toUpperCase()))}. ` : ""}Efeito: @UUID[Compendium.tormenta20.magias.Item.${oficial.id}]{${nome}}.</p>`;
      Object.assign(g.ativacao, { execucao: oficial.execucao, custo: oficial.custo });
      g.duracao.units = oficial.duracao;
      g.resistencia.txt = oficial.resistencia;
      g.rolls = oficial.rolls.map((r, n) => ({ name: r.name, key: `dano${n}`, type: r.type, parts: r.parts, adaptavel: "", versatil: "" }));
    });
  }

  function magia(linha) {
    const m = linha.match(/^(.+?) \(([^,)]+)(?:, (\d+) PM)?,?\s*([^)]*)\)\s*([\s\S]*)$/);
    if (!m) throw new Error(`Magia que não consegui ler em ${ficha.nome}: ${linha.slice(0, 80)}`);
    let [, nome, acao, custo, resto, texto] = m;
    // O asterisco remete a uma nota de rodapé ("*Veja Ameaças de Arton").
    nome = nome.replace(/\*$/, "");
    // Livro sem a execução: "Localização (12 PM)".
    if (/^\d+ PM$/.test(acao)) [acao, custo] = ["Padrão", parseInt(acao, 10)];
    const oficial = magiaOficial(nome);
    item(oficial ? "magia" : "poder", ator, nome, (i, g) => {
      i.img = oficial?.img ?? "systems/tormenta20/icons/poderes/ameacas/magias.webp";
      if (oficial) Object.assign(g, { tipo: oficial.tipo, circulo: Number(oficial.circulo), escola: oficial.escola });
      g.source = fonte;
      g.description.value = `<p>${escapar(texto)}</p>`;
      Object.assign(g.ativacao, { execucao: EXECUCOES[semAcento(acao)] ?? "action", custo: Number(custo ?? 0) });
      g.duracao.units = /sustentada/.test(resto) ? "sust" : /(?:até o fim da|pela) cena/i.test(texto) ? "scene" : "inst";
      g.alcance = alcanceDe(texto) || (/adjacente/.test(texto) ? "touch" : "");
      g.resistencia.txt = resistencia(texto, s.attributes.cd, true);
      g.rolls = rolagens(texto);
    });
  }

  const t = ator.prototypeToken;
  Object.assign(t, { name: ficha.nome, width: largura, height: largura, disposition: -1 });
  t.texture.src = ator.img;
  const escuro = s.attributes.sentidos.value.includes("escuro"), alcanceCegas = cegas && { curto: 9, medio: 30, longo: 90 }[cegas[1]];
  Object.assign(t.sight, { enabled: true, range: Math.max(escuro ? 30 : 0, alcanceCegas || 0) });
  fillKeys(ator);
  return ator;
}

/** Campanhas publicadas em várias revistas: um nome só gera os atores de todas. Onde cada ficha fica está em destino.mjs. */
const CAMPANHAS = {
  "Duelo de Dragões": (n, f) => /^Revista T20/.test(f) && n <= 20,
  "Fulgor dos Deuses": (n, f) => /^Revista T20/.test(f) && n >= 21,
  "Dragão Brasil": (n, f) => /^Dragão Brasil/.test(f) && n >= 184,
  "Dragão Brasil (regra antiga)": (n, f) => /^Dragão Brasil/.test(f) && n < 184,
  "Blog Jambô": (n, f) => /^Blog Jambô/.test(f),
  "Fim dos Tempos": ["T20 - Fim dos Tempos Arco 1", "T20 - Fim dos Tempos Arco 2"]
};
const FICHAS = path.join(ROOT, "dados", "fichas", "fichas");
const lerLivro = f => { const d = JSON.parse(fs.readFileSync(path.join(FICHAS, f), "utf8")); return Array.isArray(d) ? d : d.fichas; };

const [livro, ...opcoes] = process.argv.slice(2);
if (!livro) { console.error('Diga o livro ou a campanha: node tools/fichas/gerar-atores.mjs "T20 - Bestiário de Arton"'); process.exit(1); }
const daCampanha = CAMPANHAS[livro];
const arquivos = Array.isArray(daCampanha) ? daCampanha.map(l => `${l}.json`) : daCampanha ? fs.readdirSync(FICHAS).filter(f => daCampanha(Number(f.match(/#(\d+)/)?.[1]), f)).sort() : [`${livro}.json`];
const fichas = arquivos.flatMap(lerLivro);

// Fichas com o mesmo nome (a personagem volta mais forte em outra aventura): o ND, ou a revista, separa uma da outra.
const iguais = Map.groupBy(fichas, f => f.nome);
for (const [nome, grupo] of iguais) {
  if (grupo.length === 1) continue;
  const porNd = new Set(grupo.map(f => f.nd)).size === grupo.length;
  for (const f of grupo) f.nome = `${nome} (${porNd ? `ND ${f.nd}` : f.fonte.match(/#\d+/)?.[0] ?? `pág. ${f.pagina}`})`;
}
// Fichas que já estão em src/packs, do módulo original ou de outra fonte.
const { noModulo } = ler("./correcoes.json"), fontes = new Set(fichas.map(f => f.fonte.replace(/^T20 - /, "")));
const atores = listJson(SRC).map(arquivo => ({ arquivo, doc: JSON.parse(fs.readFileSync(arquivo, "utf8")) })).filter(a => a.doc.type === "npc");
const fonteDe = d => (d.flags?.["dramatis-arton"]?.fonte ?? "").replace(/ \(pág\. .*$/, "");
const outros = atores.map(a => a.doc).filter(d => !fontes.has(fonteDe(d))), arquivoDe = new Map(atores.map(a => [a.doc._id, a]));
const chaveNome = nome => semAcento(nome).replace(/[^a-z0-9]+/g, " ").trim();
const jaTem = f => outros.some(d => chaveNome(d.name) === chaveNome(noModulo[`${f.fonte}|${f.nome}`] ?? f.nome) && (d.system.attributes.nd === f.nd || (d.system.attributes.pv.max === f.pv && f.pv > 100)));

let feitos = 0, mantidos = 0;
const deFora = [];
for (const f of fichas) {
  if (jaTem(f)) { deFora.push(f.nome); continue; }
  // Outra versão da mesma criatura já está no compêndio: o ND separa uma da outra.
  if (outros.some(d => chaveNome(d.name) === chaveNome(f.nome))) f.nome += ` (ND ${f.nd})`;
  const ator = gerar(f), jaFeito = arquivoDe.get(ator._id);
  if (jaFeito && !opcoes.includes("--refazer")) { mantidos++; continue; }
  // Uma ficha refeita fica na pasta em que já estava, mesmo que alguém a tenha mudado de lugar.
  let arquivo = jaFeito?.arquivo;
  if (jaFeito) ator.folder = jaFeito.doc.folder;
  else {
    const { pack, pastas } = destino({ fonte: f.fonte.replace(/^T20 - /, ""), pagina: f.pagina, nd: f.nd, tipo: ator.system.detalhes.tipo });
    const { dir, folder } = criarPastas(pack, pastas, copia(MODELO._stats));
    ator.folder = folder;
    arquivo = path.join(dir, `${safeName(ator.name)}_${ator._id}.json`);
  }
  fs.writeFileSync(arquivo, `${JSON.stringify(ator, null, 2)}\n`);
  feitos++;
}
console.log(`${feitos} atores gravados em src/packs${mantidos ? `; ${mantidos} já existiam e ficaram como estavam` : ""}.`);
if (deFora.length) console.log(`Já estavam em src/packs, de outra fonte: ${deFora.join("; ")}.`);
