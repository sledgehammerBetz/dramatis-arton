import { juntar } from "./parser.mjs";

/** Monta os campos das fichas a partir da leitura por fontes (livro-fontes.py). */
const ROTULOS = [
  ["iniciativa", /^Iniciativa$/], ["defesa", /^Defesa$/], ["pv", /^(?:Pontos de Vida|PVs?)$/i], ["deslocamento", /^Deslocamento$/], ["pm", /^(?:Pontos de (?:Mana|Magia)|PMs?)$/i],
  ["corpoACorpo", /^Corpo[- ]a[- ]Corpo(?: ?(?:\/|ou) ?À Distância)?(?: \[Bando\])?$/i], ["aDistancia", /^(?:Ataque )?[ÀÁA] Distância(?: \[Bando\])?$/i], ["atributos", /^For\s*[−–—-]?\s*\d*\s*(?:,|\s*Des\b)/i], ["pericias", /^Perícias?$/],
  ["equipamento", /^Equipamentos?$/], ["tesouro", /^(?:Te)?souro$/], ["parceiro", /^(?:Parceir[oa]|Aliad[oa]|Familiar)(?:\s*\([^)]*\))?:?$/]
];
const rotulo = t => ROTULOS.find(([, re]) => re.test(t.normalize("NFC").replace(/\s*[.:]$/, "")))?.[0];
const ACOES = "(?:Padrão|Movimento|Complet[ao]|Reação|Livre)";
const MAGIA_SOLTA = new RegExp(`^\\s*\\p{Lu}[^.]*\\(${ACOES}\\b[^)]*\\)?`, "u"), SEM_ESPACO = new RegExp(`(\\p{L})\\((?=${ACOES}\\b)`, "gu");
const escapar = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Junta linhas partidas. Um hífen no fim da linha só fica se a palavra com hífen existir no livro. */
export function emendador(textoDoLivro) {
  const inteiras = new Set(textoDoLivro.match(/[\p{L}]+(?:-[\p{L}]+)+/gu) ?? []), simples = new Set(textoDoLivro.match(/[\p{L}]+/gu) ?? []);
  return (antes, depois) => {
    if (/-$/.test(antes) && depois.startsWith("-")) return antes + depois.slice(1);
    if (!/[\p{L}]-$/u.test(antes)) return antes + (antes && !/\s$/.test(antes) ? " " : "") + depois;
    const a = antes.match(/[\p{L}-]+$/u)[0], b = depois.match(/^[\p{L}-]*/u)[0];
    const composta = inteiras.has(a + b) && !simples.has(a.slice(0, -1) + b);
    const pronome = /^(?:se|lo|la|los|las|lhe|lhes|o|a|os|as|no|na)$/.test(b) && !simples.has(a.slice(0, -1) + b);
    return (composta || pronome ? antes : antes.slice(0, -1)) + depois;
  };
}

/** Trechos [texto, estilo] de várias linhas numa sequência só, com as palavras emendadas. */
function sequencia(linhas, emendar) {
  const saida = [];
  for (const linha of linhas) {
    let primeiro = true;
    for (const [texto, estilo] of linha) {
      if (estilo === "m") { saida.push(["", "m"]); continue; }
      // Hífen opcional (U+00AD): no fim da linha separa a palavra; no meio sobrou da diagramação.
      let t = texto.replace(/\u00ad\s*$/, "-").replace(/\u00ad\s*/g, "").replace(/\s+/g, " ");
      const ultimo = saida.findLast(s => s[1] !== "m");
      if (primeiro && ultimo && t.trim()) {
        const antes = ultimo[0].trimEnd(), junto = emendar(antes, t.trimStart());
        ultimo[0] = junto.startsWith(antes) ? antes : antes.slice(0, -1);
        t = junto.slice(ultimo[0].length);
      }
      if (t.trim()) primeiro = false;
      if (saida.at(-1)?.[1] === estilo) saida.at(-1)[0] += t; else saida.push([t, estilo]);
    }
  }
  return saida;
}

