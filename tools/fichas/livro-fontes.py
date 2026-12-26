"""Lê as fichas de um livro pelo tipo de letra do PDF (Bestiário de Arton, Guerra Artoniana e Revista Tormenta20).

O bloco de ficha usa Source Sans 9; rótulos e nomes de habilidade são vermelhos; caixas, legendas e texto
corrido usam outras fontes ou cores. Assim nada de fora entra na ficha. Uso:

  python3 tools/fichas/livro-fontes.py "T20 - Bestiário de Arton.pdf" saida.json

Saída: uma ficha por título, com papel de combate (ícone ao lado do tamanho) e linhas de trechos
[texto, estilo], em que o estilo é "n" (normal), "i" (itálico), "r" (rótulo vermelho) ou "m" (ícone de magia).
"""
import json
import re
import sys

import pymupdf

# Texto em branco ou amarelo é legenda ou caixa. Fichas de destaque trocam o vermelho dos rótulos por outra cor.
FORA = (0xFFFFFF, 0xF8DE7E, 0xCC152B)
TIPOS = re.compile(r"(?:Animal|Construc?to|Esp[íi]rito|Gigante|Humanoide|Monstro|Mort[oa][- ]viv[oa])\b", re.I)
# Quantidade de traços do desenho de cada ícone, conferida com as fichas e com a página 14 do livro.
PAPEIS = {52: "lackey", 53: "lackey", 56: "solo", 31: "special"}


ND = re.compile(r"ND\s*\S+$", re.I)
MINUSCULAS = ("de", "da", "do", "das", "dos", "e", "a", "o", "à", "em", "com", "para", "no", "na")


def sem_caixa_alta(texto):
    """"CORPO A CORPO (PADRÃO, 2 PM)" vira "Corpo a Corpo (Padrão, 2 PM)". Há revistas com os rótulos em caixa alta."""
    def palavra(m):
        p = m.group().lower()
        if m.group() in ("PM", "PV", "CD"):
            return m.group()
        return p if m.start() and p in MINUSCULAS else p[0].upper() + p[1:]
    return re.sub(r"[^\W\d_]+", palavra, texto)


def trechos(linha, fora=FORA):
    saida, versalete = [], False
    for s in linha["spans"]:
        # Versalete: a maiúscula em corpo 9 e o resto da palavra em corpo 6, em trechos separados.
        if s["font"] == "SourceSansPro-Bold-SC700" and 5.8 <= s["size"] <= 10.2 and s["color"] not in fora:
            if versalete:
                saida[-1][0] += s["text"].replace("\t", " ")
            else:
                saida.append([s["text"].replace("\t", " "), "r"])
            versalete = True
            continue
        versalete = False
        if s["font"] == "SpiralsFont":
            saida.append(["", "m"])
        elif s["font"].startswith("SourceSansPro") and 8.1 <= s["size"] <= 10.2 and s["color"] not in fora:
            estilo = "r" if s["color"] and re.search("Bold|Black", s["font"]) else "i" if "It" in s["font"] else "n"
            saida.append([s["text"].replace("\t", " "), estilo])
        elif s["text"].strip():
            return None
    return saida if any(t.strip() for t, _ in saida) else None


def pagina_clara(dados):
    """Ficha de destaque com texto branco sobre a ilustração: os rótulos (Iniciativa, Defesa) são amarelos ou brancos."""
    for bloco in dados["blocks"]:
        for linha in bloco.get("lines", []):
            for s in linha["spans"]:
                claro = s["color"] >> 16 > 0xF0 and (s["color"] >> 8 & 0xFF) > 0xD0
                if claro and re.search("Bold|Black", s["font"]) and s["font"].startswith("SourceSansPro") and s["size"] > 8 and re.match(r"(?:Iniciativa|Defesa|I|D)\s*$", s["text"]):
                    return True
    return False


