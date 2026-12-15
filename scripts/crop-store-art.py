"""Crops the store artwork the user supplied (screenshots in scripts/store-art-src) into small PNG assets.

Usage:  python scripts/crop-store-art.py           (run from player-app)
Output: player-app/public/store/{backs,faces,themes}/<key>*.png, mirrored to admin-app/public/store/... for the admin previews.
The sources are low resolution screenshots (a card back is only about 36x40 px), so the crops are upscaled and soft.
A sharper original would give a sharper result: replace the files in scripts/store-art-src and run this script again.
Only Pillow is needed.
"""
import os
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(HERE, 'store-art-src')
OUTS = [os.path.join(ROOT, 'player-app', 'public', 'store'), os.path.join(ROOT, 'admin-app', 'public', 'store')]
MAX_BYTES = 60 * 1024

# --- card backs (backs.png, 8 columns x 4 rows). Column / row pixel ranges of the card art, measured on the screenshot.
BACK_COLS = [(5, 41), (66, 102), (126, 161), (186, 221), (246, 281), (305, 341), (365, 400), (425, 460)]
BACK_ROWS = [(1, 45), (79, 119), (153, 192), (225, 266)]
BACKS = {  # key: (row, col)
    'jewel-corner-back': (2, 7),
    'imperial-gold-back': (3, 0), 'royal-diamond-back': (3, 1), 'royal-velvet-back': (3, 2), 'galaxy-night-back': (3, 3),
    'golden-sultan-back': (3, 4), 'emerald-dragon-back': (3, 5), 'vintage-parchment-back': (3, 6), 'neon-wave': (3, 7),
}
BACK_SIZE = (112, 157)  # 5:7, the in-game card shape

# --- card fronts (faces.png, 4 sets of 8 cards: 7 8 9 10 J Q K A)
FACE_COLS = [(2, 63), (65, 126), (128, 189), (191, 251), (254, 314), (317, 378), (379, 441), (442, 504)]
FACE_ROWS = [(6, 88), (98, 177), (184, 260), (268, 346)]
FACE_SETS = ['royal-castle', 'neon-cyber-court', 'samurai-sakura', 'ocean-kingdom']
RANKS = ['7', '8', '9', '10', 'J', 'Q', 'K', 'A']
ART_WINDOW = (0.22, 0.22, 0.78, 0.78)  # centre of the card: keeps the corner index out of the art
ART_SIZE = (76, 92)
STRIP_WIDTH = 420
HERO_SIZE = (112, 157)

# --- table themes (themes.png, 4 columns x 3 rows of table pictures)
THEME_COLS = [(8, 138), (155, 287), (303, 435), (450, 582)]
THEME_ROWS = [(22, 84), (128, 190), (234, 298)]
THEMES = [
    'royal-red-table', 'galaxy-blue', 'royal-purple', None,
    'wooden-classic', 'tropical-beach', 'marble-gold', 'ice-crystal',
    'cyber-neon', 'dragon-throne', 'mystic-night', 'forest-garden',
]  # row-major; None = Classic Green (already in the catalog)
THEME_SIZE = (260, 132)


def save(img, rel, colors=96):
    img = img.convert('RGB').quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.NONE)
    for base in OUTS:
        path = os.path.join(base, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        img.save(path, optimize=True)
        size = os.path.getsize(path)
        if size > MAX_BYTES:
            sys.exit(f'{rel} is {size} bytes (limit {MAX_BYTES})')


def cell(im, cols, rows, r, c, inset=0):
    return im.crop((cols[c][0] + inset, rows[r][0] + inset, cols[c][1] - inset, rows[r][1] - inset))


def cover(img, size):
    """Scale to fill `size`, cutting the overflow equally on both sides."""
    w, h = img.size
    s = max(size[0] / w, size[1] / h)
    img = img.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    x, y = (img.width - size[0]) // 2, (img.height - size[1]) // 2
    return img.crop((x, y, x + size[0], y + size[1]))


def main():
    backs = Image.open(os.path.join(SRC, 'backs.png')).convert('RGB')
    for key, (r, c) in BACKS.items():
        save(cover(cell(backs, BACK_COLS, BACK_ROWS, r, c, 3), BACK_SIZE), f'backs/{key}.png')

    faces = Image.open(os.path.join(SRC, 'faces.png')).convert('RGB')
    for r, key in enumerate(FACE_SETS):
        for c, rank in enumerate(RANKS):
            card = cell(faces, FACE_COLS, FACE_ROWS, r, c)
            w, h = card.size
            art = card.crop((round(w * ART_WINDOW[0]), round(h * ART_WINDOW[1]), round(w * ART_WINDOW[2]), round(h * ART_WINDOW[3])))
            save(art.resize(ART_SIZE, Image.LANCZOS), f'faces/{key}-{rank}.png', 128)
            if rank == 'K':
                save(cover(cell(faces, FACE_COLS, FACE_ROWS, r, c, 1), HERO_SIZE), f'faces/{key}-hero.png', 128)
        strip = faces.crop((FACE_COLS[0][0], FACE_ROWS[r][0], FACE_COLS[-1][1], FACE_ROWS[r][1]))
        save(strip.resize((STRIP_WIDTH, round(strip.height * STRIP_WIDTH / strip.width)), Image.LANCZOS), f'faces/{key}-strip.png', 128)

    themes = Image.open(os.path.join(SRC, 'themes.png')).convert('RGB')
    for i, key in enumerate(THEMES):
        if key:
            save(cover(cell(themes, THEME_COLS, THEME_ROWS, i // 4, i % 4), THEME_SIZE), f'themes/{key}.png', 128)
    print('done')


if __name__ == '__main__':
    main()
