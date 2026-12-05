"""Generate the test dissident sprites (30 wide x 50 tall, pixel art).

Run:  python3 art/sprites/dissident-test/make_dissident_sprites.py
Writes one native-size PNG per option, plus an 8x preview sheet, next to this script.

Each sprite is built from simple shapes on a grid of palette keys, then an automatic
1-pixel dark outline and a 1-pixel right-side shadow are added. Because pixels store
palette *keys*, skin and hair can be swapped per prisoner (hundreds of prisoners can
look different from one sprite).

The feet sit on the bottom row, centred, so the game can rotate/stretch the sprite
around its feet (the only animations allowed by GAME_DESIGN.md section 3).
"""
from pathlib import Path
from PIL import Image

W, H = 30, 50
OUT = Path(__file__).resolve().parent

PALETTE = {
    "K": (42, 31, 46),      # outline
    "S": (232, 180, 138),   # skin
    "s": (192, 133, 96),    # skin shadow
    "b": (150, 110, 85),    # stubble
    "H": (70, 52, 40),      # hair
    "h": (110, 84, 62),     # hair highlight
    "O": (236, 118, 40),    # jumpsuit orange
    "o": (184, 80, 26),     # jumpsuit shadow
    "W": (240, 236, 226),   # white
    "w": (190, 186, 180),   # white shadow
    "D": (58, 54, 62),      # shoes / dark cloth
    "d": (90, 86, 96),      # dark highlight
    "G": (150, 156, 166),   # metal grey
    "g": (104, 110, 122),   # metal shadow
    "L": (210, 216, 224),   # metal shine
    "C": (176, 132, 84),    # cardboard
    "c": (138, 98, 60),     # cardboard shadow
    "T": (58, 140, 140),    # hoodie teal
    "t": (36, 98, 102),     # hoodie shadow
    "J": (70, 96, 160),     # jeans
    "j": (48, 66, 118),     # jeans shadow
    "R": (204, 40, 40),     # red
    "B": (150, 210, 240),   # sweat drop
    "Y": (130, 92, 50),     # wood stick
}
SHADE = {"S": "s", "O": "o", "W": "w", "G": "g", "C": "c", "T": "t", "J": "j", "H": "H"}

# Skin / hair swaps so a crowd of prisoners does not look cloned.
VARIANTS = {
    "light":  {"S": (240, 196, 160), "s": (204, 150, 116), "b": (170, 130, 104), "H": (150, 98, 50)},
    "tan":    {},
    "brown":  {"S": (172, 112, 72),  "s": (130, 80, 50),   "b": (100, 64, 44),   "H": (34, 26, 24)},
    "dark":   {"S": (110, 70, 46),   "s": (80, 50, 34),    "b": (60, 40, 30),    "H": (24, 18, 18)},
}


class Sprite:
    def __init__(self):
        self.g = [[None] * W for _ in range(H)]

    def px(self, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            self.g[y][x] = c

    def get(self, x, y):
        return self.g[y][x] if 0 <= x < W and 0 <= y < H else None

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, c)

    def ellipse(self, cx, cy, rx, ry, c, only=None):
        for y in range(H):
            for x in range(W):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                    if only is None or self.g[y][x] in only:
                        self.px(x, y, c)

    def pixels(self, pts, c):
        for x, y in pts:
            self.px(x, y, c)

    def art(self, x0, y0, rows, key):
        """Stamp a small ASCII picture; '#' = key, other chars = palette key, '.' = skip."""
        for dy, row in enumerate(rows):
            for dx, ch in enumerate(row):
                if ch == "#":
                    self.px(x0 + dx, y0 + dy, key)
                elif ch != ".":
                    self.px(x0 + dx, y0 + dy, ch)

    def finish(self, shade=True):
        # 1) outline: every empty pixel touching a filled pixel (4-neighbours) turns dark.
        add = []
        for y in range(H):
            for x in range(W):
                if self.g[y][x] is None:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        n = self.get(x + dx, y + dy)
                        if n is not None and n != "K":
                            add.append((x, y))
                            break
        for x, y in add:
            self.g[y][x] = "K"
        # 2) right-rim shadow: light comes from the upper left.
        if shade:
            for y in range(H):
                for x in range(W):
                    c = self.g[y][x]
                    if c in SHADE and self.get(x + 1, y) == "K":
                        self.g[y][x] = SHADE[c]
        return self

    def image(self, overrides=None):
        pal = {**PALETTE, **(overrides or {})}
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for y in range(H):
            for x in range(W):
                c = self.g[y][x]
                if c is not None:
                    img.putpixel((x, y), pal[c] + (255,))
        return img


