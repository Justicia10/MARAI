"""
Generator ilustrasi MARAI (gaya 2.5D kartun, palet CLAUDE.md › Visual).

Menyusun SVG di src/assets/ilustrasi/ dari bentuk dasar. Karakter dan kereta diambil dari
a2-mulai.svg agar atributnya tetap sama di semua gambar. Bangunan digambar ulang dari bentuk
umum tiap stasiun (bukan jiplakan foto), tanpa logo, tulisan, atau livery kereta sungguhan.

Jalankan dari akar repo:  python3 scripts/ilustrasi/gen.py
"""
import math
import re
from pathlib import Path

D = Path(__file__).resolve().parents[2] / 'src' / 'assets' / 'ilustrasi'
INK = '#1f2433'
S = f'stroke="{INK}" stroke-linejoin="round" stroke-linecap="round"'

# Palet: pink pastel, biru muda, putih, aksen kuning lembut dan koral.
SKY, SKY2, BLUE, BLUE_D = '#dff0fb', '#b9dcf3', '#7fb6e0', '#5b93c4'
PINK, PINK2, PINK_D = '#fbe3ec', '#f4c3d5', '#e68bb0'
CORAL, CORAL_D = '#f59e8b', '#d97a66'
BUTTER, BUTTER_D = '#fdf1c7', '#f6d77a'
MINT, MINT2, MINT_D = '#cdeedd', '#9fd8bd', '#5fb596'
WHITE, WALL_SIDE, GREY, GREY_D = '#ffffff', '#e6ebf3', '#c9cfdc', '#9aa3b8'


# --- Potongan dari a2-mulai.svg -------------------------------------------------------------
def _groups(s: str) -> list[str]:
    depth, start, out = 0, 0, []
    for m in re.finditer(r'<(/?)g\b[^>]*?(/?)>', s):
        if m.group(1) == '' and m.group(2) == '':
            if depth == 0:
                start = m.start()
            depth += 1
        elif m.group(1) == '/':
            depth -= 1
            if depth == 0:
                out.append(s[start:m.end()])
    return out


def _inner(g: str) -> str:
    return g[g.index('>') + 1 : g.rindex('</g>')]


_G = _groups((D / 'a2-mulai.svg').read_text())
CLOUD, TRAIN, NALA, RAKA = _inner(_G[1]), _inner(_G[3]), _inner(_G[4]), _inner(_G[5])


def shadow(cx, cy, rx, ry=None):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry or rx * 0.22:.1f}" fill="{INK}" opacity=".12"/>'


def nala(x, y, k=0.6):
    return shadow(x, y + 1, 16 * k / 0.6) + f'<g transform="translate({x} {y}) scale({k})">{NALA}</g>'


def raka(x, y, k=0.6):
    return shadow(x, y + 1, 16 * k / 0.6) + f'<g transform="translate({x} {y}) scale({k})">{RAKA}</g>'


def train(x, y, k=0.5):
    return f'<g transform="translate({x} {y}) scale({k})">{TRAIN}</g>'


def cloud(x, y, k=0.7):
    return f'<g transform="translate({x} {y}) scale({k})">{CLOUD}</g>'


def sun(cx, cy, r=12, rays=True):
    out = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{BUTTER_D}" stroke-width="2" {S}/>'
    if rays:
        for i in range(8):
            a = i * math.pi / 4
            out += f'<path d="M{cx + (r + 5) * math.cos(a):.1f} {cy + (r + 5) * math.sin(a):.1f} L{cx + (r + 11) * math.cos(a):.1f} {cy + (r + 11) * math.sin(a):.1f}" stroke-width="2" {S}/>'
    return out


def tree(x, y, k=1.0, color=MINT_D):
    return (shadow(x, y + 2, 10 * k)
            + f'<g transform="translate({x} {y}) scale({k})"><rect x="-3" y="-14" width="6" height="16" fill="#a8764b" stroke-width="1.6" {S}/>'
            f'<circle cx="0" cy="-24" r="13" fill="{color}" stroke-width="2" {S}/><path d="M-6 -28 Q-2 -33 4 -31" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>')