def main(arquivo, destino):
    fichas, atual, fim = [], None, None
    for num, pagina in enumerate(pymupdf.open(arquivo), 1):
        itens, icones, dados = [], None, pagina.get_text("dict")
        fora = () if pagina_clara(dados) else FORA
        todas = [l for b in dados["blocks"] for l in b.get("lines", [])]
        # As colunas começam em 51 e 289 nas páginas pares e em 71 e 309 nas ímpares; há PDF com a ordem trocada.
        escuras = [l for l in todas if l["spans"][0]["color"] != 0xFFFFFF] if fora else todas
        pares, impares = (sum(any(x - 3 < l["bbox"][0] < x + 3 for x in xs) for l in escuras) for xs in ((51, 289), (71, 309)))
        par = pares * 2 >= impares if num % 2 == 0 else impares * 2 < pares
        meio = 281 if par else 301
        # Outro formato de página: a segunda coluna é a primeira margem repetida depois da metade esquerda.
        direita = [round(l["bbox"][0]) for l in todas]
        margem = min((x for x in set(direita) if 270 < x < 309 and direita.count(x) >= 8), default=289)
        if max(pares, impares) < 5 and abs(margem - 289) > 3 and margem < 306:
            meio = margem - 8
        # O ND fica à direita do nome, em qualquer cor ou tamanho: serve para achar o nome, mas não faz parte dele.
        nds = [l["bbox"] for l in todas if l["spans"][0]["font"].startswith("Tormenta20") and ND.match("".join(s["text"] for s in l["spans"]).strip())]
        for bloco in dados["blocks"]:
            for linha in bloco.get("lines", []):
                x0, y0, x1, y1 = linha["bbox"]
                s = linha["spans"][0]
                base = [int(x0 >= meio), y0, x0, x1]
                letra = "".join(t["text"] for t in linha["spans"]).strip() if s["font"].startswith("Tormenta20") else ""
                if ND.match(letra):
                    continue
                com_nd = 22 <= s["size"] < 28 and any(int(n[0] >= meio) == base[0] and abs(n[3] - y1) < 8 for n in nds)
                if (14.5 < s["size"] < 17.5 or 19.5 < s["size"] < 22 or com_nd) and letra and s["color"] not in fora[:2]:
                    itens.append(base + ["titulo", re.sub(r"\s+ND\s*\S+$", "", letra), y1])
                else:
                    t = trechos(linha, fora)
                    if t:
                        itens.append(base + ["texto", t])
        itens.sort(key=lambda i: (i[0], i[1]))
        # Trechos na mesma altura e coluna são a mesma linha.
        linhas = []
        for i in itens:
            if linhas and i[4] == "texto" == linhas[-1][-1][4] and i[0] == linhas[-1][-1][0] and abs(i[1] - linhas[-1][0][1]) < 3:
                linhas[-1].append(i)
            else:
                linhas.append([i])
        for grupo in linhas:
            grupo.sort(key=lambda i: i[2])
            i = grupo[0]
            if i[4] == "titulo":
                # Nome em duas linhas: as caixas se encostam. Mais longe que isso, o de cima era o título da seção.
                if atual and not atual["linhas"] and atual["pagina"] == num and fim and fim[0] == i[0] and i[1] < fim[1] and abs(i[6] - i[1] - fim[2]) < 2:
                    atual["nome"] += " " + i[5]
                else:
                    atual = {"nome": i[5], "pagina": num, "papel": None, "linhas": []}
                    fichas.append(atual)
                fim = (i[0], i[6], i[6] - i[1])
                continue
            if not atual:
                continue
            texto = [t for g in grupo for t in g[5]]
            # Título de seção no meio da ficha: o que vem depois ainda é habilidade da criatura de cima.
            if not atual["linhas"] and texto[0][1] == "r" and len(fichas) > 1 and fichas[-2]["linhas"] and not re.match("inic", texto[0][0], re.I):
                fichas.pop()
                atual = fichas[-1]
            if not atual["linhas"] and TIPOS.match(texto[0][0]):
                icones = icones or [(d["rect"], len(d["items"])) for d in pagina.get_drawings() if 6 < d["rect"].width < 11 and 6 < d["rect"].height < 11]
                x1 = max(g[3] for g in grupo if any(t.strip() for t, _ in g[5]))
                perto = [n for r, n in icones if n in PAPEIS and abs(r.y0 - i[1]) < 5 and r.x0 > i[2] and r.x0 < i[2] + 230 and int(r.x0 >= meio) == i[0]]
                atual["papel"] = PAPEIS[perto[0]] if perto else None
            atual["linhas"].append({"p": num, "c": i[0], "x": round(i[2]), "y": round(i[1]), "t": texto})
    for f in fichas:
        rotulos = [t for l in f["linhas"] for t in l["t"] if t[1] == "r"]
        if any(t[0].startswith("INICIATIVA") for t in rotulos):
            for t in rotulos:
                t[0] = sem_caixa_alta(t[0])
    json.dump([f for f in fichas if f["linhas"]], open(destino, "w"), ensure_ascii=False)


if __name__ == "__main__":
    main(*sys.argv[1:3])
