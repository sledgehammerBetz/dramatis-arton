"""Lê as fichas da Dragão Brasil pelo tipo de letra do PDF. A saída é a mesma de livro-fontes.py.

A revista mudou de projeto gráfico várias vezes (Futura, Source Sans, Proxima Nova, Roboto; uma ou duas páginas por folha).
Por isso nada aqui é medida fixa: cada ficha é achada pela linha de Iniciativa, e a letra dessa linha diz o que é ficha. Uso:

  python3 tools/fichas/dragao-fontes.py "DB #233.pdf" saida.json
"""
import json
import re
import sys

import pymupdf

TIPO = re.compile(r"(?:Animal|Construc?to|Esp[íi]rito|Gigante|Human[oa]|Humanoide|Monstro|Mort[oa][- ]viv[oa]|\w+).*\b(?:Min[úu]scul[oa]|Pequen[oa]|M[ée]di[oa]|Grande|Enorme|Colossal|Descomunal)\b", re.I)
RESTO = re.compile(r"(?:Perícias?|Equipamentos?|Tesouro|Parceir[oa]|Aliad[oa]|Familiar|For\b|Des\b|Con\b|Int\b|Sab\b|Car\b)", re.I)
ATRIBUTOS = re.compile(r"For\s*[−–—-]?\s*\d*\s*(?:,|\s*Des\b)", re.I)
CABECALHO = re.compile(r"Iniciativa|Percepção|Sentidos|Defesa|Pontos de|P[VM]s?\b|Deslocamento|Corpo|(?:Ataque )?[ÀÁA] Dist|(?:Fort|Ref|Von)\b", re.I)
# Quantidade de traços do desenho de cada ícone de papel (ver livro-fontes.py).
PAPEIS = {52: "lackey", 53: "lackey", 56: "solo", 31: "special"}
MINUSCULAS = ("de", "da", "do", "das", "dos", "e", "a", "o", "à", "em", "com", "para", "no", "na")


def familia(fonte):
    return re.match(r".*?(?=Std|Pro|SemiCondensed|Condensed|Variable|Nova|-|$)", fonte.split("+")[-1])[0]


def negrito(s):
    return bool(re.search(r"Bold|Black|SC700|Heavy|Medium$|Demi", s["font"]) or s["flags"] & 16)


def sem_caixa_alta(texto):
    def palavra(m):
        p = m.group().lower()
        if m.group() in ("PM", "PV", "CD", "ND", "RD"):
            return m.group()
        return p if m.start() and p in MINUSCULAS else p[0].upper() + p[1:]
    return re.sub(r"[^\W\d_]+", palavra, texto)


def ler_pagina(pagina, num):
    linhas = []
    for bloco in pagina.get_text("dict")["blocks"]:
        for l in bloco.get("lines", []):
            if abs(l["dir"][0]) < 0.99:
                continue
            spans = [s for s in l["spans"] if s["text"]]
            texto = "".join(s["text"] for s in spans)
            # Título do artigo ou nome da criatura repetido na margem ("C H E F E  D E  F A S E").
            if texto.strip() and not re.fullmatch(r"\W*(?:\w ){3,}\w?\W*", texto + " "):
                x0, y0, x1, y1 = l["bbox"]
                linhas.append({"x": min(s["bbox"][0] for s in spans if s["text"].strip()), "y0": y0, "x1": x1, "y1": y1, "base": spans[-1]["origin"][1], "s": spans, "t": texto.replace("\t", " ").strip()})
    return linhas


def trechos(linha, letra):
    """[texto, estilo] da linha, ou None se a letra não é a da ficha."""
    saida, fam, tam, cor, destaque = [], *letra
    normais = [s for s in linha["s"] if s["text"].strip()]
    # Texto branco no meio de uma ficha escura é legenda.
    if cor != 0xFFFFFF and all(s["color"] == 0xFFFFFF for s in normais):
        return None
    if not any(familia(s["font"]) == fam or s["font"] == "SpiralsFont" for s in normais):
        return None
    if max(s["size"] for s in normais) > tam * 1.3:
        return None
    for s in linha["s"]:
        texto = s["text"].replace("\t", " ")
        if s["font"] == "SpiralsFont":
            saida.append(["", "m"])
            continue
        estilo = "r" if negrito(s) or s["color"] == destaque else "i" if re.search("It|Obl", s["font"]) else "n"
        if not texto.strip() and saida:
            estilo = saida[-1][1]
        if saida and saida[-1][1] == estilo:
            saida[-1][0] += texto
        else:
            saida.append([texto, estilo])
    return saida