def person(x, y, shirt, cap=None, k=1.0, hair=INK):
    """Penumpang atau petugas generik (bukan seragam perusahaan nyata)."""
    c = f'<path d="M-9 -50 Q0 -56 9 -50 L9 -18 L-9 -18 Z" fill="{shirt}" stroke-width="2" {S}/>'
    c += f'<rect x="-8" y="-18" width="7" height="18" rx="3" fill="#454c63" stroke-width="1.6" {S}/><rect x="1" y="-18" width="7" height="18" rx="3" fill="#454c63" stroke-width="1.6" {S}/>'
    c += f'<circle cx="0" cy="-62" r="10" fill="#f2c6a2" stroke-width="2" {S}/>'
    c += f'<circle cx="-3.5" cy="-62" r="1.2" fill="{INK}"/><circle cx="3.5" cy="-62" r="1.2" fill="{INK}"/><path d="M-3 -57 Q0 -55 3 -57" fill="none" stroke-width="1.4" {S}/>'
    if cap:
        c += f'<path d="M-11 -66 Q0 -78 11 -66 Z" fill="{cap}" stroke-width="2" {S}/><path d="M-11 -66 H15" stroke-width="2" {S}/>'
    else:
        c += f'<path d="M-10 -64 Q0 -77 10 -64 Q6 -70 -10 -64 Z" fill="{hair}" stroke-width="1.6" {S}/>'
    return shadow(x, y + 1, 12 * k) + f'<g transform="translate({x} {y}) scale({k})">{c}</g>'


def svg(w, h, body, bg=SKY):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>\n'


# --- Bangunan 2.5D ----------------------------------------------------------------------------
DX, DY = 16, -9  # arah kedalaman: sisi kanan tampak, mundur ke atas


def box(x, y, w, h, front=WHITE, side=WALL_SIDE, top=None, dx=DX, dy=DY):
    """Balok: muka depan (x,y,w,h), sisi kanan, dan (opsional) atap datar."""
    out = f'<path d="M{x + w} {y} L{x + w + dx} {y + dy} L{x + w + dx} {y + h + dy} L{x + w} {y + h} Z" fill="{side}" stroke-width="2" {S}/>'
    if top:
        out += f'<path d="M{x} {y} L{x + dx} {y + dy} L{x + w + dx} {y + dy} L{x + w} {y} Z" fill="{top}" stroke-width="2" {S}/>'
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{front}" stroke-width="2.4" {S}/>'
    return out


def hip_roof(x, y, w, rise, color, color_side, over=6, dx=DX, dy=DY):
    """Atap limasan di atas balok (x..x+w, tepi bawah y)."""
    l, r = x - over, x + w + over
    ridge_l, ridge_r = x + rise * 0.9, x + w - rise * 0.9 + dx
    out = f'<path d="M{r} {y} L{r + dx} {y + dy} L{ridge_r} {y - rise + dy * 0.5} L{ridge_l + w - rise * 1.8} {y - rise} Z" fill="{color_side}" stroke-width="2.2" {S}/>'
    out += f'<path d="M{l} {y} L{r} {y} L{x + w - rise * 0.9} {y - rise} L{ridge_l} {y - rise} Z" fill="{color}" stroke-width="2.4" {S}/>'
    return out


def gable_roof(x, y, w, rise, color, color_side, over=6, dx=DX, dy=DY):
    """Atap pelana menghadap depan, dengan bidang samping."""
    l, r, mid = x - over, x + w + over, x + w / 2
    out = f'<path d="M{mid} {y - rise} L{mid + dx} {y - rise + dy} L{r + dx} {y + dy} L{r} {y} Z" fill="{color_side}" stroke-width="2.2" {S}/>'
    out += f'<path d="M{l} {y} L{mid} {y - rise} L{r} {y} Z" fill="{color}" stroke-width="2.4" {S}/>'
    return out


def window(x, y, w=14, h=18, fill=SKY, arch=False):
    if arch:
        return f'<path d="M{x} {y + h} V{y + w / 2} A{w / 2} {w / 2} 0 0 1 {x + w} {y + w / 2} V{y + h} Z" fill="{fill}" stroke-width="2" {S}/><path d="M{x + w / 2} {y + 2} V{y + h}" stroke-width="1.4" {S}/>'
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2.5" fill="{fill}" stroke-width="2" {S}/>'
            f'<path d="M{x + 3} {y + h - 4} L{x + w - 4} {y + 3}" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".8"/>')


