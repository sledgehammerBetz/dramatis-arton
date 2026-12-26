// Extrai as fichas de criaturas dos livros e resolve as repetidas pela ordem de prioridade.
//
//   node tools/fichas/extrair.mjs <pasta dos textos (_TEXTO)> [<pasta do pdf-negrito.py>]
//
// Saída em dados/fichas/:
//   fichas/<fonte>.json   a ficha completa, só da versão que vale
//   catalogo.json         todas as fichas, com a versão que vale e as que perderam
//   CATALOGO.md           o mesmo resumo para ler
import { emendador, mesclar, montarFicha, porQuadros } from "./fontes.mjs";
import fs from "node:fs";
import path from "node:path";
import { ROOT, SRC, listJson, readModule, safeName } from "../lib.mjs";
import { lerFichas } from "./parser.mjs";

const [pastaTexto, pastaPdf] = process.argv.slice(2);
if (!pastaTexto) { console.error("Uso: node tools/fichas/extrair.mjs <pasta _TEXTO> [<pasta do pdf-negrito.py>]"); process.exit(1); }
const SAIDA = path.join(ROOT, "dados", "fichas");
const QUADROS = JSON.parse(fs.readFileSync(new URL("./quadros.json", import.meta.url), "utf8"));
const CORRECOES = JSON.parse(fs.readFileSync(new URL("./correcoes.json", import.meta.url), "utf8"));

export const NIVEIS = {
  1: "Oficial, Jogo do Ano",
  2: "Extra, Jogo do Ano",
  3: "Oficial, Tormenta20",
  4: "Extra, Tormenta20"
};
/** Última Dragão Brasil com fichas na regra anterior ao Jogo do Ano (atributos como "For 18"). */
const ULTIMA_DB_ANTIGA = 183;

/** Nome, edição, nível e desempate de uma fonte, pelo caminho dela na pasta. */
export function fonteDe(rel) {
  const arquivo = path.basename(rel, ".md");
  const db = arquivo.match(/^DB #(\d+)/);
  if (db) {
    const jda = Number(db[1]) > ULTIMA_DB_ANTIGA;
    return { nome: `Dragão Brasil #${db[1]}`, nivel: jda ? 2 : 4, ordem: 1000 - Number(db[1]) };
  }
  const jda = rel.includes("Jogo_do_Ano");
  // As Aventuras Breves do blog estão na pasta do Jogo do Ano, mas as fichas usam a regra anterior.
  if (/Blog Jambô/.test(rel)) return { nome: `Blog Jambô - ${arquivo}`, nivel: 4, ordem: 2000 };
  // No mesmo nível: livro básico, suplementos e por último as aventuras.
  const ordem = /Livro Básico/.test(arquivo) ? 0 : /Só Aventuras/.test(arquivo) ? 2 : /Suplementos/.test(rel) && !/Coração de Rubi/.test(arquivo) ? 1 : 2;
  return { nome: arquivo + (jda ? "" : " (1ª versão)"), nivel: jda ? 1 : 3, ordem };
}

const chave = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const FRACOES = { "½": "1/2", "¼": "1/4", "⅓": "1/3", "⅛": "1/8" };
const MINUSCULAS = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "à", "em", "com", "para", "no", "na", "por"]);