# ---------------------------------------------------------------- shared body parts
CX = 14.5  # horizontal centre (between columns 14 and 15)


def head(s, hair="H", buzz=False):
    s.ellipse(CX, 12.5, 8, 8.5, "S")                 # big stylised head, rows 4-21
    s.pixels([(6, 12), (6, 13), (6, 14), (23, 12), (23, 13), (23, 14)], "S")  # ears
    s.pixels([(6, 14), (23, 14)], "s")
    for y in range(H):                                # hairline
        for x in range(W):
            if s.get(x, y) == "S" and (y < 8 or (y < 11 and (x <= 8 or x >= 21))):
                s.px(x, y, hair)
    if buzz:                                          # buzz cut: skin shows through
        for y in range(4, 11):
            for x in range(W):
                if s.get(x, y) == hair and (x + y) % 3 == 0:
                    s.px(x, y, "h")
    s.rect(12, 21, 17, 22, "s")                       # neck, in the chin's shadow


def stubble(s):
    for x, y in [(10, 18), (12, 19), (14, 20), (16, 20), (18, 19), (19, 18), (11, 19),
                 (13, 20), (15, 19), (17, 19), (9, 17), (20, 17)]:
        if s.get(x, y) == "S":
            s.px(x, y, "b")


def body(s, top="O", legs="O", shoes="D", sleeve_end=33):
    s.rect(11, 23, 18, 23, top)                       # shoulders
    s.rect(10, 24, 19, 38, top)                       # torso
    s.rect(7, 24, 8, 24, top)                         # left arm (viewer's left)
    s.rect(6, 25, 8, sleeve_end, top)
    s.rect(21, 24, 22, 24, top)                       # right arm
    s.rect(21, 25, 23, sleeve_end, top)
    s.rect(6, sleeve_end + 1, 8, sleeve_end + 3, "S")    # hands
    s.rect(21, sleeve_end + 1, 23, sleeve_end + 3, "S")
    s.rect(10, 39, 19, 40, legs)                      # hips
    s.rect(10, 41, 13, 45, legs)                      # legs
    s.rect(16, 41, 19, 45, legs)
    s.rect(9, 46, 13, 48, shoes)                      # shoes
    s.rect(16, 46, 20, 48, shoes)
    s.pixels([(10, 46), (17, 46)], "d")              # toe shine


def worried_face(s):
    s.pixels([(10, 11), (11, 11), (12, 10)], "K")    # brows, inner ends raised
    s.pixels([(17, 10), (18, 11), (19, 11)], "K")
    s.rect(11, 13, 11, 14, "K")                       # eyes
    s.rect(18, 13, 18, 14, "K")
    s.px(15, 16, "s")                                 # nose
    s.pixels([(13, 19), (14, 18), (15, 18), (16, 19)], "K")  # frown


# ---------------------------------------------------------------- the options
def option_a():
    """A. Classic inmate: orange jumpsuit, buzz cut, number patch, nervous sweat."""
    s = Sprite()
    head(s, buzz=True)
    stubble(s)
    worried_face(s)
    s.pixels([(21, 9), (21, 10), (22, 10)], "B")     # sweat drop
    body(s)
    s.rect(13, 23, 16, 23, "W")                       # undershirt V-neck
    s.rect(14, 24, 15, 24, "W")
    s.pixels([(11, 23), (12, 24), (18, 23), (17, 24)], "o")  # collar
    for y in range(26, 39):                           # zip line
        s.px(14, y, "o")
    s.rect(16, 27, 19, 30, "W")                       # inmate ID tag with barcode
    s.pixels([(16, 28), (16, 29), (18, 28), (18, 29), (19, 28), (19, 29)], "K")
    s.rect(10, 44, 13, 45, "o")                       # rolled cuffs
    s.rect(16, 44, 19, 45, "o")
    s.rect(6, 33, 8, 33, "o")                         # sleeve cuffs
    s.rect(21, 33, 23, 33, "o")
    return s.finish()