def door(x, y, w, h, fill=BUTTER_D, arch=True):
    if arch:
        return f'<path d="M{x} {y + h} V{y + w / 2} A{w / 2} {w / 2} 0 0 1 {x + w} {y + w / 2} V{y + h} Z" fill="{fill}" stroke-width="2" {S}/><path d="M{x + w / 2} {y + w / 2} V{y + h}" stroke-width="1.4" {S}/>'
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="{fill}" stroke-width="2" {S}/><path d="M{x + w / 2} {y} V{y + h}" stroke-width="1.4" {S}/>'


def clock(cx, cy, r=8):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#ffffff" stroke-width="2" {S}/>'
            f'<path d="M{cx} {cy - r * 0.6} V{cy} L{cx + r * 0.5} {cy + r * 0.25}" fill="none" stroke-width="1.6" {S}/>')


def sign(x, y, w, h=9):
    """Papan nama kosong (tanpa tulisan, tanpa logo)."""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="{BUTTER}" stroke-width="1.8" {S}/><path d="M{x + 6} {y + h / 2} H{x + w - 6}" stroke="{CORAL}" stroke-width="2" stroke-linecap="round"/>'


def building(kind):
    """Bangunan stasiun dalam koordinat lokal ±(0..180, -40..110); dasar di y=110."""
    if kind == 'garut':
        # Bangunan baru Stasiun Garut (acuan umum: bangunan satu lantai, atap pelana, teras).
        return (shadow(90, 112, 100, 8)
                + box(0, 46, 164, 64) + gable_roof(0, 46, 164, 40, MINT2, MINT_D)
                + clock(82, 26, 9)
                + ''.join(window(x, 62, 16, 22) for x in (14, 38, 110, 134))
                + door(66, 64, 32, 46, SKY2) + sign(58, 50, 48))
    if kind == 'bandung':
        # Bangunan lama sisi selatan: gaya art deco, blok tengah lebih tinggi, jendela kaca patri.
        glass = ''.join(f'<rect x="{60 + i * 11}" y="{38 + j * 13}" width="11" height="13" fill="{c}" stroke-width="1.2" {S}/>'
                        for i in range(4) for j in range(2)
                        for c in [(SKY2, PINK2, BUTTER, MINT2)[(i + j) % 4]])
        return (shadow(92, 112, 104, 8)
                + box(0, 54, 172, 56, top=GREY)
                + f'<rect x="0" y="54" width="172" height="7" fill="{SKY2}" stroke-width="2" {S}/>'
                + box(52, 14, 68, 96, top=SKY2)
                + f'<path d="M52 14 h68 v8 h-68 Z" fill="{BLUE}" stroke-width="2" {S}/>'
                + f'<path d="M60 14 V4 H112 V14" fill="{WHITE}" stroke-width="2" {S}/><path d="M70 4 V-4 H102 V4" fill="{WHITE}" stroke-width="2" {S}/>'
                + glass + f'<rect x="60" y="38" width="44" height="26" fill="none" stroke-width="2.2" {S}/>'
                + ''.join(window(x, 70, 14, 20) for x in (10, 30, 134, 154))
                + door(70, 74, 32, 36, BUTTER_D, arch=False) + sign(64, 26, 44, 8))
    if kind == 'cianjur':
        # Bangunan 1883 (cagar budaya): badan memanjang, atap limasan tinggi, jendela lengkung.
        return (shadow(90, 112, 100, 8)
                + box(0, 50, 168, 60) + hip_roof(0, 50, 168, 36, CORAL, CORAL_D)
                + f'<path d="M70 50 L84 30 L98 50 Z" fill="{WHITE}" stroke-width="2" {S}/>'
                + ''.join(window(x, 64, 14, 30, PINK, arch=True) for x in (10, 32, 54, 100, 122, 144))
                + door(76, 70, 18, 40, PINK2) + sign(66, 54, 38, 8))
    if kind == 'sukabumi':
        # Badan panjang beratap pelana, kanopi peron bertiang di depan.
        return (shadow(92, 112, 104, 8)
                + box(8, 40, 156, 70) + gable_roof(8, 40, 156, 30, BLUE, BLUE_D)
                + ''.join(window(x, 54, 16, 22) for x in (20, 44, 116, 140))
                + door(72, 60, 28, 50, BUTTER_D, arch=False) + sign(64, 44, 44, 8)
                + f'<path d="M-4 82 L176 82 L186 76 L6 76 Z" fill="{PINK2}" stroke-width="2" {S}/>'
                + ''.join(f'<rect x="{x}" y="82" width="4" height="28" fill="{WHITE}" stroke-width="1.6" {S}/>' for x in (2, 52, 120, 170)))
    if kind == 'harapan':
        # Fiktif, bergaya stasiun lama Priangan: atap bersayap (julang ngapak) di atas badan putih.
        return (shadow(90, 112, 100, 8)
                + box(10, 52, 150, 58)
                + f'<path d="M-14 58 Q20 52 40 30 L85 6 L130 30 Q150 52 184 58 L168 60 Q140 52 126 40 L85 20 L44 40 Q30 52 2 60 Z" fill="{CORAL}" stroke-width="2.4" {S}/>'
                + f'<path d="M85 6 L101 -3 L146 21 L130 30 Z" fill="{CORAL_D}" stroke-width="2" {S}/>'
                + f'<path d="M44 40 L85 20 L126 40 L126 52 L44 52 Z" fill="{BUTTER}" stroke-width="2" {S}/>'
                + clock(85, 38, 8)
                + ''.join(window(x, 66, 14, 26, PINK, arch=True) for x in (22, 44, 112, 134))
                + door(70, 64, 30, 46, BUTTER_D))
    # terkunci: bangunan abu-abu dengan gembok
    return (shadow(90, 112, 100, 8)
            + box(0, 46, 164, 64, front='#eef1f6', side=GREY) + gable_roof(0, 46, 164, 36, GREY, GREY_D)
            + ''.join(window(x, 62, 16, 22, '#e3e7ef') for x in (14, 38, 110, 134))
            + door(66, 64, 32, 46, GREY)
            + f'<g transform="translate(82 40)"><path d="M-9 0 V-8 A9 9 0 0 1 9 -8 V0" fill="none" stroke-width="3.2" {S}/>'
              f'<rect x="-14" y="0" width="28" height="22" rx="5" fill="{BUTTER_D}" stroke-width="2.4" {S}/><circle cx="0" cy="9" r="3" fill="{INK}"/><path d="M0 11 V16" stroke-width="2.4" {S}/></g>')


