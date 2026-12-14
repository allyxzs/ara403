#!/usr/bin/env python3
"""Gera assets/demo.gif e assets/print.png (820x460) com PIL.

A cena é a estufa do ARA 403: os canteiros do exemplo embutido
aparecem um a um — verdes os cobertos, terra os descobertos,
palha o teste órfão — e o painel fecha com os números reais
da demo (6 módulos, 3 cobertos, risco 306).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
LARGURA, ALTURA = 820, 460

PAPEL = (246, 241, 227)
VIDRO = (223, 233, 210)
TINTA = (46, 42, 32)
CINZA = (107, 99, 80)
TERRA = (110, 61, 28)
TERRA_CLARA = (156, 90, 46)
VERDE = (62, 125, 58)
VERDE_CLARO = (76, 138, 68)
PALHA = (217, 164, 65)
LINHA = (216, 201, 163)
CARTAO = (255, 253, 244)

FONTES = "/usr/share/fonts/truetype/dejavu/"


def fonte(nome, tamanho):
    return ImageFont.truetype(FONTES + nome, tamanho)


SERIF_B = lambda t: fonte("DejaVuSerif-Bold.ttf", t)
SERIF_I = lambda t: fonte("DejaVuSerif-Italic.ttf", t)
SANS = lambda t: fonte("DejaVuSans.ttf", t)
SANS_B = lambda t: fonte("DejaVuSans-Bold.ttf", t)
MONO = lambda t: fonte("DejaVuSansMono.ttf", t)
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)

# (nome, detalhe, tipo) — números reais da demo determinística
CANTEIROS = [
    ("src/estoque.ts", "87 linhas · risco 179", "terra"),
    ("src/relatorio.go", "38 linhas · risco 106", "terra"),
    ("src/cache.ts", "24 linhas · coberto", "verde"),
    ("src/precos.ts", "16 linhas · coberto", "verde"),
    ("src/frete.py", "16 linhas · coberto", "verde"),
    ("src/util.ts", "8 linhas · risco 12", "terra"),
    ("tests/pagamento.test.ts", "teste órfão", "palha"),
]

CORES = {"verde": VERDE_CLARO, "terra": TERRA_CLARA, "palha": PALHA}


def desenhar(visiveis, painel_completo):
    img = Image.new("RGB", (LARGURA, ALTURA), PAPEL)
    d = ImageDraw.Draw(img)

    # Telhado de vidro da estufa
    d.rectangle([0, 0, LARGURA, 92], fill=VIDRO)
    for i in range(8):
        x = 16 + i * 100
        d.line([x, 92, x + 50, 22, x + 100, 92], fill=(169, 189, 147), width=3)
    d.line([0, 92, LARGURA, 92], fill=TERRA, width=4)

    d.text((36, 104), "ARA 403 — Cobertura Viva", font=SERIF_B(30), fill=TINTA)
    d.text((36, 142), "O que não tem teste, fica a céu aberto.", font=SERIF_I(17), fill=TERRA)

    # Grade de canteiros (4 + 3)
    x0, y0, w, h, gap = 36, 182, 176, 84, 14
    for i, (nome, detalhe, tipo) in enumerate(CANTEIROS):
        col, lin = i % 4, i // 4
        x = x0 + col * (w + gap)
        y = y0 + lin * (h + gap)
        if i < visiveis:
            cor = CORES[tipo]
            d.rounded_rectangle([x, y, x + w, y + h], radius=8, fill=cor)
            # Sulcos do canteiro, um tom abaixo da cor base
            sulco = tuple(max(0, c - 22) for c in cor)
            for s in range(1, 4):
                yy = y + s * h // 4
                d.line([x + 6, yy, x + w - 6, yy], fill=sulco, width=5)
            texto_cor = (253, 243, 227) if tipo != "palha" else (61, 44, 8)
            # Nome pode quebrar em duas linhas
            partes = nome.replace("src/", "src/\n").replace("tests/", "tests/\n")
            d.multiline_text((x + 10, y + 8), partes, font=MONO_B(12), fill=texto_cor, spacing=2)
            d.text((x + 10, y + h - 24), detalhe, font=SANS(11), fill=texto_cor)
        else:
            d.rounded_rectangle([x, y, x + w, y + h], radius=8, outline=LINHA, width=2)

    # Rodapé com os números da demo
    ry = 182 + 2 * (84 + 14) + 10
    if painel_completo:
        d.rounded_rectangle([36, ry, LARGURA - 36, ALTURA - 18], radius=8, fill=CARTAO, outline=LINHA, width=2)
        d.text((54, ry + 10), "6 módulos · 3 cobertos · 3 a céu aberto · 1 órfão", font=SANS_B(15), fill=TINTA)
        d.text((54, ry + 34), "cobertura estrutural 50,0% · risco total 306 (297 a céu aberto)", font=SANS(13), fill=CINZA)
    else:
        d.text((36, ry + 16), "mapeando os canteiros da pasta…", font=SERIF_I(15), fill=CINZA)
    return img


def main():
    quadros = []
    for visiveis in range(0, len(CANTEIROS) + 1):
        quadros.append(desenhar(visiveis, painel_completo=False))
    final = desenhar(len(CANTEIROS), painel_completo=True)
    quadros.extend([final, final])

    assets = RAIZ / "assets"
    assets.mkdir(exist_ok=True)
    quadros[0].save(
        assets / "demo.gif",
        save_all=True,
        append_images=quadros[1:],
        duration=[500] + [650] * 7 + [2400, 600],
        loop=0,
    )
    final.save(assets / "print.png")
    print(f"demo.gif: {len(quadros)} quadros 820x460")
    print("print.png: 820x460")


if __name__ == "__main__":
    main()