def option_b():
    """B. Old-timey striped convict: striped cap, shifty eyes, ball and chain."""
    s = Sprite()
    head(s)
    stubble(s)
    s.ellipse(CX, 7.5, 8.2, 4.5, "W", only={"S", "H", None})   # cap crown
    s.rect(6, 8, 23, 9, "D")                          # cap band
    for y in range(3, 8):                             # cap stripes
        for x in range(W):
            if s.get(x, y) == "W" and y % 2 == 0:
                s.px(x, y, "D")
    s.pixels([(10, 11), (11, 11), (12, 11)], "K")    # flat, unimpressed brows
    s.pixels([(17, 11), (18, 11), (19, 11)], "K")
    s.rect(10, 13, 12, 14, "W")                       # eyes looking sideways
    s.rect(17, 13, 19, 14, "W")
    s.rect(10, 13, 10, 14, "K")
    s.rect(17, 13, 17, 14, "K")
    s.px(15, 16, "s")
    s.pixels([(13, 18), (14, 18), (15, 18), (16, 17)], "K")    # smirk
    s.px(20, 15, "K")                                 # teardrop tattoo
    body(s, top="W", legs="W")
    for y in range(23, 46):                           # horizontal stripes
        for x in range(W):
            if s.get(x, y) == "W" and y % 3 == 0:
                s.px(x, y, "D")
    s.rect(10, 38, 19, 38, "D")                       # belt
    s.ellipse(25.5, 45.5, 3.2, 3.2, "D")              # iron ball
    s.pixels([(24, 44), (25, 43)], "d")
    s.pixels([(21, 45), (22, 44)], "G")               # chain
    return s.finish()


def option_c():
    """C. Front-line meat shield: pot helmet, trash-can-lid shield, cardboard armour."""
    s = Sprite()
    head(s)
    s.ellipse(CX, 8.5, 9, 6.5, "G", only={"S", "H", None})     # cooking-pot helmet
    for y in range(9, 21):                            # helmet only covers the top
        for x in range(W):
            if s.get(x, y) == "G":
                s.px(x, y, "S")
    s.rect(5, 9, 24, 9, "g")                          # pot rim
    s.rect(25, 6, 28, 7, "D")                         # pot handle
    s.pixels([(10, 4), (11, 3), (9, 5)], "L")         # shine
    s.rect(10, 12, 12, 14, "W")                       # terrified wide eyes
    s.rect(17, 12, 19, 14, "W")
    s.px(11, 13, "K")
    s.px(18, 13, "K")
    s.px(15, 16, "s")
    s.rect(13, 18, 16, 19, "K")                       # open mouth (screaming)
    s.pixels([(14, 18), (15, 18)], "R")
    s.pixels([(21, 11), (21, 12), (22, 12)], "B")    # sweat
    s.pixels([(7, 11), (7, 12), (8, 12)], "B")
    body(s)
    s.rect(11, 25, 18, 35, "C")                       # cardboard chest plate
    for x in (12, 14, 16):                            # corrugation
        s.rect(x, 27, x, 35, "c")
    s.rect(11, 25, 18, 26, "w")                       # duct tape strap
    s.rect(11, 25, 18, 25, "L")
    s.ellipse(5.5, 31, 5.2, 5.6, "G")                 # trash-can-lid shield
    s.ellipse(5.5, 31, 3.0, 3.2, "g", only={"G"})     # inner ridge
    s.ellipse(5.5, 31, 2.0, 2.2, "G", only={"g"})
    s.rect(5, 30, 6, 31, "D")                         # handle knob
    s.pixels([(2, 28), (3, 27), (4, 26)], "L")
    return s.finish()


