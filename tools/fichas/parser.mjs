// Lê fichas de criaturas de Tormenta20 em texto extraído dos livros (um .md por PDF,
// com `<!-- página N -->` antes de cada página). Não acessa disco: só texto -> objetos.

const ND = String.raw`(?:\d+\/\d+|\d+|S\+?|½|¼|⅓|⅛)`;
const RE_PAGINA = /^<!-- página (\d+) -->$/;
const RE_INICIATIVA = /^(?:Sentidos\s+)?Iniciativa\s*(?:[+\-–−]?\s*\d+|\+\s*,)/i;
const RE_DEFESA = /^Defesa\.?\s*\d+/i;
const TAMANHO = String.raw`(?:Minúscul[oa]|Mínim[oa]|Pequen[oa]|Médi[oa]|Grande|Enorme|Colossal)`;
// "Monstro (finntroll) Médio", "Humano 2, Médio" (edição antiga) ou "Lefeu 12 Enorme".
const RE_TIPO_LINHA = new RegExp(String.raw`^(?:(?:Animal|Constru[c]?to|Esp[íi]rito|Human[oó]ide|Monstro|Morto-\s?vivo)\b.*|[A-ZÀ-Ý][^.:;]{1,70}?\s*\d+\s*,\s*${TAMANHO}\b.*|[A-ZÀ-Ý][^.:;]{1,60}[),]?\s${TAMANHO})$`, "i");
const RE_ND_SO = new RegExp(String.raw`^ND\s*(${ND})\s*$`, "i");
const RE_ND_FIM = new RegExp(String.raw`^(.+?)\s*(?:\||\s)\s*ND\s*(${ND})\s*$`);
const VALOR = String.raw`(?:[+\-–−]?\d+(?:\s*\([+\-–−]?\d+\))?|[—–−\-])`;
// "For 4, Des 1, Defesa 27 e 1 PV" é uma criatura citada dentro de uma habilidade, não os atributos da ficha.
const RE_ATRIBUTOS = new RegExp(String.raw`^(?:[^|]*\|\s*)?For\s*(${VALOR})\s*,?\s*Des\b(?!.*(?:\bDef|\bPV))`, "i");
const EXECUCAO = /^(padrão|movimento|livre|completa|reação|parcial|rodada|ação|\d+ (?:ações?|rodadas?|minutos?)|1 hora|\d+ PM|passiva|especial|1d\d)/i;

const CONECTORES = new Set("de da do das dos e a à ao aos às o os as com em por para contra sem na no nas nos sob sobre entre até ou d’ um uma".split(" "));
// Palavras que começam frase comum, nunca nome de habilidade.
const INICIO_DE_FRASE = new Set(("O A Os As Se Quando Um Uma Uns Umas Ele Ela Eles Elas Enquanto Esta Este Essa Esse Isso Isto Estas Estes Essas Esses " +
  "Caso Além Cada Em No Na Nos Nas Com Sempre Para Depois Após Qualquer Seu Sua Seus Suas Ao À Por Como Todos Todas Também Porém Entretanto Contudo Assim Então " +
  "Alvos Criaturas Personagens Você Não Este Durante Uma Até De Da Do Mesmo Apenas Outros Outras Alternativamente Normalmente Se Aqueles Aquelas Quem Dentro Fora Já Mas").split(" "));

export const numero = s => {
  const m = String(s ?? "").replace(/[–−—]/g, "-").replace(/([+-])\s+/g, "$1").match(/[+-]?\d[\d.]*/);
  return m ? Number(m[0].replace(/\.(?=\d{3})/g, "")) : null;
};

/** Junta linhas quebradas pela diagramação num texto corrido. */
// Palavra partida no fim da linha: "inteli- gentes" volta a ser uma só, "mortos- -vivos" mantém o hífen.
export const juntar = linhas => linhas.map(l => l.trim()).filter(Boolean).join(" ").replace(/\s+/g, " ")
  .replace(/([A-Za-zÀ-ú])- -(?=[a-zà-ú])/g, "$1-").replace(/\b(mortos|morto)- (?=vivos?\b)/gi, "$1-").replace(/([a-zà-ú])- (?=[a-zà-ú]{2})/g, "$1").trim();

const chave = s => s.normalize("NFC").replace(/[\s\u00ad\-–−‑]/g, "").toLowerCase();

