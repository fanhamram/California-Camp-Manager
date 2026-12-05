"""Generate the test dissident sprites, version 2 (20 wide x 36 tall, pixel art).

Run:  python3 art/sprites/dissident-test/make_dissident_sprites.py
Writes one native-size PNG per option, skin variants, and an 8x preview sheet.

How it works
- BODY is a hand-drawn template. Each character is a palette *key*, not a colour.
  Materials have a ramp of 4 tones (highlight / base / shadow / deep), lit from the
  upper left.
- Each option recolours the clothing keys and paints its own details on top.
- A "selective outline" is added last: every empty pixel touching the sprite gets a
  darkened copy of the colour it touches (softer and more realistic than pure black).
- Feet are centred on the bottom so the game can rotate/stretch around them
  (GAME_DESIGN.md section 3: rotation and stretch are the only animations).
"""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent

# Key legend (body template):
#   skin   1 highlight, S base, s shadow, 2 deep;  u stubble;  m mouth;  e eye;  b brow
#   hair   h highlight, H base, k deep
#   top    P highlight, O base, o shadow, q deep    (shirt / jumpsuit / hoodie)
#   pants  A highlight, N base, n shadow, Q deep
#   under  W white, w white shadow                  (undershirt V-neck)
#   shoes  d highlight, D base, x deep
BODY = [
    "....................",  # 0
    "........hHHk........",  # 1  hair
    ".......hHHHHk.......",  # 2
    ".......HbSSbk.......",  # 3  brows
    "......SSeSSes2......",  # 4  eyes, ears
    "......sS1SsSs2......",  # 5  cheek light, nose shadow
    ".......summu2.......",  # 6  mouth
    "........suu2........",  # 7  jaw
    "......POs22soq......",  # 8  collar, neck in chin shadow
    "....OPPOWWWwOooq....",  # 9  shoulders, V-neck
    "....POqPOWwOoqoq....",  # 10
    "....POqPOoOOoqoq....",  # 11
    "....POqPOoOOoqoq....",  # 12
    "....POqOOoOOoqoq....",  # 13
    "....POqOOoOooqoq....",  # 14
    "....POqPOoOOoqoq....",  # 15
    "....POqOOoOOoqoq....",  # 16
    "....oqqOOoOOoqqq....",  # 17 sleeve cuffs
    "....SsqOOoOOoqs2....",  # 18 hands
    "....SsoPOoOOoqs2....",  # 19
    "....s2ANNNNnnQ2.....",  # 20 fingertips
    "......ANNQQNnQ......",  # 21 crotch
    "......ANnQNNnQ......",  # 22
    "......ANnQNNnQ......",  # 23
    "......ANnQNnnQ......",  # 24
    "......AANQNNnQ......",  # 25 knee
    "......ANnQNnnQ......",  # 26
    "......ANnQNnnQ......",  # 27
    "......ANnQNNnQ......",  # 28
    "......ANnQNnnQ......",  # 29
    "......AAnQANnQ......",  # 30 hem
    "......nQQQnQQQ......",  # 31
    "......dDDxdDDx......",  # 32 shoes
    ".....dDDDxdDDDx.....",  # 33
    ".....xxxxxxxxxx.....",  # 34 soles
    "....................",  # 35
]
W, H = len(BODY[0]), len(BODY)
assert all(len(r) == W for r in BODY)

BASE = {
    "1": (244, 204, 166), "S": (222, 166, 124), "s": (182, 122, 88), "2": (128, 80, 58),
    "u": (176, 136, 112), "m": (140, 70, 60), "e": (40, 28, 30), "b": (70, 50, 40),
    "h": (110, 86, 66), "H": (72, 54, 42), "k": (44, 32, 26),
    "W": (240, 236, 226), "w": (186, 180, 170),
    "d": (92, 88, 100), "D": (60, 56, 66), "x": (34, 32, 40),
    # extras used by options
    "L": (222, 228, 236), "G": (158, 164, 176), "g": (112, 118, 132), "y": (70, 74, 88),
    "F": (206, 164, 110), "C": (178, 134, 84), "c": (140, 100, 62), "f": (100, 70, 44),
    "R": (210, 40, 36), "r": (150, 24, 24), "B": (160, 214, 240), "Y": (150, 108, 62),
    "Z": (52, 50, 60), "z": (34, 32, 40),
}
ORANGE = {"P": (255, 156, 78), "O": (234, 112, 40), "o": (186, 78, 26), "q": (122, 48, 18)}
STRIPE_WHITE = {"P": (250, 248, 240), "O": (226, 222, 212), "o": (178, 172, 162), "q": (116, 110, 104)}
TEAL = {"P": (92, 182, 176), "O": (56, 140, 138), "o": (36, 100, 104), "q": (22, 64, 70)}
JEANS = {"A": (112, 140, 196), "N": (74, 100, 160), "n": (52, 72, 124), "Q": (32, 44, 84)}