def track_platform(w=328, y=146):
    """Peron dan rel seperti ilustrasi Garut: rel abu-abu bergaris kuning, lantai pink."""
    return (f'<rect x="0" y="{y}" width="{w}" height="14" fill="{GREY}" stroke-width="2" {S}/>'
            f'<path d="M0 {y + 7} H{w}" stroke="{BUTTER_D}" stroke-width="3" stroke-dasharray="14 10"/>'
            f'<rect x="0" y="{y + 14}" width="{w}" height="40" fill="{PINK2}"/>'
            f'<path d="M0 {y + 15} H{w}" stroke="#ffffff" stroke-width="2" opacity=".7"/>')


def mountains(color=SKY2, y=118, snow=False):
    out = f'<path d="M-10 {y} L60 {y - 52} L96 {y - 30} L150 {y - 66} L230 {y - 20} L280 {y - 44} L340 {y} Z" fill="{color}" stroke-width="2" {S} opacity=".9"/>'
    if snow:
        out += f'<path d="M140 {y - 58} L150 {y - 66} L162 {y - 58} L154 {y - 54} Z" fill="#ffffff"/>'
    return out


def hills(color=MINT, y=118):
    return f'<path d="M0 {y} Q80 {y - 16} 170 {y - 4} Q250 {y - 18} 328 {y - 6} V180 H0 Z" fill="{color}"/>'


def big_station(kind, extra='', bg=SKY, hill=MINT, mtn=True):
    b = cloud(36, 24, 0.7) + cloud(250, 18, 0.6)
    if mtn:
        b += mountains()
    b += hills(hill)
    b += tree(20, 140, 0.9) + tree(312, 138, 0.8)
    b += f'<g transform="translate(54 30) scale(0.95)">{building(kind)}</g>'
    b += track_platform()
    b += extra
    return svg(328, 180, b, bg)


def small_station(kind):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72" width="96" height="72">'
            f'<g transform="translate(4 14) scale(0.46)">{building(kind)}</g></svg>\n')


