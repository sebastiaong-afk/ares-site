"""Gera assets/og-image.png (1200x630) para o site. Uso: python3 tools/og.py ares public"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

mode, out = sys.argv[1], sys.argv[2]
if mode != "ares":
    raise SystemExit("uso: python3 tools/og.py ares public")
os.makedirs(os.path.join(out, "assets"), exist_ok=True)
W, H = 1200, 630

def font(size, bold=False):
    names = ["DejaVuSans-Bold.ttf"] if bold else ["DejaVuSans.ttf"]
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

img = Image.new("RGB", (W, H), "white")
d = ImageDraw.Draw(img)
symbol_path = os.path.join(out, "assets", "symbol.png")
logo_path = os.path.join(out, "assets", "logo.png")
mark = Image.open(symbol_path if os.path.exists(symbol_path) else logo_path).convert("RGBA")
mh = 168
mw = int(mark.width * mh / mark.height)
mark = mark.resize((mw, mh))
img.paste(mark, ((W - mw) // 2, 48), mark)
center(d, 240, "ARES Connect · Sea Brasil Hub", font(42, True), "#0B1F3A")
center(d, 310, "Inteligência de Receita", font(32, True), "#1749C9")
center(d, 372, "Ajuda sua equipe a acompanhar cada contato", font(26), "#55657D")
center(d, 412, "e preparar a próxima ação, com aprovação de uma pessoa.", font(26), "#55657D")
for i in range(W):
    t = i / W
    d.line([(i, H - 12), (i, H)], fill=(int(34 - 4 * t), int(195 - 88 * t), int(255)))
img.save(os.path.join(out, "assets", "og-image.png"), optimize=True)