def main(arquivo, destino):
    fichas, aberta = [], None
    for num, pagina in enumerate(pymupdf.open(arquivo), 1):
        linhas = ler_pagina(pagina, num)
        ancoras = []
        for l in linhas:
            if not re.match(r"(?:Sentidos\s+)?Iniciativa\.?\s*[+−–-]?\s*\d", l["t"], re.I):
                continue
            perto = [m for m in linhas if abs(m["x"] - l["x"]) < 40 and 0 <= m["y0"] - l["y0"] < 90 and re.search(r"Defesa\W*\d", m["t"], re.I)]
            # No pé da coluna a Defesa já está na coluna seguinte.
            if not perto and not re.search(r"Percepção\s*[+−–-]?\s*\d", l["t"], re.I):
                continue
            # Há edição com uma letra só: nela o rótulo se distingue pela cor.
            rotulo = l["s"][0]["color"]
            corpo = [s for m in [l, *perto] for s in m["s"] if not negrito(s) and s["text"].strip()]
            corpo = [s for s in corpo if s["color"] != rotulo] or corpo
            corpo = corpo[0] if corpo else l["s"][-1]
            l["letra"] = (familia(corpo["font"]), corpo["size"], corpo["color"], rotulo if rotulo != corpo["color"] else None)
            ancoras.append(l)
        if not ancoras and not aberta:
            continue
        letra = ancoras[0]["letra"] if ancoras else aberta["letra"]
        usadas = [l for l in linhas if trechos(l, letra)]
        # Colunas: começo da linha mais à esquerda ainda sem coluna, na largura de uma linha cheia.
        larguras = sorted(l["x1"] - l["x"] for l in usadas if l["x1"] - l["x"] > letra[1] * 8)
        if not larguras:
            continue
        cheia = larguras[int(len(larguras) * 0.85)]
        # A apresentação da criatura pode ocupar a página toda: a largura que vale é a das linhas da ficha.
        abaixo = [sorted((l for l in usadas if abs(l["x"] - a["x"]) < letra[1] * 2 and l["base"] >= a["base"]), key=lambda l: l["base"])[:20] for a in ancoras]
        if abaixo and all(abaixo):
            cheia = max(sorted(l["x1"] - l["x"] for l in g)[int(len(g) * 0.85)] for g in abaixo)
        colunas = []
        for l in sorted(usadas + [a for a in ancoras if a not in usadas], key=lambda l: l["x"]):
            if not colunas or l["x"] > colunas[-1] + cheia * 0.75:
                colunas.append(l["x"])
        for l in linhas:
            l["c"] = max([i for i, x in enumerate(colunas) if l["x"] >= x - 6], default=0)
        linhas.sort(key=lambda l: (l["c"], round(l["base"]), l["x"]))
        # Cabeçalho de cada ficha: a linha do tipo e o nome logo acima da Iniciativa.
        cabecalho = {}
        for a in ancoras:
            acima = sorted((l for l in linhas if l["c"] == a["c"] and l["base"] < a["base"] - 3 and a["base"] - l["base"] < a["letra"][1] * 9), key=lambda l: -l["base"])
            tipo, nome, ultima = [], [], a
            for l in acima:
                salto = (ultima["y0"] - l["y1"]) / a["letra"][1]
                if salto > 1.4:
                    break
                maior = max(s["size"] for s in l["s"] if s["text"].strip())
                if not nome and len(tipo) < 2 and TIPO.search(l["t"]) and maior <= a["letra"][1] * 1.25:
                    tipo.insert(0, l)
                elif re.fullmatch(r"ND\s*\S+", l["t"]):
                    pass
                elif (tipo or maior > a["letra"][1] * 1.05) and (not nome or abs(maior - nome[0]["m"]) < 1 and (nome[0]["y0"] - l["y1"]) / maior < 0.6):
                    l["m"] = maior
                    nome.insert(0, l)
                else:
                    break
                ultima = l
            cabecalho[id(a)] = (tipo, nome)
        pular = {id(l): a for a in ancoras for q in cabecalho[id(a)] for l in q}
        anterior = None
        for l in linhas:
            if id(l) in pular:
                aberta = None
                continue
            if "letra" in l:
                tipo, nome = cabecalho[id(l)]
                titulo = re.sub(r"\s*[–—-]?\s*\bND\s*\S+\s*$", "", " ".join(n["t"] for n in nome))
                if titulo.isupper():
                    titulo = sem_caixa_alta(titulo)
                aberta = {"nome": titulo, "nomeDoTexto": True, "pagina": num, "papel": None, "linhas": [], "letra": l["letra"], "atributos": False, "habilidades": False}
                fichas.append(aberta)
                anterior = None
                if tipo:
                    t = tipo[0]
                    desenhos = [(d["rect"], len(d["items"])) for d in pagina.get_drawings() if t["y0"] - 8 < d["rect"].y0 < t["y1"] + 4 and t["x"] < d["rect"].x0 < t["x"] + cheia and len(d["items"]) in PAPEIS]
                    aberta["papel"] = PAPEIS[desenhos[0][1]] if desenhos else None
                    aberta["linhas"] += [{"p": num, "c": q["c"], "x": 0, "y": 0, "t": [[q["t"], "i"]]} for q in tipo]
            if not aberta:
                continue
            t = trechos(l, aberta["letra"])
            escala = 9 / aberta["letra"][1]
            if not t:
                continue
            texto = "".join(x[0] for x in t).strip()
            longe = anterior and (l["c"] != anterior["c"] or anterior["p"] != num or (l["base"] - anterior["base"]) * escala > 17)
            # Depois dos atributos só vêm perícias, equipamento e tesouro.
            if aberta["atributos"] and (longe or t[0][1] == "r") and aberta["habilidades"] and not RESTO.match(texto):
                aberta = None
                continue
            if t[0][1] == "r" and not RESTO.match(texto) and not CABECALHO.match(texto):
                aberta["habilidades"] = True
            if t[0][1] == "r" and ATRIBUTOS.match(texto):
                aberta["atributos"] = True
            if re.match(r"Percepção|Sentidos", texto) and t[0][1] == "r":
                t[0][1] = "n"
            # "Corpo a Corpo Espada longa": o nome da arma também veio em negrito.
            junto = re.match(r"((?:Corpo[- ]a[- ]Corpo|[ÀÁA] Distância|Equipamento|Tesouro|Perícias|Defesa|Pontos de Vida):?)\s+(\S.*)$", t[0][0], re.I | re.S)
            if t[0][1] == "r" and junto:
                t[0][0] = junto[1]
                t.insert(1, [" " + junto[2], "n"])
            l["p"] = num
            anterior = l
            nova = {"p": num, "c": l["c"], "x": round(l["x"]), "y": round(l["base"] * escala), "t": t}
            u = aberta["linhas"][-1] if aberta["linhas"] else None
            if u and u["p"] == num and u["c"] == l["c"] and abs(u["y"] - nova["y"]) < 3 and u["y"]:
                u["t"] += t
            else:
                aberta["linhas"].append(nova)
    for f in fichas:
        del f["letra"], f["atributos"], f["habilidades"]
        rotulos = [t for l in f["linhas"] for t in l["t"] if t[1] == "r"]
        if any(t[0].startswith("INICIATIVA") for t in rotulos):
            for t in rotulos:
                t[0] = sem_caixa_alta(t[0])
    json.dump([f for f in fichas if f["linhas"]], open(destino, "w"), ensure_ascii=False)


if __name__ == "__main__":
    main(*sys.argv[1:3])
