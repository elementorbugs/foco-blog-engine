# Composite the 18 shots of the "hard stuff / easy stuff" reel: Gemini scene crop + official FOCO state + code props.
# python compose.py [shot ...]   -> foco-video/public/listreels/hardeasy/A/aNN.png (1080x1920)
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "..")
FV = os.path.join(ROOT, "foco-video", "public")
OUT = os.path.join(FV, "listreels", "hardeasy", "A")
os.makedirs(OUT, exist_ok=True)
W, H = 1080, 1920
BOLD, XB, HAND = "Poppins-Bold.ttf", "Poppins-ExtraBold.ttf", "Caveat.ttf"
_fonts = {}


def F(n, s):
    if (n, s) not in _fonts:
        _fonts[(n, s)] = ImageFont.truetype(os.path.join(FV, "fonts", n), s)
    return _fonts[(n, s)]


SC = {k: Image.open(os.path.join(HERE, "scenes", f"{k}.png")).convert("RGB") for k in ("s1", "s2", "s3", "s4")}
MS = {}


def mascot(s):
    if s not in MS:
        MS[s] = Image.open(os.path.join(HERE, "mascots", f"{s}.png")).convert("RGBA")  # official rig layers, no ring/halo
    return MS[s]


class Shot:
    def __init__(self, scene, cx, cy, cw):
        self.k = W / cw
        ch = cw * 16 / 9
        self.x0 = min(max(cx - cw / 2, 0), 768 - cw); self.y0 = min(max(cy - ch / 2, 0), 1344 - ch)
        box = tuple(int(round(v)) for v in (self.x0, self.y0, self.x0 + cw, self.y0 + ch))
        self.im = SC[scene].crop(box).resize((W, H), Image.LANCZOS).convert("RGBA")
        self.d = ImageDraw.Draw(self.im)

    def p(self, x, y):
        return ((x - self.x0) * self.k, (y - self.y0) * self.k)

    def r(self, x1, y1, x2, y2):
        return (*self.p(x1, y1), *self.p(x2, y2))

    def foco(self, state, fx, fy, h=460, base=True):
        m = mascot(state)
        w = int(m.width * h / m.height)
        m = m.resize((w, h), Image.LANCZOS)
        X, Y = self.p(fx, fy) if base else (fx, fy)
        sh = Image.new("RGBA", self.im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse((X - w * 0.36, Y - 18, X + w * 0.36, Y + 14), fill=(10, 10, 30, 90))
        self.im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
        self.im.alpha_composite(m, (int(X - w / 2), int(Y - h)))
        self.d = ImageDraw.Draw(self.im)

    def text(self, xy, s, font, size, fill, anchor="mm"):
        self.d.multiline_text(xy, s, font=F(font, size), fill=fill, anchor=anchor, align="center") if "\n" in s else self.d.text(xy, s, font=F(font, size), fill=fill, anchor=anchor)

    def bubble(self, x, y, s, size=44, fill=(255, 255, 255), ink=(30, 30, 40), tail="l"):
        f = F(BOLD, size)
        lw = self.d.textlength(s, font=f)
        bw, bh = lw + 64, size * 1.25 + 44
        self.d.rounded_rectangle((x, y, x + bw, y + bh), 34, fill=fill)
        tx = x + 50 if tail == "l" else x + bw - 50
        self.d.polygon([(tx - 18, y + bh - 2), (tx + 18, y + bh - 2), (tx - 24 if tail == "l" else tx + 24, y + bh + 28)], fill=fill)
        self.d.text((x + 32, y + 22), s, font=f, fill=ink)

    def save(self, n):
        self.im.convert("RGB").save(os.path.join(OUT, f"a{n}.png"))


# scene landmarks (base px of the 768x1344 scenes), tuned against the contact sheet
S1_SCREEN = (284, 735, 599, 950); S1_DESK = 975
S2_SCREEN = (40, 760, 280, 935); S2_DESK = 965; S2_FOLDER = (413, 374, 566, 538)
S3_CAL = (63, 432, 336, 685); S3_SIGN = (505, 547, 620, 614); S3_FLOOR = 1090
S4_FLOOR = 1080
FULL = (384, 672, 756)


def screen(sh, rect, bg):
    x1, y1, x2, y2 = sh.r(*rect)
    sh.d.rounded_rectangle((x1 + 4, y1 + 4, x2 - 4, y2 - 4), 10, fill=bg)
    return x1 + 4, y1 + 4, x2 - 4, y2 - 4


def code_lines(sh, rect):
    x1, y1, x2, y2 = screen(sh, rect, (28, 32, 52))
    cols = [(167, 139, 250), (251, 146, 60), (120, 200, 255), (200, 200, 220)]
    n = 9; lh = (y2 - y1 - 30) / n
    for i in range(n):
        ind = (i % 3) * 24
        ln = (0.35 + ((i * 37) % 50) / 100) * (x2 - x1 - 60 - ind)
        sh.d.rounded_rectangle((x1 + 24 + ind, y1 + 18 + i * lh, x1 + 24 + ind + ln, y1 + 18 + i * lh + lh * 0.45), 5, fill=cols[i % 4])


def check(sh, x, y, r, fill):
    sh.d.line([(x - r, y), (x - r * 0.3, y + r * 0.7), (x + r, y - r * 0.8)], fill=fill, width=max(4, int(r / 3)), joint="curve")


def phone(sh, cx, top, w=440):
    h = int(w * 2.0); x1 = cx - w / 2
    sh.d.rounded_rectangle((x1, top, x1 + w, top + h), 56, fill=(20, 20, 26))
    sh.d.rounded_rectangle((x1 + 14, top + 14, x1 + w - 14, top + h - 14), 44, fill=(242, 242, 247))
    return x1 + 14, top + 14, x1 + w - 14, top + h - 14


def dim(sh, a=110):
    sh.im.alpha_composite(Image.new("RGBA", sh.im.size, (8, 10, 30, a)))
    sh.d = ImageDraw.Draw(sh.im)


def sticky(sh, cx, cy, s, size=54, w=300, rot=-4):
    note = Image.new("RGBA", (w, w), (0, 0, 0, 0)); nd = ImageDraw.Draw(note)
    nd.rectangle((0, 0, w, w), fill=(255, 226, 92)); nd.rectangle((0, 0, w, 30), fill=(245, 205, 60))
    nd.multiline_text((w / 2, w / 2 + 12), s, font=F(HAND, size), fill=(40, 40, 60), anchor="mm", align="center")
    note = note.rotate(rot, expand=True, resample=Image.BICUBIC)
    sh.im.alpha_composite(note, (int(cx - note.width / 2), int(cy - note.height / 2)))
    sh.d = ImageDraw.Draw(sh.im)


def shot(n):
    if n == "01":  # Nobody wants to admit this
        sh = Shot("s1", 470, 760, 560); sh.foco("presence", 640, S1_DESK, 440); sh.bubble(560, 640, "psst...", 58, tail="r"); return sh
    if n == "02":  # can do the hard stuff
        sh = Shot("s1", 420, 760, 600); code_lines(sh, S1_SCREEN); sh.foco("focus", 610, S1_DESK, 440); return sh
    if n == "03":  # the easy stuff they can't start
        sh = Shot("s2", 470, 820, 520); x, y = sh.p(470, 900); sticky(sh, x - 60, y - 170, "update\nportfolio", 62, 290); sh.foco("drift", 640, S2_DESK, 460); return sh
    if n == "04":  # client needs a website by Monday
        sh = Shot("s1", 440, 830, 420); x1, y1, x2, y2 = screen(sh, S1_SCREEN, (245, 245, 250))
        sh.d.rectangle((x1 + 30, y1 + 30, x2 - 30, y1 + 90), fill=(124, 58, 237))
        sh.d.rectangle((x1 + 30, y1 + 120, x1 + (x2 - x1) * 0.55, y2 - 40), fill=(220, 220, 232))
        for i in range(3):
            sh.d.rounded_rectangle((x1 + (x2 - x1) * 0.6, y1 + 120 + i * 95, x2 - 30, y1 + 190 + i * 95), 8, fill=(220, 220, 232))
        sh.bubble(120, 640, "Need it by Monday!", 60); return sh
    if n == "05":  # stay up all night
        sh = Shot("s1", 380, 600, 560); code_lines(sh, S1_SCREEN); sh.foco("focus", 560, S1_DESK, 440); return sh
    if n == "06":  # and nail it
        sh = Shot("s1", 520, 820, 520); x1, y1, x2, y2 = screen(sh, S1_SCREEN, (34, 197, 94))
        sh.text(((x1 + x2) / 2 - 70, (y1 + y2) / 2), "LIVE", XB, 90, "white"); check(sh, (x1 + x2) / 2 + 100, (y1 + y2) / 2, 40, "white"); sh.foco("completion", 635, S1_DESK, 440); return sh
    if n == "07":  # their own portfolio
        sh = Shot("s2", 500, 700, 420); x1, y1, x2, y2 = sh.r(*S2_FOLDER)
        lab = (x1 + (x2 - x1) * 0.15, y1 + (y2 - y1) * 0.40, x1 + (x2 - x1) * 0.85, y1 + (y2 - y1) * 0.62)
        sh.d.rectangle(lab, fill=(245, 240, 225)); sh.text(((lab[0] + lab[2]) / 2, (lab[1] + lab[3]) / 2), "MY PORTFOLIO", BOLD, 30, (60, 50, 40))
        sh.foco("drift", 500, S2_DESK, 470); return sh
    if n in ("08", "09"):  # 11pm text / reply in 30 seconds
        sh = Shot("s1", 330, 700, 640); dim(sh, 140)
        x1, y1, x2, y2 = phone(sh, 380 if n == "09" else 540, 600)
        sh.text(((x1 + x2) / 2, y1 + 60), "11:04 PM", BOLD, 34, (60, 60, 70))
        sh.text((x1 + 30, y1 + 130), "Client", BOLD, 30, (120, 120, 130), "lm")
        sh.d.rounded_rectangle((x1 + 24, y1 + 160, x2 - 50, y1 + 380), 28, fill=(229, 229, 234))
        for i, l in enumerate(["Quick question, can", "you change the logo", "color?"]):
            sh.text((x1 + 48, y1 + 205 + i * 52), l, BOLD, 33, (25, 25, 30), "lm")
        if n == "09":
            sh.d.rounded_rectangle((x2 - 230, y1 + 420, x2 - 24, y1 + 500), 28, fill=(124, 58, 237)); sh.text((x2 - 127, y1 + 460), "On it!", BOLD, 36, "white")
            sh.text((x2 - 62, y1 + 535), "Sent", BOLD, 28, (120, 120, 130), "rm"); check(sh, x2 - 42, y1 + 535, 12, (120, 120, 130))
            sh.foco("alignment", 830, 1430, 430, base=False)
        return sh
    if n == "10":  # invoice in drafts
        sh = Shot("s2", 260, 800, 460); x1, y1, x2, y2 = screen(sh, S2_SCREEN, (250, 250, 252))
        sh.d.rectangle((x1, y1, x1 + (x2 - x1) * 0.3, y2), fill=(232, 232, 240))
        for i, l in enumerate(["Inbox", "Sent", "Drafts (1)"]):
            sh.text((x1 + 18, y1 + 40 + i * 50), l, BOLD, 26, (124, 58, 237) if i == 2 else (90, 90, 100), "lm")
        sh.d.rounded_rectangle((x1 + (x2 - x1) * 0.33, y1 + 22, x2 - 14, y1 + 100), 10, fill=(255, 237, 213))
        sh.text((x1 + (x2 - x1) * 0.36, y1 + 61), "Invoice #014", BOLD, 30, (40, 40, 50), "lm")
        sh.foco("drift", 400, S2_DESK, 460); return sh
    if n == "11":  # it's not laziness
        sh = Shot("s4", 300, 720, 640); sh.foco("presence", 330, S4_FLOOR, 470); return sh
    if n == "12":  # client work has someone waiting
        sh = Shot("s3", 560, 700, 440); x1, y1, x2, y2 = sh.r(*S3_SIGN)
        sh.d.rectangle((x1 + 8, y1 + 8, x2 - 8, y2 - 8), fill=(250, 245, 235)); sh.text(((x1 + x2) / 2, (y1 + y2) / 2), "CLIENT", BOLD, 46, (60, 50, 40))
        sh.bubble(130, 800, "knock knock", 54); return sh
    if n == "13":  # their own work has nobody waiting
        return Shot("s2", 520, 900, 470)
    if n == "14":  # no deadline, nobody checking
        sh = Shot("s3", 260, 720, 560); x, y = sh.p(200, 780); sticky(sh, x + 40, y + 40, "update\nportfolio", 52, 250, 8)
        sh.text((x + 230, y - 110), "?", XB, 140, (255, 255, 255)); sh.foco("drift", 470, S3_FLOOR, 460); return sh
    if n in ("15", "16"):  # give it one / put it on the calendar
        z = (300, 700, 620) if n == "15" else (200, 560, 360)
        sh = Shot("s3", *z); x1, y1, x2, y2 = sh.r(*S3_CAL)
        gx, gy = x1 + (x2 - x1) * 0.19, y1 + (y2 - y1) * 0.38
        cw_, ch_ = (x2 - x1) * 0.25, (y2 - y1) * 0.22
        sh.d.rectangle((gx, gy, gx + cw_, gy + ch_), fill=(255, 226, 92), outline=(124, 58, 237), width=8)
        sh.text((gx + cw_ / 2, gy + ch_ / 2), "Tue\n10:00 AM" if n == "16" else "Tue", BOLD, 34 if n == "16" else 30, (40, 40, 60))
        if n == "15":
            sh.foco("alignment", 470, S3_FLOOR, 470)
        return sh
    if n == "17":  # make the first step tiny
        sh = Shot("s4", 260, 700, 560); sh.foco("focus", 110, 905, 440); return sh
    if n == "18":  # send this to the freelancer
        sh = Shot("s4", 400, 720, 620); sh.foco("completion", 420, S4_FLOOR, 470)
        x, y = sh.p(560, 640)
        sh.d.polygon([(x, y), (x + 160, y + 55), (x, y + 110), (x + 32, y + 55)], fill="white", outline=(124, 58, 237)); return sh


if __name__ == "__main__":
    for n in (sys.argv[1:] or [f"{i:02d}" for i in range(1, 19)]):
        shot(n).save(n)
    fs = sorted(glob.glob(os.path.join(OUT, "a*.png")))
    w, h = 216, 384
    sheet = Image.new("RGB", (w * 9, h * 2), "white")
    for i, f in enumerate(fs):
        sheet.paste(Image.open(f).convert("RGB").resize((w, h)), ((i % 9) * w, (i // 9) * h))
    sheet.save(os.path.join(HERE, "shots.jpg"), quality=82)
    print("ok", len(fs))