/**
 * Páginas em que a extração de texto intercalou duas colunas ("esquerda | direita")
 * são trocadas pela ordem calculada direto do PDF.
 */
function corrigirColunas(texto, pdf, trocar) {
  if (!pdf) return texto;
  return texto.replace(/\r/g, "").split(/(?=^<!-- página \d+ -->$)/m).map(bloco => {
    const n = bloco.match(/^<!-- página (\d+) -->/)?.[1];
    const dados = pdf[n];
    if (!dados || (!trocar.has(Number(n)) && (bloco.match(/ \| (?!ND\b)/g) ?? []).length < 4)) return bloco;
    return `<!-- página ${n} -->\n${dados.linhas.join("\n")}\n`;
  }).join("");
}

/**
 * Texto -> linhas com a página do PDF; tira marcas de página, números de página soltos e avisos de imagem.
 * Com os dados do PDF (pdf-negrito.py), cada linha ganha `n`: o trecho em negrito com que ela começa.
 */
export function linhasDe(texto, pdf, trocar = new Set()) {
  let pagina = null, negritos = null;
  const out = [];
  for (const bruta of corrigirColunas(texto, pdf, trocar).replace(/\r/g, "").split("\n")) {
    const t = bruta.replace(/\u00ad/g, "").replace(/[\u00a0\u2002-\u200a]/g, " ").trim();
    const m = t.match(RE_PAGINA);
    if (m) { pagina = Number(m[1]); negritos = pdf?.[pagina]?.negrito.map(x => [x, chave(x)]).sort((a, b) => b[1].length - a[1].length) ?? null; out.push({ t: "", p: pagina, quebra: true }); continue; }
    if (/^\d{1,3}$/.test(t) || /^\[página sem texto/.test(t)) { out.push({ t: "", p: pagina }); continue; }
    const k = chave(t);
    out.push({ t, p: pagina, ...(negritos && { n: negritos.find(([, c]) => k.startsWith(c))?.[0] ?? "" }) });
  }
  return out;
}

const palavras = s => s.split(/\s+/).filter(Boolean);
const ehTitulo = w => /^[“"'‘(]?[A-ZÀ-Ý]/.test(w);

/** Se a linha abre uma habilidade, devolve { nome, acao, resto }; senão null. */
export function cabecalho(linha, anterior, { caixaAlta = false, nomeCriatura = "" } = {}) {
  if (/^•/.test(linha)) return null;
  if (caixaAlta) {
    const m = linha.match(/^([A-ZÀ-Ý0-9][A-ZÀ-Ý0-9’'\-,!]*(?:\s+[A-ZÀ-Ý0-9][A-ZÀ-Ý0-9’'\-,!]*)*)(?=\s|$|\()/);
    if (m) {
      let nome = m[1].trim();
      let resto = linha.slice(m[0].length).trim();
      // "VENENO A criatura…": a maiúscula solta no fim é o começo da frase.
      const solta = nome.match(/^(.*\S)\s+([AOEÀ]|\d+)$/);
      if (solta) { nome = solta[1]; resto = `${solta[2]} ${resto}`; }
      const letras = nome.replace(/[^A-ZÀ-Ý]/g, "");
      if (letras.length >= 4 && !/^(PM|PV|CD|ND)\b/.test(nome)) {
        const par = resto.match(/^\(([^)]*)\)\s*(.*)$/);
        return { nome, acao: par ? par[1] : null, resto: par ? par[2] : resto };
      }
    }
    return null;
  }
  const fimDeFrase = !anterior || /[.!?:”"»)]$/.test(anterior);
  const par = linha.match(/^([A-ZÀ-Ý][^.:;!?()•]{1,60}?)\s*\(([^)]*)(\)|$)\s*(.*)$/);
  if (par && EXECUCAO.test(par[2]) && (fimDeFrase || /^(Padrão|Movimento|Livre|Completa|Reação)/.test(par[2]))) {
    const primeira = palavras(par[1])[0];
    if (!INICIO_DE_FRASE.has(primeira) || palavras(par[1]).slice(1).some(ehTitulo)) {
      return { nome: par[1].trim(), acao: par[2].trim(), resto: par[4], aberto: par[3] !== ")" };
    }
  }
  if (!fimDeFrase) return null;
  const ws = palavras(linha);
  if (INICIO_DE_FRASE.has(ws[0]) || !ehTitulo(ws[0])) return null;
  let n = 0;
  while (n < ws.length && (ehTitulo(ws[n]) || CONECTORES.has(ws[n])) && !/[.,;:!?]$/.test(ws[n])) n++;
  // A palavra que parou a contagem ainda pode ser o começo da frase ("Faro Normal.").
  if (n < ws.length && ehTitulo(ws[n]) && /[.,;:]$/.test(ws[n])) n++;
  let seq = ws.slice(0, n);
  while (seq.length && CONECTORES.has(seq.at(-1))) seq.pop();
  if (seq.length < 2) return null;
  // O texto costuma começar com o nome da criatura ("Sensibilidade a Luz Kobolds sofrem…").
  const criatura = palavras(nomeCriatura);
  let corte = seq.length - 1;
  for (let k = Math.min(criatura.length, seq.length - 1); k > 1; k--) {
    if (seq.slice(-k).join(" ") === criatura.slice(0, k).join(" ")) { corte = seq.length - k; break; }
  }
  while (corte > 0 && CONECTORES.has(seq[corte - 1])) corte--;
  if (corte < 1 || corte > 8) return null;
  return { nome: seq.slice(0, corte).join(" "), acao: null, resto: ws.slice(corte).join(" ") };
}

const RE_TIPO_FORTE = /^(Animal|Constru[c]?to|Esp[íi]rito|Human[oó]ide|Monstro|Morto-\s?vivo)\b/i;
/** "Gangue Goblin | Humanoide…": legenda de ilustração colada na linha. */
const semLegenda = t => t.replace(/^[^|]*\|\s*(?=(?:Animal|Constru[c]?to|Esp[íi]rito|Human[oó]ide|Monstro|Morto-\s?vivo)\b)/i, "");
/** Cabeçalho de habilidade a partir do negrito do PDF. */
function cabecalhoNegrito(linha, n, anterior) {
  if (!n || /^•/.test(linha) || !/^[“"A-ZÀ-Ý0-9]/.test(n) || /[:.;,]$/.test(n) || RE_ATRIBUTOS.test(linha)) return null;
  const letras = n.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (letras.length < 3 || /^(PM|PV|CD|ND|Fort|Ref|Von|Percepção)\b/i.test(n)) return null;
  // Negrito no meio de uma frase quebrada não abre habilidade.
  if (anterior && !/[.!?:”"»)\]]$/.test(anterior) && /[a-zà-ÿ,]$/.test(anterior) && !/\(/.test(n)) return null;
  // Posição do fim do negrito na linha, ignorando diferença de espaços.
  let i = 0;
  for (const alvo = chave(n).length, c = { k: 0 }; i < linha.length && c.k < alvo; i++) if (chave(linha[i])) c.k++;
  const cabeca = linha.slice(0, i).trim(), resto = linha.slice(i).trim();
  const m = cabeca.match(/^(.*?)\s*\(([^)]*)(\)|$)\s*(.*)$/) ?? null;
  if (m) return { nome: m[1].trim(), acao: m[2].trim(), resto: `${m[4]} ${resto}`.trim(), aberto: m[3] !== ")", inteira: false };
  const p = resto.match(/^\(([^)]*)(\)|$)\s*(.*)$/);
  if (p && (EXECUCAO.test(p[1]) || p[2] !== ")")) return { nome: cabeca, acao: p[1].trim(), resto: p[3], aberto: p[2] !== ")", inteira: false };
  return { nome: cabeca, acao: null, resto, inteira: !resto };
}

const limpaNome = s => s.replace(/\s+/g, " ").replace(/^[•*|]\s*/, "").replace(/\s*\|\s*$/, "").trim();
const pareceNome = s => s && s.length <= 60 && /^[“"]?[A-ZÀ-Ý0-9a-zà-ý]/.test(s) && !/[.;:!?]$/.test(s) && !/ \| /.test(s);

/** Sobe da linha de tipo até achar o ND e o nome. */
function acharTitulo(L, iTipo, limite) {
  const meio = [];
  for (let i = iTipo - 1, vistas = 0; i >= limite && vistas < 90; i--) {
    const t = L[i].t;
    if (!t) continue;
    vistas++;
    let m = t.match(RE_ND_SO);
    if (m) {
      const depois = meio.length <= 2 && meio.every(pareceNome) ? [...meio].reverse() : [];
      const antes = [];
      let j = i - 1;
      while (j >= limite && !L[j].t) j--;
      while (j >= limite && L[j].t && antes.length < 3 && pareceNome(L[j].t)) {
        antes.unshift(L[j].t);
        // Só sobe outra linha se esta for claramente continuação de um nome.
        const cont = CONECTORES.has(palavras(L[j].t)[0]) || (j > limite && /(?:\b(?:de|da|do|das|dos|e|a|à|o|em|com)|[,–-])$/.test(L[j - 1].t));
        if (!cont) break;
        j--;
      }
      return { nome: limpaNome([...antes, ...depois].join(" ")), nd: m[1], linha: i, distancia: vistas, descricao: depois.length ? "" : juntar([...meio].reverse()) };
    }
    m = t.match(RE_ND_FIM);
    if (m && m[1].length <= 60) {
      // Nome em duas linhas: "Guarda-costas" / "Real | ND 8".
      const cima = i > limite ? L[i - 1].t : "", antes = i - 1 > limite ? L[i - 2].t : "";
      if (cima && cima.length <= 32 && pareceNome(cima) && !/^(Tesouro|Padrão|Nenhum)/i.test(cima) && (!antes || /[.!?]$/.test(antes)) && palavras(cima).every(w => ehTitulo(w) || CONECTORES.has(w)))
        m[1] = `${cima} ${m[1]}`;
      return { nome: limpaNome(m[1]), nd: m[2], linha: i, distancia: vistas, descricao: juntar([...meio].reverse()) };
    }
    meio.push(t);
  }
  return null;
}

// Título corrente impresso no alto da página, que às vezes cai no meio da ficha.
const CABECALHO_PAGINA = /^(?:[A-ZÀ-Ý] ){4,}[A-ZÀ-Ý]\b|^Capítulo \S+$|^Aventura \S+$|^Criaturas$/;

/** Junta de volta o que o negrito separou no meio de uma frase e tira títulos de página dos nomes. */
function limparHabilidades(lista) {
  const out = [];
  for (const h of lista) {
    const nome = h.nome.replace(/^(?:[A-ZÀ-Ý] ){4,}[A-ZÀ-Ý]\s+(?=[A-ZÀ-Ý][a-zà-ÿ])/, "").replace(/^Criaturas\s+(?=[A-ZÀ-Ý])/, "").replace(/(?<=\S)\s+Criaturas$/, "");
    const antes = out.at(-1);
    if (CABECALHO_PAGINA.test(nome) || (/^[a-zà-ÿ]/.test(nome) && antes)) {
      const trecho = CABECALHO_PAGINA.test(nome) ? h.texto : `${nome}${h.acao ? ` (${h.acao})` : ""}${/^[.,;:)]/.test(h.texto) ? "" : " "}${h.texto}`;
      if (antes) antes.texto = `${antes.texto} ${trecho}`.trim();
      continue;
    }
    out.push({ ...h, nome });
  }
  return out;
}

const tirar = (lista, x) => { const i = lista.indexOf(x); if (i >= 0) lista.splice(i, 1); };
// Títulos de seção das adaptações da Dragão Brasil, que trazem a mesma ficha para vários sistemas.
const NOME_RUIM = /^(Tormenta\s?20|T20|CRIATURAS?|Capítulo|3D&T.*|3DeT.*|TESOUROS ANCESTRAIS|C H E F E.*|CHEFE DE FASE|Dragon Age.*|Mutantes & Malfeitores|SENTIDOS|Em jogo|Táticas|Equipamento|Avatar)$|^(Tormenta\s?20|3D&T|3DeT)\b/i;

/** Nome e ND pelo título em letra grande logo acima da ficha, na mesma coluna do PDF. */
function tituloPorPosicao(dados, linha) {
  const alvo = dados?.fichas.find(([t]) => chave(t).startsWith(chave(linha).slice(0, 30)) || chave(linha).startsWith(chave(t).slice(0, 30)));
  if (!alvo) return null;
  const [, x, y] = alvo;
  const col = dados.largura > 800 ? dados.largura / 4 : dados.largura / 2;
  const acima = dados.titulos.filter(t => t[3] < y && t[2] > x - 40 && t[2] < x + col).sort((a, b) => b[3] - a[3]);
  const nd = acima.map(t => [t[0].match(new RegExp(String.raw`\bND\s*(${ND})`))?.[1], t[3]]).find(([v, ty]) => v && y - ty < 90)?.[0] ?? null;
  const nomes = acima.map(t => ({ t: limpaNome(t[0].replace(new RegExp(String.raw`\s*\|?\s*\bND\s*${ND}\s*$`), "")), s: t[1], x: t[2], y: t[3] }))
    .filter(t => t.t.length > 2 && t.s >= (dados.corpo ?? 10) + 1.5 && !RE_TIPO_LINHA.test(t.t) && !NOME_RUIM.test(t.t) && !/\d{2,}/.test(t.t) && pareceNome(t.t));
  if (!nomes.length) return { nome: null, nd };
  const juntos = [nomes[0]];
  for (const t of nomes.slice(1)) if (juntos.length < 3 && Math.abs(t.s - nomes[0].s) < 0.6 && juntos[0].y - t.y < t.s * 1.6 && juntos[0].y > t.y + 2) juntos.unshift(t); else break;
  return { nome: juntos.map(t => t.t).join(" "), nd, juntos: juntos.length };
}

const ROTULOS = [
  ["iniciativa", /^(?:Sentidos\s+)?Iniciativa\b/i], ["defesa", /^Defesa\.?\s*\d/i], ["pv", /^(?:Pontos? de Vida|PVs?(?=\s*\d))\b/i], ["deslocamento", /^Deslocamento\b/i],
  ["pm", /^Pontos de (?:Mana|Magia)\b/i], ["corpoACorpo", /^(?:A(?:taques?|TAQUES?)\s+[Cc]|C)(?:orpo a [Cc]orpo|ORPO A CORPO)\b/], ["aDistancia", /^(?:A(?:taques?|TAQUES?)\s+[ÀÁAàáa]|[ÀÁA])\s+(?:[Dd]istância|DISTÂNCIA)(?![a-zà-ú])/]
];

function lerAtributos(texto) {
  const out = {};
  for (const a of ["For", "Des", "Con", "Int", "Sab", "Car"]) {
    const m = texto.match(new RegExp(String.raw`\b${a}\s*(${VALOR})`, "i"));
    if (!m) { out[a.toLowerCase()] = undefined; continue; }
    out[a.toLowerCase()] = /\d/.test(m[1]) ? numero(m[1]) : null; // null = não possui o atributo
  }
  return out;
}

const RE_FINAIS = /(?:^|(?<=[.)]\s)|(?<=\s))(Perícias|PERÍCIAS|Equipamentos?|EQUIPAMENTOS?|Tesouro|TESOURO)\s+(?=\S)/g;

/**
 * Lê todas as fichas de um texto. `pdf` (opcional) são os dados do pdf-negrito.py para o
 * mesmo livro; `trocar`, as páginas em que vale a ordem de colunas do PDF em vez da do texto. */
export function lerFichas(texto, pdf = null, trocar = new Set()) {
  const L = linhasDe(texto, pdf, trocar);
  const ancoras = [];
  for (let i = 0; i < L.length; i++) {
    if (!RE_INICIATIVA.test(L[i].t)) continue;
    for (let j = i + 1, n = 0; j < L.length && n < 14; j++) {
      if (!L[j].t) continue;
      if (RE_INICIATIVA.test(L[j].t)) break;
      if (RE_DEFESA.test(L[j].t)) { ancoras.push(i); break; }
      n++;
    }
  }
  // Fichas curtas não trazem Iniciativa: valem "Defesa N, Fort +N" e Pontos de Vida em linhas vizinhas.
  for (let i = 0; i < L.length; i++) {
    if (!/^Defesa\s*\d+\s*[,;]?\s*Fort/i.test(L[i].t)) continue;
    const perto = L.slice(Math.max(0, i - 4), i + 5).some(l => /^Pontos de Vida\s*\d/i.test(l.t));
    if (!perto || L.slice(Math.max(0, i - 20), i).some((l, k, v) => RE_INICIATIVA.test(l.t) && !v.slice(k).some(x => RE_ATRIBUTOS.test(x.t)))) continue;
    const topo = L.slice(Math.max(0, i - 4), i).findIndex(l => /^Pontos de Vida\s*\d/i.test(l.t));
    ancoras.push(topo >= 0 ? Math.max(0, i - 4) + topo : i);
  }
  ancoras.sort((a, b) => a - b);
  const fichas = [];
  let limite = 0;
  ancoras.forEach((ini, k) => {
    const avisos = [];
    const proxima = ancoras[k + 1] ?? L.length;
    let iTipo = -1;
    for (let i = ini - 1, n = 0; i >= limite && n < 5; i--) {
      if (!L[i].t) continue;
      n++;
      if (RE_TIPO_LINHA.test(semLegenda(L[i].t))) { iTipo = i; if (RE_TIPO_FORTE.test(semLegenda(L[i].t))) break; }
      else if (iTipo >= 0) break;
    }
    const tipo = iTipo >= 0 ? semLegenda(juntar(L.slice(iTipo, ini).map(l => l.t))) : "";
    if (!tipo) avisos.push("sem linha de tipo");
    const titulo = acharTitulo(L, iTipo >= 0 ? iTipo : ini, limite);
    if (!titulo) avisos.push("sem ND");
    const nome = titulo?.nome ?? "";
    if (!nome) avisos.push("sem nome");

    let iAtr = -1;
    for (let i = ini; i < proxima && i < ini + 400; i++) if (RE_ATRIBUTOS.test(L[i].t)) { iAtr = i; break; }
    if (iAtr < 0) avisos.push("sem atributos");
    const fimCorpo = iAtr >= 0 ? iAtr : Math.min(proxima, ini + 40);
    const caixaAlta = L.slice(ini, fimCorpo).some(l => /^(DEFESA|INICIATIVA|PONTOS DE VIDA)\b/.test(l.t));

    // Cabeçalho, ataques e habilidades.
    const campos = {};
    const habilidades = [];
    let atual = null, anterior = "";
    for (let i = ini; i < fimCorpo; i++) {
      const t = L[i].t;
      if (!t) continue;
      const rot = ROTULOS.find(([c, re]) => re.test(t) && !(c in campos));
      if (rot) { atual = campos[rot[0]] = [t.replace(rot[1], x => (rot[0] === "defesa" ? x.replace(/^Defesa\.?\s*/i, "") : ""))]; anterior = t; continue; }
      const pronto = "deslocamento" in campos || "pv" in campos;
      const h0 = habilidades.at(-1);
      // Nome de habilidade quebrado em duas linhas, todo em negrito.
      if (h0?.inteira && L[i].n && atual === h0.linhas) {
        const c = cabecalhoNegrito(t, L[i].n, "");
        if (c) { h0.nome = `${h0.nome} ${c.nome}`; h0.acao = c.acao; h0.aberto = c.aberto; h0.inteira = c.inteira; h0.linhas[0] = c.resto; anterior = t; continue; }
      }
      const cab = !pronto ? null : L[i].n !== undefined ? cabecalhoNegrito(t, L[i].n, anterior) : cabecalho(t, anterior, { caixaAlta, nomeCriatura: nome });
      if (cab) {
        const h = { nome: cab.nome, acao: cab.acao, linhas: [cab.resto], aberto: cab.aberto, inteira: cab.inteira };
        habilidades.push(h);
        atual = h.linhas;
      } else if (atual) atual.push(t);
      anterior = t;
    }

    // Atributos, perícias, equipamento e tesouro.
    let atributos = {}, finais = {}, fim = fimCorpo;
    if (iAtr >= 0) {
      const junto = [];
      let i = iAtr;
      for (; i < proxima && junto.length < 4; i++) {
        if (L[i].t) junto.push(L[i].t);
        if (/\bCar\s*(?:[+\-–−]?\d|[—–-])/i.test(L[i].t)) { i++; break; }
      }
      atributos = lerAtributos(juntar(junto));
      if (Object.values(atributos).some(v => v === undefined)) avisos.push("atributos incompletos");
      // Bloco final: a partir de Perícias/Equipamento/Tesouro, até o fim do parágrafo do tesouro.
      const bloco = [];
      let vazias = 0, comecou = false, tesouro = false;
      for (; i < proxima; i++) {
        const t = L[i].t;
        if (!t) { if (++vazias > 3 && comecou) break; continue; }
        const rot = /^(Perícias|Equipamentos?|Tesouro)\b/i.test(t);
        if (!comecou && !rot) { if (vazias <= 2 && bloco.length === 0 && !new RegExp(RE_ND_SO.source, "i").test(t)) { if (++vazias > 3) break; continue; } break; }
        if (comecou && vazias && !rot && /[.!]$/.test(bloco.at(-1))) break;
        if (!rot && (RE_ND_SO.test(t) || RE_ND_FIM.test(t))) break;
        if (tesouro && /[.)!]$/.test(bloco.at(-1)) && !rot) break;
        comecou = true; vazias = 0; bloco.push(t); fim = i;
        if (/(^|[\s.])Tesouro(\s|$)/i.test(t)) tesouro = true;
      }
      const txt = juntar(bloco);
      const marcas = [...txt.matchAll(RE_FINAIS)].filter(m => /^[A-ZÀ-Ý]/.test(m[1]));
      marcas.forEach((m, q) => {
        const chave = m[1].toLowerCase().startsWith("per") ? "pericias" : m[1].toLowerCase().startsWith("equ") ? "equipamento" : "tesouro";
        if (!(chave in finais)) finais[chave] = txt.slice(m.index + m[0].length, marcas[q + 1]?.index ?? txt.length).trim().replace(/\.$/, "");
      });
    }

    const cab = juntar(campos.iniciativa ?? []);
    if (!campos.iniciativa) avisos.push("sem Iniciativa");
    const perc = cab.match(/Percepção\s*([+\-–−]?\s*\d+)/i);
    const def = juntar(campos.defesa ?? []);
    const res = r => { const m = def.match(new RegExp(String.raw`\b${r}\w*\.?\s*([+\-–−]?\s*\d+)`, "i")); return m ? numero(m[1]) : null; };
    const pv = numero(juntar(campos.pv ?? []));
    if (pv === null) avisos.push("sem PV");
    const defesa = numero(def);
    for (const [r, n] of [["fort", "Fort"], ["ref", "Ref"], ["von", "Von"]]) if (res(r) === null) avisos.push(`sem ${n}`);

    const geo = tituloPorPosicao(pdf?.[L[ini].p], L[ini].t);
    let nomeFinal = (nome && !NOME_RUIM.test(nome) ? nome : geo?.nome) ?? nome;
    // O texto só pegou a última linha de um nome em duas linhas ("Minotauro" / "Chefe da Manada").
    const completo = nome && geo?.nome && geo.nome !== nome && geo.juntos > 1 && chave(geo.nome).endsWith(chave(nome));
    if (completo) nomeFinal = geo.nome;
    const nd = titulo?.nd ?? tipo.match(new RegExp(String.raw`\bND\s*(${ND})`))?.[1] ?? geo?.nd ?? null;
    if (nomeFinal) tirar(avisos, "sem nome");
    if (nd) tirar(avisos, "sem ND");
    if (geo?.nome && !completo && nomeFinal === geo.nome && nome !== geo.nome) avisos.push("nome pela posição");

    const feitas = limparHabilidades(habilidades.map(h => {
      let texto = juntar(h.linhas), acao = h.acao;
      if (h.aberto) { const f = texto.indexOf(")"); if (f >= 0) { acao = `${acao} ${texto.slice(0, f)}`.trim(); texto = texto.slice(f + 1).trim(); } }
      return { nome: h.nome, acao, texto };
    }));
    if (feitas.some(h => h.nome.length > 45 || (!h.texto && !h.acao))) avisos.push("conferir habilidades");

    fichas.push({
      nome: nomeFinal, ...(completo ? { nomeNoTexto: nome } : {}), nd, tipo: tipo.replace(new RegExp(String.raw`,?\s*ND\s*${ND}\s*$`), ""), pagina: L[titulo?.linha ?? ini].p,
      iniciativa: numero(cab.replace(/Percepção.*/i, "")), percepcao: perc ? numero(perc[1]) : null,
      sentidos: cab.replace(/^.*?Percepção\s*[+\-–−]?\s*\d+\s*,?\s*/i, "").trim(),
      defesa, fort: res("Fort"), ref: res("Ref"), von: res("Von"),
      defesas: def.replace(/^.*?Von\w*\.?\s*[+\-–−]?\s*\d+\s*,?\s*/i, "").trim(),
      pv, pvTexto: juntar(campos.pv ?? []), pm: campos.pm ? numero(juntar(campos.pm)) : 0,
      deslocamento: juntar(campos.deslocamento ?? []),
      corpoACorpo: juntar(campos.corpoACorpo ?? []), aDistancia: juntar(campos.aDistancia ?? []),
      habilidades: feitas,
      atributos, pericias: finais.pericias ?? "", equipamento: finais.equipamento ?? "", tesouro: finais.tesouro ?? "",
      avisos
    });
    limite = fim + 1;
  });
  return fichas;
}
