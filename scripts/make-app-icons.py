"""Build Android launcher icons for the APK from the 29 Card Game logo.

Usage (from player-app):  python scripts/make-app-icons.py [path/to/logo.png]
Writes ic_launcher.png, ic_launcher_round.png and ic_launcher_foreground.png into
android/app/src/main/res/mipmap-*/ and sets the adaptive-icon background colour.
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public', 'assets', 'logo-29-auth.png')
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
SIZES = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}  # legacy icon px
FG = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}   # adaptive foreground px
BG_COLOR = '#0B3D2A'


def green_bg(size):
    """Dark green radial background with a soft gold glow, like the app."""
    img = Image.new('RGBA', (size, size), (6, 40, 28, 255))
    glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(glow)
    r = int(size * 0.55)
    c = size // 2
    d.ellipse((c - r, c - r - size // 10, c + r, c + r - size // 10), fill=(30, 120, 70, 200))
    glow = glow.filter(ImageFilter.GaussianBlur(size // 6))
    img.alpha_composite(glow)
    return img


def logo_fit(logo, box):
    lw, lh = logo.size
    s = min(box / lw, box / lh)
    return logo.resize((max(1, int(lw * s)), max(1, int(lh * s))), Image.LANCZOS)


def place(canvas, logo, frac):
    size = canvas.size[0]
    lg = logo_fit(logo, int(size * frac))
    canvas.alpha_composite(lg, ((size - lg.width) // 2, (size - lg.height) // 2))
    return canvas


def ring(img, size, rounded):
    """Thin gold border; mask to a circle or rounded square."""
    mask = Image.new('L', (size, size), 0)
    md = ImageDraw.Draw(mask)
    if rounded:
        md.ellipse((0, 0, size - 1, size - 1), fill=255)
    else:
        md.rounded_rectangle((0, 0, size - 1, size - 1), radius=size // 5, fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    d = ImageDraw.Draw(out)
    w = max(1, size // 40)
    if rounded:
        d.ellipse((w, w, size - 1 - w, size - 1 - w), outline=(245, 197, 66, 255), width=w)
    else:
        d.rounded_rectangle((w, w, size - 1 - w, size - 1 - w), radius=size // 5, outline=(245, 197, 66, 255), width=w)
    return out


def main():
    logo = Image.open(LOGO).convert('RGBA')
    bbox = logo.getbbox()
    if bbox:
        logo = logo.crop(bbox)
    for dens, px in SIZES.items():
        folder = os.path.join(RES, f'mipmap-{dens}')
        os.makedirs(folder, exist_ok=True)
        big = px * 4  # draw large, then shrink for clean edges
        sq = ring(place(green_bg(big), logo, 0.86), big, rounded=False).resize((px, px), Image.LANCZOS)
        rd = ring(place(green_bg(big), logo, 0.80), big, rounded=True).resize((px, px), Image.LANCZOS)
        sq.save(os.path.join(folder, 'ic_launcher.png'))
        rd.save(os.path.join(folder, 'ic_launcher_round.png'))
        # Adaptive foreground: logo inside the 66% safe zone, transparent around it.
        f = FG[dens]
        fg = Image.new('RGBA', (f * 4, f * 4), (0, 0, 0, 0))
        place(fg, logo, 0.62)
        fg.resize((f, f), Image.LANCZOS).save(os.path.join(folder, 'ic_launcher_foreground.png'))
    values = os.path.join(RES, 'values')
    os.makedirs(values, exist_ok=True)
    with open(os.path.join(values, 'ic_launcher_background.xml'), 'w', encoding='utf-8') as fh:
        fh.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
                 f'    <color name="ic_launcher_background">{BG_COLOR}</color>\n</resources>\n')
    print('icons written to', RES)


if __name__ == '__main__':
    main()