# --- Tempat ikonik (120×80) ------------------------------------------------------------------
def gedung_sate():
    # Gedung putih bersayap; menara tengah beratap tumpang dengan ornamen tusuk berbulatan enam.
    skewer = f'<path d="M60 4 V-26" stroke-width="2" {S}/>' + ''.join(
        f'<circle cx="60" cy="{-6 - i * 3.6:.1f}" r="1.9" fill="{BUTTER_D}" stroke-width="1" {S}/>' for i in range(6))
    b = (shadow(60, 72, 56, 4)
         + box(6, 46, 104, 24, dx=6, dy=-4)
         + f'<path d="M2 46 L114 46 L118 42 L8 40 Z" fill="{CORAL}" stroke-width="2" {S}/>'
         + ''.join(window(x, 52, 7, 11) for x in (12, 24, 36, 78, 90, 102))
         + box(44, 26, 32, 44, dx=6, dy=-4)
         + f'<path d="M38 28 L60 16 L82 28 Z" fill="{CORAL}" stroke-width="2" {S}/>'
         + f'<path d="M44 18 L60 8 L76 18 Z" fill="{CORAL}" stroke-width="2" {S}/>'
         + f'<path d="M50 10 L60 2 L70 10 Z" fill="{CORAL}" stroke-width="2" {S}/>'
         + skewer
         + door(54, 54, 12, 16, BUTTER_D))
    ground = f'<path d="M0 70 Q60 64 120 70 V80 H0 Z" fill="{MINT}"/>'
    return svg(120, 80, ground + f'<g transform="translate(12 21) scale(0.8)">{b}</g>')


def curug():
    b = (f'<path d="M0 80 L0 14 Q22 4 44 16 L44 80 Z" fill="{MINT2}" stroke-width="2" {S}/>'
         f'<path d="M120 80 L120 10 Q96 2 76 16 L76 80 Z" fill="{MINT2}" stroke-width="2" {S}/>'
         f'<path d="M44 16 L52 10 L52 80 L44 80 Z" fill="{MINT_D}" stroke-width="1.6" {S}/>'
         f'<path d="M52 10 Q60 6 76 16 L76 66 L52 66 Z" fill="#8ea0bb" stroke-width="2" {S}/>'
         f'<path d="M57 10 V64 M64 9 V66 M71 13 V64" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>'
         f'<path d="M26 70 Q60 58 96 70 L96 80 L26 80 Z" fill="{SKY2}" stroke-width="2" {S}/>'
         f'<circle cx="54" cy="66" r="6" fill="#ffffff" opacity=".85"/><circle cx="64" cy="64" r="7" fill="#ffffff" opacity=".85"/><circle cx="74" cy="66" r="6" fill="#ffffff" opacity=".85"/>'
         + tree(14, 30, 0.55) + tree(108, 26, 0.5))
    return svg(120, 80, b)


def ciletuh():
    # Tebing melengkung seperti amfiteater, pantai, laut; bukan air terjun.
    b = (f'<path d="M0 56 L0 12 Q60 46 120 10 L120 52 Z" fill="#d9b28a" stroke-width="2" {S}/>'
         f'<path d="M0 22 Q60 52 120 20 M0 32 Q60 56 120 30 M0 42 Q60 58 120 40" fill="none" stroke="#a8764b" stroke-width="1.6" stroke-linecap="round"/>'
         f'<path d="M0 12 Q60 46 120 10" fill="none" stroke="{MINT_D}" stroke-width="6" stroke-linecap="round"/>'
         f'<path d="M0 56 L120 52 L120 60 Q60 66 0 62 Z" fill="{BUTTER}" stroke-width="2" {S}/>'
         f'<rect y="60" width="120" height="20" fill="{BLUE}"/>'
         f'<path d="M0 62 Q60 68 120 60" fill="none" stroke-width="2" {S}/>'
         f'<path d="M14 70 Q18 66 22 70 M60 74 Q64 70 68 74 M96 69 Q100 65 104 69" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>')
    return svg(120, 80, b)


# --- Adegan ----------------------------------------------------------------------------------
def gempa_1():
    shake = ''.join(f'<path d="M{x} {y} q4 -4 0 -8 q-4 -4 0 -8" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round" opacity=".55"/>'
                    for x, y in ((40, 150), (54, 146), (276, 150), (290, 146)))
    return svg(328, 180, cloud(30, 22) + mountains() + hills(MINT) + tree(300, 140, 0.8)
               + track_platform() + train(36, 76, 0.92) + shake)