/** Tira sujeira de título e passa nomes em caixa alta (ou toda minúscula) para o padrão dos livros. */
export function arrumarNome(nome) {
  let s = nome.replace(/^(?:(?:NPCs? e )?Criaturas\s+|Breves Jornadas\s+(?:ND\s*\S+\s+)?)+/i, "").replace(/\s*\bTormenta\s?20\b\s*/gi, " ").replace(/\s*ND\s*[:–—-].*$/, "").replace(/[\s,|]+$/, "").replace(/\s+/g, " ").replace(/\s+,/g, ",").replace(/,(?=\S)/g, ", ").replace(/([a-zà-ÿ])- (?=[A-ZÀ-Ý])/g, "$1-").trim();
  // "Piratas Piratas": título impresso duas vezes por causa da sombra da letra.
  const meio = s.match(/^(.{4,}) \1$/i);
  if (meio) s = meio[1];
  const letras = s.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (letras && (letras === letras.toUpperCase() || letras === letras.toLowerCase()))
    s = s.toLowerCase().split(" ").map((w, i) => (i && MINUSCULAS.has(w) ? w : w.replace(/[a-zà-ÿ]/, c => c.toUpperCase()))).join(" ");
  // "Kallyagrai do fogo superior": alguns livros só põem a primeira maiúscula.
  return s.split(" ").map((w, i) => (i && MINUSCULAS.has(w) ? w : w.replace(/^[(“"]?[a-zà-ÿ]/, c => c.toUpperCase()))).join(" ");
}

const peso = fichas => fichas.reduce((s, f) => s + f.avisos.reduce((n, a) => n + (a === "nome pela posição" ? 0.5 : 1), 0), 0);

/** Lê um livro; nas páginas com problema, testa a ordem de colunas do PDF e fica com a melhor leitura. */
function lerLivro(texto, pdf) {
  let trocar = new Set(), fichas = lerFichas(texto, pdf, trocar), melhor = peso(fichas);
  if (!pdf) return fichas;
  const paginas = new Set(fichas.filter(f => f.avisos.length).flatMap(f => [f.pagina, f.pagina + 1]));
  for (const p of paginas) {
    if (!pdf[p]) continue;
    const teste = new Set([...trocar, p]), novas = lerFichas(texto, pdf, teste), n = peso(novas);
    if (n < melhor && novas.length >= fichas.length) { trocar = teste; fichas = novas; melhor = n; }
  }
  return fichas;
}

/** Diferença entre a página do PDF e a impressa, pela numeração que aparece sozinha nas páginas. */
function deslocamentoDePagina(texto) {
  const votos = new Map();
  for (const bloco of texto.split(/^<!-- página /m).slice(1)) {
    const p = parseInt(bloco, 10);
    for (const m of bloco.matchAll(/^\s*(\d{1,3})\s*$/gm)) {
      const d = p - Number(m[1]);
      if (Math.abs(d) <= 6) votos.set(d, (votos.get(d) ?? 0) + 1);
    }
  }
  const [d, n] = [...votos].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
  return n >= 5 ? d : 0;
}

const listar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? listar(path.join(d, e.name)) : e.name.endsWith(".md") && !e.name.startsWith("_") ? [path.join(d, e.name)] : []));

const todas = [], excluidas = [], heranca = [], usadas = new Set();
/**
 * Acerta habilidades que o PDF misturou com caixas e legendas da página.
 * `acertos`: { "nome lido (ou o começo dele)": null | acerto | [acertos] }. null tira a habilidade.
 * Acerto: { nome, acao, texto, cortar: [[de, até]], trocar: [[de, para]], juntar }. `cortar` tira do trecho "de" até
 * antes do "até" ("" é o começo ou o fim do texto); `juntar` leva o resultado para o fim da habilidade citada.
 * Uma lista no lugar do objeto substitui todas as habilidades da ficha.
 */
function acertarHabilidades(lidas, acertos, id) {
  if (Array.isArray(acertos)) return acertos;
  const saida = [], usados = new Set();
  for (const h of lidas) {
    const k = Object.keys(acertos).find(k => !usados.has(k) && h.nome.startsWith(k));
    if (k === undefined) { saida.push({ ...h }); continue; }
    usados.add(k);
    for (const a of [acertos[k] ?? []].flat()) {
      let texto = a.texto ?? h.texto;
      const achar = (t, de = 0) => { const p = texto.indexOf(t, de); if (p < 0) console.warn(`Trecho não achado em ${id}, ${h.nome}: ${t}`); return p; };
      for (const [de, ate] of a.cortar ?? []) {
        const p = de ? achar(de) : 0, q = p < 0 ? -1 : ate ? achar(ate, p) : texto.length;
        if (q >= 0) texto = texto.slice(0, p) + texto.slice(q);
      }
      for (const [de, para] of a.trocar ?? []) if (achar(de) >= 0) texto = texto.replaceAll(de, para);
      texto = texto.replace(/\s+/g, " ").trim();
      const alvo = a.juntar && saida.find(s => s.nome === a.juntar);
      if (alvo) alvo.texto = `${alvo.texto} ${texto}`.trim();
      else if (texto === h.texto) saida.push({ ...h, nome: a.nome ?? h.nome, acao: "acao" in a ? a.acao : h.acao });
      else saida.push({ nome: a.nome ?? h.nome, acao: "acao" in a ? a.acao : h.acao, texto });
    }
  }
  for (const k of Object.keys(acertos)) if (!usados.has(k)) console.warn(`Habilidade não achada em ${id}: ${k}`);
  return saida;
}

/** A Dragão Brasil e o blog não seguem um padrão só de escrita: nomes em maiúsculas, ação dentro do nome e magias soltas viram o formato dos livros. */
function arrumarRevista(ficha) {
  // Letras juntadas pela fonte ("ﬁca"), o quadradinho de fim de seção e a letra do ícone grudada na palavra ("fredução").
  const limpar = s => s.replace(/ﬁ/g, "fi").replace(/ﬂ/g, "fl").replace(/\s*■/g, "").replace(/(^|[\s,])[fi](?=(?:redução|fortificação)\b)/g, "$1");
  for (const [k, v] of Object.entries(ficha)) if (typeof v === "string") ficha[k] = limpar(v);
  for (const k of ["corpoACorpo", "aDistancia", "defesas", "sentidos", "pericias"]) if (ficha[k]) ficha[k] = ficha[k].replace(/^[\s.;,]+|[\s.;,]+$/g, "");
  for (const k of ["corpoACorpo", "aDistancia"]) if (ficha[k]) ficha[k] = ficha[k].replace(/[[(]bando[\])]\s*/gi, "").replace(/\*(?= x?\d| \+)/g, "").replace(/\)\. Veja .*$/, ")");
  ficha.nome = ficha.nome.replace(/\s*[-–:]$/, "");
  ficha.equipamento = ficha.equipamento?.replace(/\.\s*Tesouro (?:Padrão|Metade|Dobro|Nenhum)\b[\s\S]*$/, "");
  // Papel escrito em vez do ícone: "Médio (lacaio)", "média, solo.".
  const PAPEIS = { lacaio: "lackey", especialista: "special", especial: "special", solo: "solo" };
  ficha.tipo = ficha.tipo.replace(/^Humanóide/, "Humanoide").replace(/^(humano|humana) (?=m[ée]di)/i, m => ficha.nivel < 3 ? `Humanoide (${m.trim().toLowerCase()}) ` : m).replace(/[\s,]*[([]?\b(lacaio|especialista|especial|solo)\b[)\].]*$/i, (_, p) => { ficha.papel = PAPEIS[p.toLowerCase()]; return ""; }).replace(/(?<!\([^)]*)\)$/, "").replace(/( (?:Minúscul|Pequen|Médi|Grande|Enorme|Colossal)[oa]?) [A-Z](?: \S)+$/, "$1");
  const saida = [];
  for (const lida of ficha.habilidades) {
    const h = { ...lida }, mudar = texto => { h.texto = texto; delete h.html; h.itens = texto.includes("• ") ? texto.split(/\s*• /).slice(1) : undefined; };
    h.nome = limpar(h.nome);
    if (h.texto !== limpar(h.texto)) mudar(limpar(h.texto));
    // Repetição da linha de ataque, e linhas de números com o título quebrado ("Deslocament o").
    if (/^(ataque corpo a corpo|deslocament|ponto de vida)$/i.test(h.nome)) continue;
    if (h.nome === "Ataque" && !ficha.corpoACorpo) { ficha.corpoACorpo = h.texto.replace(/\.$/, ""); continue; }
    // Opções de uma habilidade, lidas como habilidades sem nome.
    if (h.nome === "•" && saida.length) {
      const dona = saida.at(-1);
      dona.itens = [...(dona.itens ?? []), h.texto];
      dona.texto += ` • ${h.texto}`;
      delete dona.html;
      continue;
    }
    h.nome = h.nome.replace(/^•\s*/, "").replace(/\s*[-–:]$/, "");
    const [, nome, acao] = h.nome.match(/^(.+?) \(([^()]*(?:PM\+?|livre|padrão|movimento|completa|reação)[^()]*)\)\*?$/i) ?? [];
    if (nome) [h.nome, h.acao] = [nome, acao];
    if (h.nome === h.nome.toUpperCase() && h.nome.length > 3) h.nome = arrumarNome(h.nome);
    if (h.acao && h.acao === h.acao.toUpperCase() && /[A-Z]{4}/.test(h.acao)) h.acao = h.acao.toLowerCase().replace(/\bpm\b/g, "PM");
    if (/^[:.–—]\s/.test(h.texto)) mudar(h.texto.replace(/^[:.–—]\s+/, "").replace(/^\p{Ll}/u, c => c.toUpperCase()));
    if (h.itens === undefined && h.texto.includes("• ")) mudar(h.texto);
    // Magia impressa como habilidade logo depois de "Magias".
    const anterior = saida.at(-1);
    if (nome && anterior?.nome === "Magias" && /PM/.test(acao)) {
      anterior.itens = [...(anterior.itens ?? []), `${h.nome} (${acao}) ${h.texto}`];
      anterior.texto += ` • ${anterior.itens.at(-1)}`;
      delete anterior.html;
      continue;
    }
    saida.push(h);
    const outras = h.nome !== "Outras Magias" ? h.texto.search(/\bOutras Magias:?\s+\d/) : -1;
    if (outras >= 0) {
      const resto = h.texto.slice(outras).replace(/^Outras Magias:?\s+/, "");
      mudar(h.texto.slice(0, outras).trim());
      saida.push({ nome: "Outras Magias", acao: null, texto: resto });
    }
  }
  ficha.habilidades = saida;
  // "1 – enfeitiçar, sono; 2- imobilizar" no formato "1º — Enfeitiçar, Sono; 2º — Imobilizar".
  for (const h of saida) if (/^(Magias?|Outras Magias|Magia Inerente|Magias Conhecidas)$/.test(h.nome) && /^\d\s*[ºª°]?\s*[-–—]/.test(h.texto)) {
    const texto = h.texto.replace(/(^|[;,]\s*)(\d)\s*[ºª°]?\s*[-–—]\s*/g, (_, antes, n) => `${antes && "; "}${n}º — `).replace(/(— |, )(\p{Ll})/gu, (_, a, c) => a + c.toUpperCase());
    if (texto !== h.texto) { h.texto = texto; delete h.html; }
  }
}

for (const arq of listar(pastaTexto).sort()) {
  const rel = path.relative(pastaTexto, arq).split(path.sep).join("/");
  const fonte = fonteDe(rel);
  const excluirFonte = CORRECOES.fontes[fonte.nome];
  const jsonPdf = pastaPdf && path.join(pastaPdf, rel.replace(/\.md$/, ".json"));
  const pdf = jsonPdf && fs.existsSync(jsonPdf) ? JSON.parse(fs.readFileSync(jsonPdf, "utf8")) : null;
  const texto = fs.readFileSync(arq, "utf8");
  const desloc = deslocamentoDePagina(texto);
  const vistos = new Map();
  // Leitura por fontes (livro-fontes.py), quando houver: separa a ficha das caixas e legendas da página.
  const jsonFontes = jsonPdf?.replace(/\.json$/, ".fontes.json");
  const emendar = jsonFontes && fs.existsSync(jsonFontes) && emendador(texto);
  const montadas = emendar ? JSON.parse(fs.readFileSync(jsonFontes, "utf8")).map(l => montarFicha(l, emendar)) : null;
  for (const f of lerLivro(texto, pdf)) {
    // A correção é identificada por fonte, página do PDF, Defesa e PV ("#2" na segunda igual da página).
    let id = `${fonte.nome}|${f.pagina}|${f.defesa}|${f.pv}`;
    vistos.set(id, (vistos.get(id) ?? 0) + 1);
    if (vistos.get(id) > 1) id += `#${vistos.get(id)}`;
    const c = CORRECOES.fichas[id];
    if (c) usadas.add(id);
    const motivo = excluirFonte ?? c?.excluir;
    // nomeDoTexto: a linha de cima do título era de outra seção, não parte do nome.
    // depois: acertos feitos por cima da leitura por fontes ({ campos da ficha, habilidades, soAte, camposDe, magiasDe }).
    const { excluir, aceitar, nomeDoTexto, habilidades, depois, ...mudancas } = c ?? {};
    const { nomeNoTexto, ...lida } = f;
    const ficha = { ...lida, nome: arrumarNome(nomeDoTexto ? nomeNoTexto : f.nome), ...mudancas };
    if (habilidades) ficha.habilidades = acertarHabilidades(f.habilidades, habilidades, id);
    if (FRACOES[ficha.nd]) ficha.nd = FRACOES[ficha.nd];
    if (c) ficha.avisos = ficha.avisos.filter(a => !(a === "nome pela posição" || (a === "sem nome" && c.nome) || (a === "sem ND" && "nd" in c) || (a === "sem linha de tipo" && c.tipo) || (a === "sem atributos" && c.atributos) || (a === "atributos incompletos" && c.atributos) || (a === "conferir habilidades" && habilidades) || (a === "sem PV" && ("pv" in c || c.pvTexto)) || (c.aceitar ?? []).includes(a)));
    const pagina = f.pagina - desloc;
    Object.assign(ficha, { id, fonte: fonte.nome, paginaPdf: f.pagina, pagina, nivel: fonte.nivel, ordem: fonte.ordem });
    if (montadas && !motivo && !mesclar(ficha, montadas)) console.warn(`Sem par na leitura por fontes: ${ficha.nome}`);
    if (depois) {
      const { habilidades: acertos, magiasDe, soAte, camposDe, ...campos } = depois;
      Object.assign(ficha, campos);
      if (acertos) ficha.habilidades = acertarHabilidades(ficha.habilidades, acertos, id);
      // soAte: o que vem depois dessa habilidade já é outra seção do livro.
      if (soAte) ficha.habilidades.length = ficha.habilidades.findIndex(h => h.nome === soAte) + 1;
      if (camposDe) { const [nome, quais] = camposDe, de = todas.findLast(f => f.fonte === fonte.nome && f.nome === nome); for (const k of quais) ficha[k] = de[k]; }
      if (magiasDe) heranca.push([ficha, magiasDe]);
    }
    if (/^(Dragão Brasil|Blog)/.test(fonte.nome)) arrumarRevista(ficha);
    if (!motivo) porQuadros(ficha, QUADROS[fonte.nome] ?? []);
    if (motivo) excluidas.push({ nome: ficha.nome, fonte: `${fonte.nome} (pág. ${pagina})`, motivo });
    else todas.push(ficha);
  }
}
// "Magias: como Fulana" repete a lista de outra ficha do mesmo livro.
for (const [ficha, nome] of heranca) {
  const de = todas.find(f => f.fonte === ficha.fonte && f.nome === nome)?.habilidades.find(h => h.nome === "Magias"), para = ficha.habilidades.find(h => h.nome === "Magias");
  if (!de || !para) { console.warn(`Magias de ${nome} não achadas para ${ficha.nome}`); continue; }
  para.itens = [...de.itens];
  para.texto += de.itens.map(i => ` • ${i}`).join("");
  para.html += de.html.match(/<ul>[\s\S]*$/)[0];
}
for (const id of Object.keys(CORRECOES.fichas)) if (!usadas.has(id)) console.warn(`Correção sem ficha correspondente: ${id}`);

// Repetidas: mesmo nome. Vale a de nível mais alto; no mesmo nível, a ordem de `fonteDe`.
const grupos = new Map();
for (const f of todas) {
  const k = chave(f.nome) || f.id;
  if (!grupos.has(k)) grupos.set(k, []);
  grupos.get(k).push(f);
}
const mesma = (a, b) => a.nd === b.nd && a.defesa === b.defesa && a.pv === b.pv;
// Fichas que o Dramatis Arton já tem em src/packs, por nome.
const doModulo = new Map();
for (const pack of readModule().packs.filter(p => p.type === "Actor").map(p => p.name))
  for (const arq of listJson(path.join(SRC, pack))) {
    const d = JSON.parse(fs.readFileSync(arq, "utf8"));
    if (d.type === "npc") doModulo.set(chave(d.name), { nome: d.name, pack });
  }
const catalogo = [], valem = [];
for (const g of grupos.values()) {
  g.sort((a, b) => a.nivel - b.nivel || a.ordem - b.ordem || a.pagina - b.pagina);
  // No mesmo nível da que venceu, números diferentes são outra criatura com o mesmo nome: ficam as duas.
  const vencedoras = [];
  for (const f of g) if (f.nivel === g[0].nivel && !vencedoras.some(v => mesma(v, f))) vencedoras.push(f);
  // Cada versão que perdeu é ligada à vencedora mais parecida.
  const par = f => [mesma, (a, b) => a.nd === b.nd, () => true].map(ok => vencedoras.findIndex(v => ok(v, f))).find(i => i >= 0);
  vencedoras.forEach((v, i) => {
    const perderam = g.filter(f => !vencedoras.includes(f) && par(f) === i);
    valem.push(v);
    catalogo.push({
      nome: v.nome, nd: v.nd, tipo: v.tipo, fonte: v.fonte, pagina: v.pagina, nivel: v.nivel, defesa: v.defesa, pv: v.pv,
      noModulo: doModulo.has(chave(v.nome)),
      ...(vencedoras.length > 1 ? { mesmoNome: vencedoras.length } : {}),
      ...(v.avisos.length ? { avisos: v.avisos } : {}),
      ...(perderam.length ? { substitui: perderam.map(p => ({ fonte: p.fonte, pagina: p.pagina, nivel: p.nivel, nd: p.nd, igual: mesma(v, p) })) } : {})
    });
  });
}
const pt = new Intl.Collator("pt-BR", { numeric: true });
catalogo.sort((a, b) => pt.compare(a.nome, b.nome) || a.nivel - b.nivel);

fs.rmSync(path.join(SAIDA, "fichas"), { recursive: true, force: true });
fs.mkdirSync(path.join(SAIDA, "fichas"), { recursive: true });
const porFonte = Map.groupBy(valem, f => f.fonte);
for (const [fonte, fs_] of porFonte)
  fs.writeFileSync(path.join(SAIDA, "fichas", `${safeName(fonte, 90)}.json`), JSON.stringify(fs_.map(({ id, ordem, ...f }) => f), null, 2) + "\n");
fs.writeFileSync(path.join(SAIDA, "catalogo.json"), JSON.stringify({ niveis: NIVEIS, fichas: catalogo, excluidas }, null, 1) + "\n");

const conta = (l, f) => l.filter(f).length;
const md = ["# Catálogo de fichas", "", "Gerado por `tools/fichas/extrair.mjs`. Não edite à mão.", "",
  "| Nível | Lidas | Valem | Já no módulo | Com aviso |", "|---|---|---|---|---|",
  ...Object.entries(NIVEIS).map(([n, t]) => `| ${n}. ${t} | ${conta(todas, f => f.nivel == n)} | ${conta(valem, f => f.nivel == n)} | ${conta(catalogo, f => f.nivel == n && f.noModulo)} | ${conta(valem, f => f.nivel == n && f.avisos.length)} |`),
  "", "| Ficha | ND | Fonte | Nível | No módulo | Substitui | Avisos |", "|---|---|---|---|---|---|---|",
  ...catalogo.map(c => `| ${c.nome || "(sem nome)"} | ${c.nd ?? "?"} | ${c.fonte} (pág. ${c.pagina}) | ${c.nivel} | ${c.noModulo ? "sim" : ""} | ${(c.substitui ?? []).map(s => `${s.fonte} (pág. ${s.pagina})${s.igual ? "" : ", números diferentes"}`).join("; ")} | ${(c.avisos ?? []).join(", ")} |`),
  "", `## Deixadas de fora (${excluidas.length})`, "", "| Ficha | Fonte | Motivo |", "|---|---|---|",
  ...excluidas.map(e => `| ${e.nome || "(sem nome)"} | ${e.fonte} | ${e.motivo} |`), ""];
fs.writeFileSync(path.join(SAIDA, "CATALOGO.md"), md.join("\n"));

console.log(`${todas.length + excluidas.length} fichas lidas, ${excluidas.length} deixadas de fora, ${valem.length} valem, ${todas.length - valem.length} repetidas.`);
for (const [n, t] of Object.entries(NIVEIS)) console.log(`  ${n}. ${t}: ${conta(todas, f => f.nivel == n)} lidas, ${conta(valem, f => f.nivel == n)} valem`);
const achadas = new Set(catalogo.filter(c => c.noModulo).map(c => chave(c.nome)));
const semFicha = [...doModulo].filter(([k]) => !achadas.has(k)).map(([, d]) => d.nome);
console.log(`Já no módulo: ${achadas.size} de ${doModulo.size} nomes. Sem ficha com o mesmo nome nos livros: ${semFicha.join("; ")}`);
console.log(`Com aviso: ${conta(valem, f => f.avisos.length)}`);
if (process.env.DEPURAR) fs.writeFileSync(process.env.DEPURAR, JSON.stringify(todas));
