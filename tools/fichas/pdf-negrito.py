"""Extrai dos PDFs o que o texto corrido perde: trechos em negrito, títulos e a ordem das colunas.

Uso: python3 pdf-negrito.py <pasta dos PDFs> <pasta de saída>
Grava um .json por PDF, na mesma subpasta: {"<página>": {"negrito": [...], "titulos": [[texto, tamanho, x, y], ...],
"fichas": [[linha de Iniciativa, x, y], ...], "largura": n, "corpo": tamanho da letra comum, "linhas": [...]}}
Só guarda páginas que parecem ter ficha (Iniciativa e Defesa). Requer PyMuPDF.
"""
import json
import re
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pymupdf


def negrito(span):
    return bool(span["flags"] & 16) or bool(re.search(r"bold|black|heavy|semibold", span["font"], re.I))


def pagina(p):
    vistos, linhas = set(), []
    for b in p.get_text("dict", flags=pymupdf.TEXT_PRESERVE_WHITESPACE)["blocks"]:
        for l in b.get("lines", []):
            if abs(l["dir"][1]) > 0.1:
                continue  # texto na vertical (marcador lateral)
            spans = [s for s in l["spans"] if s["text"].strip()]
            if not spans:
                continue
            texto = re.sub(r"\s+", " ", "".join(s["text"] for s in l["spans"])).strip()
            x0, y0, x1, y1 = l["bbox"]
            chave = (texto, round(x0 / 3), round(y0 / 3))
            if chave in vistos:
                continue  # legenda desenhada duas vezes (contorno)
            vistos.add(chave)
            n = ""
            for s in l["spans"]:
                if s["text"].strip() and not negrito(s):
                    break
                n += s["text"]
            linhas.append({"t": texto, "n": re.sub(r"\s+", " ", n).strip(), "x": x0, "x1": x1, "y": y0, "s": round(max(s["size"] for s in spans), 1)})
    return linhas


def tamanho_do_corpo(linhas):
    """Tamanho de letra que mais aparece na página (em caracteres)."""
    c = Counter()
    for l in linhas:
        c[l["s"]] += len(l["t"])
    return c.most_common(1)[0][0] if c else 0


def em_colunas(linhas, largura):
    """Ordena por página (se dupla), coluna e altura, juntando pedaços da mesma linha."""
    paginas = 2 if largura > 800 else 1
    col = largura / paginas / 2
    # Página com colunas de larguras diferentes: muitas linhas começam no meio de uma metade.
    inicios = Counter(round(l["x"]) for l in linhas)
    cortes = []
    for x, n in inicios.most_common(6):
        if n >= 15 and (x + 12) % col > 120 and all(abs(x - c) > 60 for c in cortes):
            cortes.append(x)

    def coluna(l):
        c = int((l["x"] + 12) // col)
        return c + (0.5 if any(int((k + 12) // col) == c and l["x"] >= k - 4 for k in cortes) else 0)

    linhas = sorted(linhas, key=lambda l: (coluna(l), l["y"], l["x"]))
    out = []
    for l in linhas:
        if out and coluna(out[-1]) == coluna(l) and abs(out[-1]["y"] - l["y"]) < 3 and l["x"] >= out[-1]["x1"] - 2:
            if out[-1]["n"] == out[-1]["t"]:
                out[-1]["n"] = (out[-1]["t"] + " " + l["n"]).strip()
            out[-1]["t"] += " " + l["t"]
            out[-1]["x1"] = l["x1"]
        else:
            out.append(dict(l))
    return [l["t"] for l in out], out


def processa(args):
    pdf, saida = args
    out = {}
    with pymupdf.open(pdf) as d:
        for i, p in enumerate(d, 1):
            bruto = p.get_text()
            if not (re.search(r"iniciativa", bruto, re.I) and re.search(r"defesa", bruto, re.I)):
                # A ficha pode continuar na página seguinte.
                if str(i - 1) not in out or not re.search(r"\bFor\b|Tesouro", bruto, re.I):
                    continue
            ls = pagina(p)
            ordem, juntas = em_colunas(ls, p.rect.width)
            out[str(i)] = {
                "negrito": sorted({l["n"] for l in ls + juntas if len(l["n"]) > 2}),
                "titulos": [[l["t"], l["s"], round(l["x"]), round(l["y"])] for l in ls if l["s"] >= 11 or re.search(r"\bND\s*[\dS¼½⅓⅛]", l["t"])],
                "fichas": [[l["t"], round(l["x"]), round(l["y"])] for l in ls if re.match(r"iniciativa\s*[+\-–−]?\s*\d", l["t"], re.I)],
                "largura": round(p.rect.width),
                "corpo": tamanho_do_corpo(ls),
                "linhas": ordem,
            }
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(json.dumps(out, ensure_ascii=False), encoding="utf8")
    return pdf.name, len(out)


if __name__ == "__main__":
    origem, destino = Path(sys.argv[1]), Path(sys.argv[2])
    tarefas = [(p, destino / p.relative_to(origem).with_suffix(".json")) for p in sorted(origem.rglob("*.pdf"))]
    with ProcessPoolExecutor(max_workers=3) as ex:
        for nome, n in ex.map(processa, tarefas):
            print(f"{n:4} páginas  {nome}")
