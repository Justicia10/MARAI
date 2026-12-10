"""Membuat ikon peluncur dan layar pembuka Android dari ikon PWA MARAI (public/ikon/).

Jalankan dari akar repositori setelah `npx cap add android`:  python3 scripts/android/ikon.py
Memerlukan Pillow. Menimpa PNG bawaan Capacitor di android/app/src/main/res/.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
RES = ROOT / 'android/app/src/main/res'
MASKABLE = Image.open(ROOT / 'public/ikon/ikon-maskable-512.png').convert('RGBA')
BG = MASKABLE.getpixel((4, 4))

LAUNCHER = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
FOREGROUND = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}


def resized(size: int) -> Image.Image:
    return MASKABLE.resize((size, size), Image.LANCZOS)


def rounded(size: int, radius_ratio: float) -> Image.Image:
    img = resized(size)
    mask = Image.new('L', (size, size), 0)
    r = int(size * radius_ratio)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=r, fill=255)
    img.putalpha(mask)
    return img


for density, size in LAUNCHER.items():
    folder = RES / f'mipmap-{density}'
    rounded(size, 0.18).save(folder / 'ic_launcher.png')
    rounded(size, 0.5).save(folder / 'ic_launcher_round.png')
for density, size in FOREGROUND.items():
    resized(size).save(RES / f'mipmap-{density}' / 'ic_launcher_foreground.png')

# Layar pembuka: latar pink dengan ikon di tengah, ukuran mengikuti file bawaan.
for splash in RES.glob('drawable*/splash.png'):
    w, h = Image.open(splash).size
    canvas = Image.new('RGBA', (w, h), BG)
    s = int(min(w, h) * 0.45)
    canvas.alpha_composite(resized(s), ((w - s) // 2, (h - s) // 2))
    canvas.convert('RGB').save(splash)

(RES / 'values/ic_launcher_background.xml').write_text(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
    f'    <color name="ic_launcher_background">#{BG[0]:02X}{BG[1]:02X}{BG[2]:02X}</color>\n</resources>\n'
)
print('ikon Android diperbarui, latar', BG)