def pants_like(top):
    return {"A": top["P"], "N": top["O"], "n": top["o"], "Q": top["q"]}


SKINS = {  # palette swaps so hundreds of prisoners do not look cloned
    "light": {"1": (252, 222, 196), "S": (238, 194, 160), "s": (204, 150, 118), "2": (150, 100, 76),
              "u": (196, 160, 136), "H": (160, 96, 48), "h": (196, 130, 72), "k": (110, 62, 30), "b": (130, 78, 40)},
    "tan": {},
    "brown": {"1": (196, 140, 98), "S": (166, 108, 70), "s": (128, 80, 50), "2": (88, 54, 36),
              "u": (110, 74, 52), "H": (36, 28, 26), "h": (64, 52, 46), "k": (20, 16, 16), "b": (30, 22, 20)},
    "dark": {"1": (140, 96, 70), "S": (110, 70, 46), "s": (82, 52, 34), "2": (56, 34, 24),
             "u": (70, 46, 34), "H": (24, 18, 18), "h": (52, 44, 42), "k": (12, 10, 10), "b": (16, 12, 12)},
}


class Sprite:
    def __init__(self, palette):
        self.g = [[None if ch == "." else ch for ch in row] for row in BODY]
        self.pal = {**BASE, **palette}

    def get(self, x, y):
        return self.g[y][x] if 0 <= x < W and 0 <= y < H else None

    def px(self, x, y, k):
        if 0 <= x < W and 0 <= y < H:
            self.g[y][x] = k

    def stamp(self, x0, y0, rows):
        """Paint a small picture; '.' leaves the pixel alone, '_' erases it."""
        for dy, row in enumerate(rows):
            for dx, ch in enumerate(row):
                if ch == "_":
                    self.px(x0 + dx, y0 + dy, None)
                elif ch != ".":
                    self.px(x0 + dx, y0 + dy, ch)

    def recolor(self, mapping, rows=range(H)):
        for y in rows:
            for x in range(W):
                if self.g[y][x] in mapping:
                    self.g[y][x] = mapping[self.g[y][x]]

    def image(self, overrides=None):
        pal = {**self.pal, **(overrides or {})}
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for y in range(H):
            for x in range(W):
                k = self.g[y][x]
                if k is not None:
                    img.putpixel((x, y), pal[k] + (255,))
        # selective outline: darkened colour of the touching pixel (below, left, right, above)
        src = img.copy()
        for y in range(H):
            for x in range(W):
                if src.getpixel((x, y))[3]:
                    continue
                for dx, dy in ((0, 1), (-1, 0), (1, 0), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H and src.getpixel((nx, ny))[3]:
                        r, g, b, _ = src.getpixel((nx, ny))
                        img.putpixel((x, y), (int(r * .35) + 10, int(g * .3) + 8, int(b * .35) + 14, 255))
                        break
        return img


# ---------------------------------------------------------------- the options
def option_a():
    """A. Classic inmate: orange jumpsuit, buzz cut, ID tag, nervous sweat."""
    s = Sprite({**ORANGE, **pants_like(ORANGE)})
    s.stamp(7, 1, [".hkhk.",          # buzz cut: stippled, scalp showing
                   "hkHkHk"])
    s.stamp(11, 11, ["Ww",            # inmate ID tag
                     "ey"])
    s.px(13, 3, "B")                  # sweat drop
    s.stamp(6, 31, ["PPoq", ])        # rolled cuffs, lit edge
    s.stamp(10, 31, ["Ooqq"])
    return s


def option_b():
    """B. Old-timey striped convict: pillbox cap, smirk, ball and chain."""
    s = Sprite({**STRIPE_WHITE, **pants_like(STRIPE_WHITE)})
    for y in range(9, 32):            # horizontal stripes on every other row
        if y % 2:
            s.recolor({"P": "Z", "O": "Z", "o": "z", "A": "Z", "N": "Z", "n": "z"}, rows=[y])
    s.stamp(7, 0, [".LWWw.",          # striped cap
                   "ZZZZzz",
                   "LWWWwy"])
    s.stamp(7, 5, [".u..u"])          # heavier stubble
    s.stamp(8, 6, ["uumm"])           # smirk pulled to one side
    s.stamp(14, 31, ["...gy.",        # ball and chain
                     "LggLgy",
                     "..ggyy",
                     "...yy."])
    return s


def option_c():
    """C. Front-line meat shield: pot helmet, trash-can-lid shield, cardboard armour."""
    s = Sprite({**ORANGE, **pants_like(ORANGE)})
    s.stamp(6, 0, ["_LGGGg__",        # cooking-pot helmet with handle
                   "_LGGGgg.yx",
                   ".GGGggy.",
                   "gGgggyyy"])
    s.stamp(8, 4, ["W..W"])           # wide, terrified eyes
    s.stamp(9, 6, ["ee"])             # screaming mouth
    s.stamp(9, 7, ["mm"])
    s.px(6, 3, "B")                   # sweat
    s.px(13, 3, "B")
    s.stamp(7, 10, ["LGGGGg",         # duct tape strap
                    "FCcCcf",         # corrugated cardboard plate
                    "FCcCcf",
                    "FCcCcf",
                    "FCcCcf",
                    "LGGGgy"])
    s.stamp(1, 10, ["..LGGg.",        # trash-can-lid shield on the left arm
                    ".LGGGgg",
                    "LGGyyGg",
                    "GGyxxgg",
                    "GGGyygy",
                    "gGGggyy",
                    ".gggyy.",
                    "..yyy.."])
    return s


def option_d():
    """D. Fresh arrest: hoodie, jeans, glasses, messy hair, protest sign."""
    s = Sprite({**TEAL, **JEANS})
    s.stamp(7, 0, ["h.H.k",           # messy hair tufts
                   "hHHhHk",
                   "hHhHHk"])
    s.stamp(7, 4, ["eBeeBe"])         # glasses: frames with two glinting lenses
    s.stamp(9, 6, ["mm"])             # flat, determined mouth
    s.stamp(6, 8, ["PO", ])           # hood bunched at the neck
    s.stamp(8, 9, ["oqqo"])           # hood opening
    s.stamp(8, 10, ["W..W"])          # drawstrings
    s.stamp(8, 11, ["w..w"])
    s.stamp(8, 15, ["qqqq",           # kangaroo pocket
                    "oooq",
                    "oooq"])
    s.recolor({"d": "L", "D": "W", "x": "G"}, rows=range(32, 34))   # white sneakers
    s.recolor({"x": "g"}, rows=[34])
    for y in range(7, 23):            # sign stick
        s.px(16, y, "Y")
    s.stamp(14, 18, ["SsS", "s2s"])   # right hand gripping the stick
    s.stamp(13, 0, ["fffffff",        # sign with a red "do not enter" symbol
                    "fWRRRWf",
                    "fRRRRrf",
                    "fRWWWrf",
                    "fRRRrrf",
                    "fwrrrwf",
                    "fffffff"])
    return s


OPTIONS = {
    "a-classic-inmate": option_a,
    "b-striped-convict": option_b,
    "c-meat-shield": option_c,
    "d-fresh-arrest": option_d,
}


def main():
    sprites = {name: fn() for name, fn in OPTIONS.items()}
    for name, s in sprites.items():
        s.image().save(OUT / f"dissident-{name}.png")
    for v, pal in SKINS.items():
        sprites["a-classic-inmate"].image(pal).save(OUT / f"dissident-a-variant-{v}.png")

    Z, pad = 10, 20
    top_w = pad + len(sprites) * (W * Z + pad)
    y2 = pad + H * Z + pad
    sheet = Image.new("RGBA", (max(top_w, 900), y2 + H * 5 + pad), (92, 82, 70, 255))
    x = pad
    for s in sprites.values():
        sheet.alpha_composite(s.image().resize((W * Z, H * Z), Image.NEAREST), (x, pad))
        x += W * Z + pad
    x = pad
    for pal in SKINS.values():          # option A skin variants at 5x
        sheet.alpha_composite(sprites["a-classic-inmate"].image(pal).resize((W * 5, H * 5), Image.NEAREST), (x, y2))
        x += W * 5 + pad
    x += pad * 2
    base = y2 + H * 5
    for s in sprites.values():          # true size
        sheet.alpha_composite(s.image(), (x, base - H))
        x += W + 10
    x += pad
    for s in sprites.values():          # 2x
        sheet.alpha_composite(s.image().resize((W * 2, H * 2), Image.NEAREST), (x, base - H * 2))
        x += W * 2 + 10
    sheet.save(OUT / "preview-sheet.png")
    write_preview()
    print("ok", W, "x", H)


def write_preview():
    """Animated HTML preview: walk / attack / die using only rotation and stretch."""
    import base64
    titles = ["A. Classic inmate", "B. Striped convict", "C. Meat shield", "D. Fresh arrest"]
    cards = []
    for name, title in zip(OPTIONS, titles):
        b64 = base64.b64encode((OUT / f"dissident-{name}.png").read_bytes()).decode()
        cards.append(f'<figure><canvas data-src="data:image/png;base64,{b64}" width="300" height="270">'
                     f'</canvas><figcaption>{title}</figcaption></figure>')
    html = (OUT / "preview.template.html").read_text()
    html = html.replace("{{W}}", str(W)).replace("{{H}}", str(H)).replace("{{CARDS}}", "\n".join(cards))
    (OUT / "preview.html").write_text(html)


if __name__ == "__main__":
    main()
