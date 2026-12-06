"""Gera assets/og-image.png (1200x630) para o site. Uso: python3 tools/og.py split|ares public"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

mode, out = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(out, "assets"), exist_ok=True)
W, H = 1200, 630

def font(size, bold=False, serif=False):
    names = (["DejaVuSerif-Bold.ttf"] if serif else ["DejaVuSans-Bold.ttf"]) if bold else ["DejaVuSans.ttf"]
    for d in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/dejavu/", ""):
        for n in names:
            try:
                return ImageFont.truetype(d + n, size)
            except Exception:
                pass
    return ImageFont.load_default()

def center(d, y, text, f, fill):
    w = d.textlength(text, font=f)
    d.text(((W - w) / 2, y), text, font=f, fill=fill)

if mode == "split":
    img = Image.new("RGB", (W, H), "#0B3D37")
    d = ImageDraw.Draw(img)
    for i in range(H):  # degradê vertical
        t = i / H
        c = (int(7 + 4 * t), int(42 + 19 * t), int(38 + 17 * t))
        d.line([(0, i), (W, i)], fill=c)
    # marca: linha que se divide em duas
    x0, y0 = 507, 150
    pts_a = [(x0, y0), (x0 + 70, y0), (x0 + 130, y0 - 36), (x0 + 200, y0 - 36)]
    pts_b = [(x0 + 70, y0), (x0 + 130, y0 + 36), (x0 + 200, y0 + 36)]
    d.line(pts_a, fill="#5FE0BC", width=14, joint="curve")
    d.line(pts_b, fill="#5FE0BC", width=14, joint="curve")
    d.ellipse([x0 - 14, y0 - 14, x0 + 14, y0 + 14], fill="#C8A24A")
    center(d, 230, "Split Jurídico", font(84, True, True), "white")
    center(d, 360, "Do alvará ao repasse ao cliente, sem planilha.", font(36), "#CFE3DE")
    center(d, 430, "A IA propõe. A sua equipe aprova.", font(30), "#5FE0BC")
    d.rectangle([0, H - 10, W, H], fill="#19B58A")
else:
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)
    logo = Image.open(os.path.join(out, "assets", "logo.png")).convert("RGBA")
    lw = 560
    logo = logo.resize((lw, int(logo.height * lw / logo.width)))
    img.paste(logo, ((W - lw) // 2, 60), logo)
    center(d, 330, "Encontre e atenda os compradores certos.", font(46, True), "#0B1F3A")
    center(d, 410, "Sinais, ficha pronta, rascunho conferido e uma pessoa que aprova.", font(28), "#55657D")
    center(d, 460, "A partir de R$ 1.800 por mês", font(28, True), "#1E6BFF")
    for i in range(W):
        t = i / W
        d.line([(i, H - 12), (i, H)], fill=(int(34 - 4 * t), int(195 - 88 * t), int(255)))
img.save(os.path.join(out, "assets", "og-image.png"), optimize=True)