def gempa_2():
    inside = (f'<rect width="328" height="180" fill="#3b4560"/>'
              + ''.join(f'<rect x="{x}" y="22" width="70" height="44" rx="8" fill="#2b3348" stroke="#6b7690" stroke-width="2"/>' for x in (18, 128, 238))
              + ''.join(f'<rect x="{x}" y="96" width="44" height="50" rx="8" fill="#56607a" stroke="#6b7690" stroke-width="2"/>' for x in (24, 260))
              + f'<rect x="150" y="4" width="28" height="12" rx="4" fill="{BUTTER}" stroke="{INK}" stroke-width="2"/>'
              + f'<path d="M140 16 L106 150 H222 L188 16 Z" fill="{BUTTER}" opacity=".2"/>'
              + f'<rect y="150" width="328" height="30" fill="#2b3348"/>')
    return svg(328, 180, inside + nala(140, 158, 0.62) + raka(188, 158, 0.62))


def gempa_3():
    return svg(328, 180, cloud(240, 18, 0.6) + mountains() + hills(MINT)
               + f'<g transform="translate(150 54) scale(0.62)">{building("bandung")}</g>'
               + track_platform() + train(-56, 78, 0.62)
               + person(116, 152, BLUE_D, BLUE_D) + nala(222, 160, 0.6) + raka(262, 160, 0.6))


def harapan():
    flag = (f'<path d="M306 60 V150" stroke-width="3" {S}/><path d="M306 62 H328 V78 H306 Z" fill="#ffffff" stroke-width="2" {S}/>'
            + ''.join(f'<rect x="{306 + i * 5.5}" y="{62 + j * 8}" width="5.5" height="8" fill="{INK}"/>' for i in range(4) for j in range(2) if (i + j) % 2 == 0))
    return svg(328, 180,
               sun(250, 34, 18) + cloud(30, 20, 0.6) + mountains(SKY2) + hills(MINT2)
               + f'<g transform="translate(14 46) scale(0.62)">{building("harapan")}</g>'
               + tree(140, 140, 0.8) + flag + track_platform()
               + person(160, 152, CORAL) + person(180, 154, MINT2, k=0.82)
               + nala(212, 160, 0.6) + raka(244, 160, 0.6)
               + person(274, 152, BLUE) + person(292, 154, PINK_D, k=0.9),
               BUTTER)


def garut_besar():
    papandayan = (f'<path d="M188 120 L246 52 Q254 44 262 50 L270 58 Q278 48 286 56 L340 120 Z" fill="{MINT2}" stroke-width="2.2" {S}/>'
                  f'<path d="M246 52 Q254 44 262 50 L270 58 Q278 48 286 56 L294 64 Q278 60 270 66 Q260 58 240 60 Z" fill="#ffffff" stroke-width="1.8" {S}/>'
                  f'<path d="M262 48 Q258 38 266 32 Q272 26 268 18" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".9"/>')
    b = (sun(40, 34) + cloud(140, 18, 0.6) + papandayan + hills(MINT)
         + tree(180, 140, 0.8)
         + f'<g transform="translate(8 36) scale(0.86)">{building("garut")}</g>'
         + track_platform() + nala(220, 160, 0.6) + raka(254, 160, 0.6))
    return svg(328, 180, b)


OUT = {
    'a5-garut-kecil.svg': small_station('garut'),
    'a6-garut-besar.svg': garut_besar(),
    'a8-terkunci.svg': small_station('terkunci'),
    'b5-bandung-kecil.svg': small_station('bandung'),
    'b6-bandung-besar.svg': big_station('bandung', nala(40, 160, 0.56) + raka(290, 160, 0.56)),
    'b7-gedung-sate.svg': gedung_sate(),
    'c5-cianjur-kecil.svg': small_station('cianjur'),
    'c6-cianjur-besar.svg': big_station('cianjur', person(38, 152, CORAL, k=0.85) + nala(270, 160, 0.56) + raka(300, 160, 0.56), bg=PINK, hill=MINT2),
    'c7-curug-citambur.svg': curug(),
    'd5-sukabumi-kecil.svg': small_station('sukabumi'),
    'd6-sukabumi-besar.svg': big_station('sukabumi', nala(40, 160, 0.56) + raka(290, 160, 0.56), hill=MINT2),
    'd7-ciletuh.svg': ciletuh(),
    'e1-gempa-1.svg': gempa_1(),
    'e2-gempa-2.svg': gempa_2(),
    'e3-gempa-3.svg': gempa_3(),
    'h1-harapan.svg': harapan(),
}

if __name__ == '__main__':
    for name, body in OUT.items():
        (D / name).write_text(body)
    print(f'{len(OUT)} ilustrasi ditulis ke {D}')