const plano = seq => juntar([seq.filter(s => s[1] !== "m").map(s => s[0]).join("")]).replace(/\s+([,.;:)])/g, "$1").replace(/\(\s+/g, "(");
const html = seq => seq.filter(s => s[1] !== "m").map(([t, e]) => {
  const [, a, m, d] = t.match(/^(\s*)(.*?)([\s.,;:]*)$/s);
  return e === "i" && m ? `${a}<em>${escapar(m)}</em>${d}` : escapar(t);
}).join("").replace(/\s+/g, " ").replace(/\s+([,.;:)])/g, "$1").replace(/\(\s+/g, "(").replace(/<\/em><em>/g, "").trim();

/** Uma leitura por fontes vira { nome, papel, campos em texto, habilidades: [{nome, acao, texto, html, magica, itens}] }. */
export function montarFicha(leitura, emendar) {
  const partes = [];
  let tipo = "", anterior;
  for (const l of leitura.linhas) {
    const { t } = l, longe = anterior && (l.p !== anterior.p || l.c !== anterior.c || l.y - anterior.y > 16);
    anterior = l;
    // Depois do tesouro, um salto na página já é outra coisa (caixa, legenda ou a ficha seguinte sem título).
    if (longe && partes.at(-1)?.campo === "tesouro" && partes.at(-1).linhas.length && partes.some(p => p.campo === "atributos") && !t.some(s => s[1] === "r" && rotulo(s[0].trim()))) break;
    const linha = [];
    for (const s of t.filter(s => s[1] === "m" || s[0].trim())) {
      const u = linha.at(-1);
      // "Veneno" + "Anticicatrizante": um nome só, em dois trechos.
      if (s[1] === "r" && u?.[1] === "r" && !rotulo(s[0].trim()) && !rotulo(u[0].trim())) u[0] = `${u[0].trim()} ${s[0].trim()}`;
      else linha.push([...s]);
    }
    if (!linha.length) continue;
    if (!partes.length && linha[0][1] !== "r") { tipo += ` ${linha.map(s => s[0]).join("")}`; continue; }
    // Linha de atributos ou de resistências que quebrou no meio.
    if (partes.length && linha[0][1] === "r" && /^(?:Des|Con|Int|Sab|Car)\s*[–—−-]?\s*(?:\d|,|$)/.test(linha[0][0].trim())) { partes.findLast(q => q.campo === "atributos")?.linhas.push([[linha[0][0], "n"]]); continue; }
    if (linha[0][1] === "r" && /^(?:Fort|Ref|Von)$/.test(linha[0][0].trim())) linha[0][1] = "n";
    let atual = [];
    const guardar = () => { if (atual.length) partes.at(-1).linhas.push(atual); atual = []; };
    linha.forEach((s, i) => {
      const r = s[1] === "r" && rotulo(s[0].trim());
      const comeca = s[1] === "r" && (r || (i === 0 && !(partes.at(-1)?.linhas.length === 0 && partes.at(-1).nome)));
      if (comeca) { guardar(); partes.push({ campo: r || null, nome: r === "atributos" ? "" : s[0].trim(), linhas: r === "atributos" ? [[[s[0], "n"]]] : [] }); }
      // Nome de habilidade ou linha de atributos que continua na linha de baixo.
      else if (s[1] === "r" && i === 0 && partes.at(-1).linhas.length === 0) partes.at(-1).nome = emendar(partes.at(-1).nome, s[0].trim());
      else atual.push(s[1] === "r" ? [s[0], "n"] : s);
    });
    guardar();
  }
  const ficha = { nome: leitura.nome.replace(/\s+/g, " "), nomeDoTexto: leitura.nomeDoTexto, papel: leitura.papel, pagina: leitura.linhas[0].p, tipo: tipo.trim().replace(/\s+/g, " "), habilidades: [] };
  // O tesouro (e o parceiro) fecham a ficha: habilidade depois deles é de uma caixa ou da seção seguinte.
  const fim = partes.findIndex(p => p.campo === "tesouro");
  const fechou = fim > 0 && partes.slice(0, fim).some(p => p.campo === "atributos");
  if (fechou && process.env.DEPURAR) for (const p of partes.slice(fim + 1).filter(p => !p.campo)) console.warn(`Depois do tesouro: ${leitura.nome} (${leitura.linhas[0].p}): ${p.nome}`);
  for (const p of partes.filter((p, i) => !fechou || i <= fim || p.campo)) {
    const seq = sequencia(p.linhas, emendar);
    if (/\[Bando\]/i.test(p.nome)) seq.unshift(["[Bando] ", "n"]);
    if (p.campo === "tesouro") { ficha.tesouro ??= plano(seq).replace(/^[.\s]+/, "").replace(/\.?\s*\*\s*(?=Veja|Durante|Antes).*$|\.$/, ""); continue; }
    if (p.campo) { ficha[p.campo] ??= plano(seq).replace(/\.\s*Te-$/, ".").replace(/\.$/, p.campo.startsWith("corpo") || p.campo.startsWith("aDist") ? "." : ""); continue; }
    let cab = p.nome.match(/^(.*?)\s*\(([^)]*)\)\s*:?\s*$/);
    // A ação às vezes ficou fora do negrito do nome: "Foco em Enganação" + "(Reação, 1 PM) Quando…".
    const solta = !cab && seq[0]?.[0].match(new RegExp(`^\\s*\\((${ACOES}[^)]*)\\)\\s*`));
    if (solta) { cab = [, p.nome, solta[1]]; seq[0][0] = seq[0][0].slice(solta[0].length); }
    // Lista de magias em texto corrido: cada nome em itálico com a execução começa um item.
    if (/^Magias/.test(p.nome) && !seq.some(s => s[0].includes("•"))) {
      for (let i = seq.length - 1; i >= 0; i--) if (seq[i][1] === "i" && MAGIA_SOLTA.test(seq[i][0])) seq.splice(i, 0, [" • ", "n"]);
    }
    for (const s of seq) s[0] = s[0].replace(SEM_ESPACO, "$1 (");
    const itens = [];
    let alvo = [];
    const intro = alvo;
    for (const [t, e] of seq) {
      const pedacos = e === "m" ? [""] : t.split("•");
      pedacos.forEach((q, i) => { if (i) { alvo = []; itens.push(alvo); } if (e === "m" || q) alvo.push([q, e]); });
    }
    const lista = itens.map(html).filter(Boolean);
    ficha.habilidades.push({
      nome: (cab ? cab[1] : p.nome).replace(/[.:\s]+$/, "").replace(/\s+/g, " "), acao: cab ? cab[2] : null, texto: plano(seq),
      html: `${html(intro) ? `<p>${html(intro)}</p>` : ""}${lista.length ? `<ul>${lista.map(i => `<li>${i}</li>`).join("")}</ul>` : ""}`,
      ...(seq.some(s => s[1] === "m") ? { magica: true } : {}), ...(lista.length ? { itens: itens.map(plano).filter(Boolean) } : {})
    });
  }
  return ficha;
}

