#!/usr/bin/env python3
"""Gera assets/demo.gif e assets/print.png (820x460) com PIL.

A cena é a planta da estufa do ARA 403 vista de cima: canteiros
irregulares cercados de madeira aparecem um a um — muda verde com
flores para módulo com teste, terra seca rachada para descoberto,
palha para o teste órfão — enquanto o regador enche até a cobertura
e o termômetro sobe até o risco. Números reais da demo determinística:
6 módulos, 3 cobertos, cobertura 50,0%, risco 297 a céu aberto de 306.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
LARGURA, ALTURA = 820, 460

CASCALHO = (230, 217, 184)
SOLO = (74, 47, 27)
MADEIRA = (122, 74, 36)
MADEIRA_ESCURA = (63, 39, 18)
PLACA = (110, 68, 35)
CREME = (255, 248, 230)
PAPEL = (247, 239, 219)
TINTA = (44, 33, 20)
CINZA = (95, 81, 56)
VERDE = (46, 107, 42)
FOLHA = (76, 154, 63)
FOLHA_CLARA = (121, 182, 87)
CANTEIRO_VERDE = (51, 81, 42)
SECO = (196, 154, 99)
SECO_GRAVE = (168, 124, 72)
PALHA = (217, 164, 65)
AGUA = (91, 155, 196)
RISCO = (179, 58, 30)
FLORES = [(231, 127, 162), (246, 196, 83), (242, 240, 228), (195, 155, 211), (239, 131, 84)]

FONTES = "/usr/share/fonts/truetype/dejavu/"


def fonte(nome, tamanho):
    return ImageFont.truetype(FONTES + nome, tamanho)


SERIF_B = lambda t: fonte("DejaVuSerif-Bold.ttf", t)
SERIF_I = lambda t: fonte("DejaVuSerif-Italic.ttf", t)
SANS = lambda t: fonte("DejaVuSans.ttf", t)
SANS_B = lambda t: fonte("DejaVuSans-Bold.ttf", t)
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)

# (nome, detalhe, tipo) na ordem da planta — números reais da demo
CANTEIROS = [
    ("estoque.ts", "risco 179", "seco-grave"),
    ("relatorio.go", "risco 106", "seco-grave"),
    ("util.ts", "risco 12", "seco"),
    ("cache.ts", "com teste", "verde"),
    ("frete.py", "com teste", "verde"),
    ("precos.ts", "com teste", "verde"),
    ("pagamento.test.ts", "teste órfão", "palha"),
]
# Fileiras irregulares 4 + 3 dentro da planta (x, y, largura, altura)
LUGARES = [
    (40, 126, 124, 124),
    (176, 120, 112, 110),
    (300, 128, 102, 118),
    (414, 122, 94, 104),
    (42, 270, 150, 138),
    (204, 264, 142, 144),
    (358, 272, 150, 134),
]
CORES = {"verde": CANTEIRO_VERDE, "seco": SECO, "seco-grave": SECO_GRAVE, "palha": PALHA}


def muda(d, x, y, escala, flor):
    d.line([x, y + 12 * escala, x, y - 4 * escala], fill=VERDE, width=max(2, round(3 * escala)))
    for sinal, cor in ((-1, FOLHA), (1, FOLHA_CLARA)):
        ponta = (x + sinal * 15 * escala, y - 6 * escala)
        base = (x, y + 4 * escala)
        meio = (x + sinal * 9 * escala, y + 6 * escala)
        d.polygon([base, ponta, meio], fill=cor)
    if flor:
        for p in range(5):
            a = math.radians(p * 72)
            cx, cy = x + math.cos(a) * 6 * escala, y - 11 * escala + math.sin(a) * 6 * escala
            r = 5 * escala
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=flor)
        r = 3.4 * escala
        d.ellipse([x - r, y - 11 * escala - r, x + r, y - 11 * escala + r], fill=(246, 196, 83))


def rachaduras(d, cx, cy, grave):
    largura = 3 if grave else 2
    tracos = [
        [(cx, cy), (cx - 30, cy - 10), (cx - 46, cy - 3)],
        [(cx, cy), (cx + 27, cy - 14), (cx + 48, cy - 8)],
        [(cx, cy), (cx - 14, cy + 18), (cx - 36, cy + 25)],
        [(cx, cy), (cx + 21, cy + 16), (cx + 42, cy + 14)],
        [(cx - 30, cy - 10), (cx - 39, cy - 23)],
        [(cx + 27, cy - 14), (cx + 34, cy - 27)],
    ]
    for traco in tracos:
        d.line(traco, fill=(93, 58, 26), width=largura, joint="curve")


def desenhar_canteiro(img, indice, nome, detalhe, tipo):
    x, y, w, h = LUGARES[indice]
    raio = round(h * 0.38)
    camada = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    d.rounded_rectangle([x, y, x + w, y + h], radius=raio, fill=CORES[tipo] + (255,))
    rng = random.Random(4030 + indice * 977)
    cx, cy = x + w // 2, y + h // 2 + 8
    if tipo == "verde":
        for _ in range(10):
            gx, gy = x + rng.randint(14, w - 14), y + rng.randint(12, h - 12)
            r = rng.randint(13, 26)
            cor = (62, 125, 58) if rng.random() < 0.5 else (85, 143, 69)
            d.ellipse([gx - r, gy - r, gx + r, gy + r], fill=cor + (140,))
        for j in range(3):
            mx = x + 30 + j * (w - 60) // 2
            my = cy + (-4 if j % 2 == 0 else 16)
            muda(d, mx, my, 0.95, FLORES[(indice + j) % len(FLORES)])
    elif tipo == "palha":
        for j in range(6):
            sx = x + 16 + j * 20
            d.line([sx, y + h - 24, sx + 28, y + h - 58], fill=(168, 127, 44, 200), width=3)
        muda(d, cx, cy + 2, 1.05, FLORES[indice % len(FLORES)])
    else:
        rachaduras(d, cx, cy, tipo == "seco-grave")
        for _ in range(3):
            tx, ty = x + rng.randint(24, w - 24), y + rng.randint(40, h - 34)
            for dx in (-6, 0, 7):
                d.line([tx, ty, tx + dx, ty - 14], fill=(138, 106, 52), width=2)
    # Recorta a decoração no formato orgânico do canteiro
    mascara = Image.new("L", img.size, 0)
    ImageDraw.Draw(mascara).rounded_rectangle([x, y, x + w, y + h], radius=raio, fill=255)
    img.paste(Image.alpha_composite(img.convert("RGBA"), camada).convert("RGB"), (0, 0), mascara)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x, y, x + w, y + h], radius=raio, outline=MADEIRA, width=6)
    # Plaquinha espetada com o nome
    fonte_nome = MONO_B(11)
    largura_placa = min(w - 18, round(d.textlength(nome, font=fonte_nome)) + 16)
    d.rounded_rectangle([x + 10, y + 10, x + 10 + largura_placa, y + 32], radius=4,
                        fill=(243, 223, 174), outline=MADEIRA, width=2)
    d.rectangle([x + 20, y + 32, x + 26, y + 46], fill=MADEIRA)
    d.text((x + 18, y + 14), nome, font=fonte_nome, fill=MADEIRA_ESCURA)
    # Pílula com o detalhe
    fonte_det = SANS(10)
    largura_pilula = round(d.textlength(detalhe, font=fonte_det)) + 18
    d.rounded_rectangle([x + 10, y + h - 30, x + 10 + largura_pilula, y + h - 10], radius=10, fill=CREME)
    d.text((x + 19, y + h - 26), detalhe, font=fonte_det, fill=TINTA)


def desenhar_regador(d, x, y, fracao):
    """Regador com o nível de água da cobertura (fracao de 0 a 1)."""
    # Bico e alça
    d.polygon([(x + 26, y + 30), (x - 4, y + 8), (x - 10, y + 18), (x + 20, y + 44)], fill=(62, 125, 58))
    d.arc([x + 52, y + 12, x + 96, y + 58], start=-80, end=70, fill=VERDE, width=7)
    # Corpo e água
    corpo = [(x + 24, y + 14), (x + 68, y + 14), (x + 74, y + 78), (x + 18, y + 78)]
    d.polygon(corpo, fill=(233, 242, 220))
    if fracao > 0:
        altura_agua = round(60 * fracao)
        topo = y + 78 - altura_agua
        recuo = round(6 * (1 - fracao))
        d.polygon([(x + 20 + recuo, topo), (x + 72 - recuo, topo),
                   (x + 74, y + 78), (x + 18, y + 78)], fill=AGUA)
    d.line(corpo + [corpo[0]], fill=VERDE, width=4, joint="curve")
    d.arc([x + 30, y - 4, x + 62, y + 24], start=180, end=360, fill=VERDE, width=6)
    for gx, gy in ((x - 12, y + 30), (x - 4, y + 40), (x - 18, y + 44)):
        d.polygon([(gx, gy), (gx + 4, gy + 8), (gx - 4, gy + 8)], fill=(61, 126, 166))


def desenhar_termometro(d, x, y, fracao):
    """Termômetro vertical do risco (fracao da escala 0–500)."""
    altura_tubo = 104
    d.rounded_rectangle([x, y, x + 26, y + altura_tubo], radius=13,
                        fill=(253, 250, 240), outline=(125, 116, 97), width=3)
    if fracao > 0:
        nivel = round((altura_tubo - 8) * min(1.0, fracao))
        d.rounded_rectangle([x + 4, y + altura_tubo - 4 - nivel, x + 22, y + altura_tubo - 4],
                            radius=9, fill=RISCO)
    d.ellipse([x - 7, y + altura_tubo - 2, x + 33, y + altura_tubo + 38],
              fill=RISCO, outline=(125, 116, 97), width=3)
    d.text((x + 32, y - 2), "500", font=SANS(10), fill=CINZA)
    d.text((x + 32, y + altura_tubo - 12), "0", font=SANS(10), fill=CINZA)


def desenhar(visiveis, painel_completo):
    img = Image.new("RGB", (LARGURA, ALTURA), CASCALHO)
    d = ImageDraw.Draw(img)
    rng = random.Random(403)
    for _ in range(260):
        gx, gy = rng.randint(0, LARGURA), rng.randint(0, ALTURA)
        d.ellipse([gx, gy, gx + 3, gy + 3], fill=(210, 194, 156))

    # Placa de madeira com o título
    d.rounded_rectangle([24, 16, 524, 92], radius=10, fill=PLACA, outline=MADEIRA_ESCURA, width=4)
    for yy in (42, 68):
        d.line([28, yy, 520, yy], fill=(93, 58, 26), width=3)
    for xx in (40, 500):
        d.ellipse([xx, 26, xx + 10, 36], fill=(207, 200, 180))
    d.text((52, 26), "ARA 403 — Cobertura Viva", font=SERIF_B(26), fill=CREME)
    d.text((52, 60), "O que não tem teste, fica a céu aberto.", font=SERIF_I(15), fill=(243, 217, 164))

    # Planta da estufa: solo escuro, caminho de cascalho no meio
    d.rounded_rectangle([24, 106, 524, 442], radius=24, fill=SOLO, outline=(109, 138, 88), width=6)
    d.line([274, 114, 274, 434], fill=(230, 217, 184), width=9)
    for i, (nome, detalhe, tipo) in enumerate(CANTEIROS):
        if i < visiveis:
            desenhar_canteiro(img, i, nome, detalhe, tipo)
            d = ImageDraw.Draw(img)
        else:
            x, y, w, h = LUGARES[i]
            d.rounded_rectangle([x, y, x + w, y + h], radius=round(h * 0.38),
                                outline=(150, 116, 78), width=3)

    # Painel lateral: regador, termômetro e números
    d.rounded_rectangle([544, 16, 796, 442], radius=18, fill=PAPEL, outline=MADEIRA, width=3)
    progresso = visiveis / len(CANTEIROS)
    d.text((564, 30), "O regador", font=SERIF_B(16), fill=(93, 58, 26))
    desenhar_regador(d, 580, 58, 0.50 * progresso)
    if painel_completo:
        d.text((682, 72), "50,0%", font=SERIF_B(27), fill=VERDE)
        d.text((682, 106), "3 de 6 módulos", font=SANS(11), fill=CINZA)
        d.text((564, 146), "linhas: 56 cobertas (29,6%)", font=SANS(11), fill=CINZA)
        d.text((564, 164), "133 a céu aberto", font=SANS(11), fill=CINZA)
    d.text((564, 192), "Termômetro de risco", font=SERIF_B(16), fill=(93, 58, 26))
    desenhar_termometro(d, 578, 220, (297 / 500) * progresso)
    if painel_completo:
        d.text((652, 248), "297", font=SERIF_B(30), fill=RISCO)
        d.text((652, 286), "risco a céu aberto", font=SANS(11), fill=CINZA)
        d.text((652, 304), "de 306 no total", font=SANS(11), fill=CINZA)
        d.line([564, 372, 776, 372], fill=(203, 178, 126), width=2)
        d.text((564, 382), "6 módulos · 3 cobertos", font=SANS_B(13), fill=TINTA)
        d.text((564, 404), "3 a céu aberto · 1 órfão", font=SANS(12), fill=CINZA)
    else:
        d.text((564, 392), "mapeando os canteiros…", font=SERIF_I(13), fill=CINZA)
    return img


def main():
    quadros = [desenhar(v, painel_completo=False) for v in range(len(CANTEIROS) + 1)]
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