def option_d():
    """D. Fresh arrest: hoodie, glasses, messy hair, still holding a protest sign."""
    s = Sprite()
    head(s)
    s.pixels([(9, 4), (12, 3), (13, 2), (16, 3), (18, 3), (19, 4), (11, 4), (14, 3)], "H")  # messy tufts
    s.pixels([(12, 5), (16, 5)], "h")
    s.pixels([(10, 11), (11, 11), (12, 11)], "K")
    s.pixels([(17, 11), (18, 11), (19, 11)], "K")
    for gx in (9, 16):                                 # big square glasses
        s.rect(gx, 12, gx + 4, 15, "K")
        s.rect(gx + 1, 13, gx + 3, 14, "B")
        s.px(gx + 2, 13, "K")                          # pupil
        s.px(gx + 1, 13, "W")                          # lens glint
    s.px(14, 13, "K")                                  # bridge
    s.px(15, 13, "K")
    s.px(15, 16, "s")
    s.pixels([(13, 18), (14, 18), (15, 18), (16, 18)], "K")    # determined line mouth
    body(s, top="T", legs="J", shoes="W")
    s.rect(11, 22, 18, 23, "t")                       # bunched hood behind neck
    s.pixels([(13, 24), (13, 25), (13, 26), (16, 24), (16, 25), (16, 26)], "W")  # drawstrings
    s.rect(12, 33, 17, 36, "t")                       # front pocket
    s.rect(12, 33, 17, 33, "T")
    s.rect(9, 48, 13, 48, "w")                        # sneaker soles
    s.rect(16, 48, 20, 48, "w")
    s.rect(24, 9, 24, 39, "Y")                        # sign stick
    s.rect(22, 33, 25, 35, "S")                       # hand gripping the stick
    s.rect(20, 0, 29, 8, "K")                         # sign (has its own border)
    s.rect(21, 1, 28, 7, "W")
    s.art(21, 2, ["#..#.###",
                  "##.#.#.#",
                  "#.##.#.#",
                  "#..#.#.#",
                  "#..#.###"], "R")
    s.finish()
    for y in range(1, 8):                              # undo shading on the sign face
        s.px(28, y, s.get(28, y) if s.get(28, y) != "w" else "W")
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
    # A-option skin/hair variants
    for v, pal in VARIANTS.items():
        sprites["a-classic-inmate"].image(pal).save(OUT / f"dissident-a-variant-{v}.png")

    # Preview sheet: the 4 options at 8x, then option A's variants at 4x and the
    # 4 options at true size (1x) and 2x, on a muddy camp-ground background.
    Z, pad = 8, 16
    sheet_w = pad + len(sprites) * (W * Z + pad)
    sheet_h = pad + H * Z + pad + H * 4 + pad + H * 2 + pad
    sheet = Image.new("RGBA", (sheet_w, sheet_h), (92, 82, 70, 255))
    x = pad
    for s in sprites.values():
        sheet.alpha_composite(s.image().resize((W * Z, H * Z), Image.NEAREST), (x, pad))
        x += W * Z + pad
    y = pad + H * Z + pad
    x = pad
    for pal in VARIANTS.values():
        sheet.alpha_composite(sprites["a-classic-inmate"].image(pal).resize((W * 4, H * 4), Image.NEAREST), (x, y))
        x += W * 4 + pad
    x += pad * 2
    for s in sprites.values():
        sheet.alpha_composite(s.image(), (x, y + H * 4 - H))
        x += W + 8
    x += pad
    for s in sprites.values():
        sheet.alpha_composite(s.image().resize((W * 2, H * 2), Image.NEAREST), (x, y + H * 4 - H * 2))
        x += W * 2 + 8
    sheet = sheet.crop((0, 0, sheet_w, y + H * 4 + pad))
    sheet.save(OUT / "preview-sheet.png")
    print("wrote", len(list(OUT.glob("*.png"))), "PNGs to", OUT)


if __name__ == "__main__":
    main()