const chave = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const itemHtml = t => `<li>${escapar(t).replace(/^([^.()]{2,60}(?: \([^)]*\)|(?=\.)))(\.?)/, (_, n, d) => `<em>${n}</em>${d}`)}</li>`;

const unica = lista => lista.length === 1 ? lista[0] : null;
const numero = pv => parseInt((pv ?? "").replace(".", ""), 10);

/** Troca, na ficha lida do texto, o que a leitura por fontes traz melhor. Os números continuam os do texto. */
export function mesclar(ficha, montadas) {
  const c = montadas.filter(m => Math.abs(m.pagina - ficha.paginaPdf) <= 1 && parseInt(m.defesa, 10) === ficha.defesa);
  const comPv = c.filter(x => ficha.pv && numero(x.pv) === ficha.pv);
  const sozinha = c.length === 1 && (ficha.pv == null || !numero(c[0].pv) || numero(c[0].pv) === ficha.pv) ? c[0] : comPv.length === 1 ? comPv[0] : unica(comPv.filter(x => x.pagina === ficha.paginaPdf));
  const m = c.find(x => chave(x.nome) === chave(ficha.nome)) ?? sozinha;
  if (!m) return false;
  // Se o nome do texto contém o lido, a leitura por fontes perdeu uma linha do título.
  const [a, b] = [chave(m.nome), chave(ficha.nome)];
  if (!m.nomeDoTexto && a !== b && !b.includes(a)) ficha.nome = m.nome;
  ficha.papel = m.papel;
  ficha.habilidades = m.habilidades;
  for (const k of ["deslocamento", "pericias", "equipamento", "tesouro", "corpoACorpo", "aDistancia"]) if (m[k]) ficha[k] = m[k];
  // Na Dragão Brasil o texto corrido mistura o cabeçalho da página com o fim destas linhas.
  if (m.nomeDoTexto) {
    const [, ini, per, sentidos] = m.iniciativa?.match(/^([+−–-]?\s*\d+)[,.;]?\s*(?:Percepção\s*([+−–-]?\s*\d+)[,.;]?\s*(.*))?$/i) ?? [];
    const sinal = n => Number(n.replace(/[−–]/, "-").replace(/\s/g, "").replace("+", ""));
    if (ini) ficha.iniciativa = sinal(ini);
    if (per) { ficha.percepcao = sinal(per); ficha.sentidos = sentidos.replace(/[.\s]+$/, ""); }
    const resto = m.defesa?.match(/Von(?:tade)?\s*[+−–-]?\s*\d+[,.;]?\s*(.*)$/i);
    if (resto) ficha.defesas = resto[1].replace(/[.\s]+$/, "");
  }
  return true;
}

