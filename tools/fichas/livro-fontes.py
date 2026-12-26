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
TIPOS = ("Animal", "Construto", "Espírito", "Humanoide", "Monstro", "Morto-vivo")
# Quantidade de traços do desenho de cada ícone, conferida com as fichas e com a página 14 do livro.
PAPEIS = {53: "lackey", 56: "solo", 31: "special"}


MINUSCULAS = ("de", "da", "do", "das", "dos", "e", "a", "o", "à", "em", "com", "para", "no", "na")


def sem_caixa_alta(texto):
    """"CORPO A CORPO (PADRÃO, 2 PM)" vira "Corpo a Corpo (Padrão, 2 PM)". Há revistas com os rótulos em caixa alta."""
    def palavra(m):
        p = m.group().lower()
        if m.group() in ("PM", "PV", "CD"):
            return m.group()
        return p if m.start() and p in MINUSCULAS else p[0].upper() + p[1:]
    return re.sub(r"[^\W\d_]+", palavra, texto)


def trechos(linha):
    saida, versalete = [], False
    for s in linha["spans"]:
        # Versalete: a maiúscula em corpo 9 e o resto da palavra em corpo 6, em trechos separados.
        if s["font"] == "SourceSansPro-Bold-SC700" and 5.8 <= s["size"] <= 10.2 and s["color"] not in FORA:
            if versalete:
                saida[-1][0] += s["text"].replace("\t", " ")
            else:
                saida.append([s["text"].replace("\t", " "), "r"])
            versalete = True
            continue
        versalete = False
        if s["font"] == "SpiralsFont":
            saida.append(["", "m"])
        elif s["font"].startswith("SourceSansPro") and 8.1 <= s["size"] <= 10.2 and s["color"] not in FORA:
            estilo = "r" if s["color"] and "Bold" in s["font"] else "i" if "It" in s["font"] else "n"
            saida.append([s["text"].replace("\t", " "), estilo])
        elif s["text"].strip():
            return None
    return saida if any(t.strip() for t, _ in saida) else None


def main(arquivo, destino):
    fichas, atual = [], None
    for num, pagina in enumerate(pymupdf.open(arquivo), 1):
        meio = 281 if num % 2 == 0 else 301
        itens, icones = [], None
        for bloco in pagina.get_text("dict")["blocks"]:
            for linha in bloco.get("lines", []):
                x0, y0, x1, y1 = linha["bbox"]
                s = linha["spans"][0]
                base = [int(x0 >= meio), y0, x0, x1]
                if s["font"].startswith("Tormenta20") and 14.5 < s["size"] < 17.5 and s["color"] not in FORA[:2]:
                    itens.append(base + ["titulo", "".join(t["text"] for t in linha["spans"]).strip()])
                else:
                    t = trechos(linha)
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
                if atual and not atual["linhas"] and atual["pagina"] == num:
                    atual["nome"] += " " + i[5]
                else:
                    atual = {"nome": i[5], "pagina": num, "papel": None, "linhas": []}
                    fichas.append(atual)
                continue
            if not atual:
                continue
            texto = [t for g in grupo for t in g[5]]
            if not atual["linhas"] and texto[0][0].split(" ")[0] in TIPOS:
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