/** Soma às fichas as habilidades que o livro põe em quadros (quadros.json), por nome de ficha, por tipo ou por já citar a habilidade. */
export function porQuadros(ficha, quadros) {
  const vale = q => q.fichas?.includes(ficha.nome) || (q.tipo && ficha.tipo.includes(q.tipo)) || ficha.habilidades.some(h => h.nome === q.comHabilidade);
  for (const q of quadros.filter(vale)) {
    if (q.defesas) ficha.defesas = [ficha.defesas, q.defesas].filter(Boolean).join(", ");
    for (const h of q.habilidades ?? []) {
      const html = `<p>${escapar(h.texto)}</p>${h.itens ? `<ul>${h.itens.map(itemHtml).join("")}</ul>` : ""}`;
      const tem = ficha.habilidades.find(x => chave(x.nome) === chave(h.nome));
      if (/^Veja (?:a )?página \d+\.?$/.test(tem?.texto ?? "")) Object.assign(tem, { texto: h.texto, html });
      else if (tem) { tem.texto = `${tem.texto.replace(/ \(veja o quadro[^)]*\)/, "")} ${h.texto}`; tem.html = `${tem.html.replace(/ \(veja o quadro[^)]*\)/, "")}${html}`; if (h.itens) { tem.itens = [...(tem.itens ?? []), ...h.itens]; tem.texto += h.itens.map(i => ` • ${i}`).join(""); } }
      else ficha.habilidades.push({ nome: h.nome, acao: h.acao, texto: [h.texto, ...(h.itens ?? []).map(i => `• ${i}`)].join(" "), html, ...(h.magica ? { magica: true } : {}), ...(h.itens ? { itens: h.itens } : {}) });
    }
    const magias = q.magias && ficha.habilidades.find(h => h.nome === "Magias");
    if (magias) {
      magias.itens = [...(magias.itens ?? []), ...q.magias];
      magias.texto += q.magias.map(t => ` • ${t}`).join("");
      magias.html = magias.html.replace(/<\/ul>$/, `${q.magias.map(itemHtml).join("")}</ul>`);
    }
  }
}
