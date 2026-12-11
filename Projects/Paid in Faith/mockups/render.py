"""Photo-style flat-lay mockups for Paid in Faith.

Renders a heavyweight tee or long sleeve lying on concrete, with folds,
garment-wash mottling, ribbed collar and cuffs, stitching, and the print
bent into the fabric. Usage: python3 render.py  (writes mockups/*.jpg)
"""
import os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
DES = os.path.join(HERE, '..', 'designs')
S = 1600            # canvas size
SS = 2              # supersampling for masks
RNG = np.random.default_rng(4)


def noise(scale, seed, octaves=4):
    r = np.random.default_rng(seed)
    out = np.zeros((S, S), np.float32); amp = 1; tot = 0
    for o in range(octaves):
        n = max(2, int(S / scale * 2 ** o))
        g = r.standard_normal((n, n)).astype(np.float32)
        out += amp * cv2.resize(g, (S, S), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= .5
    out /= tot
    return (out - out.mean()) / (out.std() + 1e-6)


def catmull(pts, closed=True, n=14):
    p = np.array(pts, float); out = []
    m = len(p); rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0, p1, p2, p3 = p[(i - 1) % m], p[i], p[(i + 1) % m], p[(i + 2) % m]
        if not closed:
            p0 = p[max(i - 1, 0)]; p3 = p[min(i + 2, m - 1)]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    if not closed: out.append(p[-1])
    return out


def poly_mask(pts):
    im = Image.new('L', (S * SS, S * SS), 0)
    ImageDraw.Draw(im).polygon([(x * SS, y * SS) for x, y in pts], fill=255)
    return np.asarray(im.resize((S, S), Image.LANCZOS), np.float32) / 255


def line_mask(pts, w):
    im = Image.new('L', (S * SS, S * SS), 0)
    ImageDraw.Draw(im).line([(x * SS, y * SS) for x, y in pts], fill=255, width=int(w * SS), joint='curve')
    return np.asarray(im.resize((S, S), Image.LANCZOS), np.float32) / 255


def dashed(pts, w, on=9, off=5):
    im = Image.new('L', (S * SS, S * SS), 0); d = ImageDraw.Draw(im)
    pts = np.array(pts, float); acc = 0; draw = True
    for a, b in zip(pts[:-1], pts[1:]):
        L = np.linalg.norm(b - a); t = 0
        while t < L:
            seg = min((on if draw else off) - acc, L - t)
            p = a + (b - a) * t / L; q = a + (b - a) * (t + seg) / L
            if draw: d.line([tuple(p * SS), tuple(q * SS)], fill=255, width=int(w * SS))
            t += seg; acc += seg
            if acc >= (on if draw else off): acc = 0; draw = not draw
    return np.asarray(im.resize((S, S), Image.LANCZOS), np.float32) / 255


def offset(pts, d, toward):
    """Shift a polyline by d px toward a point (cheap parallel line)."""
    p = np.array(pts, float); t = np.array(toward, float)
    v = t - p.mean(0); v /= np.linalg.norm(v)
    return [tuple(q) for q in p + v * d]


# ---------- garment geometry ----------
BACK_NECK = [(945, 245), (870, 262), (800, 266), (730, 262), (655, 245)]
FRONT_IN = [(662, 247), (712, 284), (800, 298), (888, 284), (938, 247)]
FRONT_OUT = [(640, 252), (688, 316), (800, 342), (912, 316), (960, 252)]
BACK_IN = [(658, 246), (730, 263), (800, 267), (870, 263), (942, 246)]
BACK_OUT = [(640, 252), (720, 284), (800, 290), (880, 284), (960, 252)]
COLLAR_IN, COLLAR_OUT = FRONT_IN, FRONT_OUT
HEM = [(462, 1410), (620, 1424), (800, 1428), (980, 1424), (1138, 1410)]


def outline(long):
    L = [(655, 245), (560, 268), (430, 298), (335, 330)]
    if long:
        L += [(262, 520), (196, 830), (140, 1150), (112, 1290), (190, 1312), (262, 1318), (300, 1160), (352, 940), (410, 770), (452, 692)]
    else:
        L += [(250, 450), (160, 640), (285, 712), (415, 770), (455, 700)]
    L += [(470, 800), (468, 1100)] + HEM + [(1132, 1100), (1130, 800)]
    R = [(1600 - x, y) for x, y in reversed(L[:-0 or None])]
    # mirror the left side (everything before the body side) for the right
    left = L[:[i for i, q in enumerate(L) if q[0] in (452, 455)][0] + 1]
    right = [(1600 - x, y) for x, y in reversed(left)]
    body = [(470, 800), (468, 1100)] + HEM + [(1132, 1100), (1130, 800)]
    return left + body + right + BACK_NECK[1:-1]


def sleeve_hem(long):
    if long: return [(112, 1290), (190, 1312), (262, 1318)], (300, 1160)
    return [(160, 640), (285, 712), (415, 770)], (335, 420)


def render(design, colour, long=False, out='x.jpg', print_w=520, print_y=560, back=False):
    global COLLAR_IN, COLLAR_OUT
    COLLAR_IN, COLLAR_OUT = (BACK_IN, BACK_OUT) if back else (FRONT_IN, FRONT_OUT)
    pts = catmull(outline(long), True, 10)
    m = poly_mask(pts)
    inside = np.clip(m - 0, 0, 1)
    # interior of back neck (visible through the opening)
    neck_open = poly_mask(catmull(BACK_NECK + COLLAR_IN[::-1][1:-1], True, 10)) * m
    collar = poly_mask(catmull(COLLAR_IN + COLLAR_OUT[::-1], True, 10))
    collar = np.clip(collar - neck_open, 0, 1) * m

    # ---------- height map ----------
    dist = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5)
    h = np.tanh(dist / 34.0) * .7
    h += noise(700, 11, 3) * .35
    wr = np.zeros((S, S), np.float32)
    r = np.random.default_rng(9)
    for i in range(22):
        cx, cy = r.uniform(380, 1220), r.uniform(330, 1400)
        if long and r.random() < .35:
            side = r.choice([-1, 1]); t = r.uniform(.1, .9)
            cx = 800 + side * (800 - (330 + (112 - 330) * t)); cy = 330 + (1290 - 330) * t
        ang = r.normal(0, .35) + (np.pi / 2 if r.random() < .15 else 0)
        L = r.uniform(160, 420)
        dx, dy = np.cos(ang) * L / 2, np.sin(ang) * L / 2
        bend = r.normal(0, 40, 2)
        lm = line_mask(catmull([(cx - dx, cy - dy), (cx + bend[0] * .5, cy + bend[1] * .5), (cx + dx, cy + dy)], False, 8), r.uniform(10, 26))
        wr += lm * r.choice([-1, 1]) * r.uniform(.5, 1)
    # sleeve folds from the underarm
    for sx in (452, 1148):
        for k in range(4):
            a = (-.6 - k * .18) if sx < 800 else (np.pi + .6 + k * .18)
            wr += line_mask([(sx, 692), (sx + np.cos(a) * 170, 692 + np.sin(a) * 170)], 10) * .8
    wr = cv2.GaussianBlur(wr, (0, 0), 20)
    h += wr * 1.7
    # collar and cuff ribs sit a bit raised
    h += cv2.GaussianBlur(collar, (0, 0), 3) * .4
    h -= cv2.GaussianBlur(neck_open, (0, 0), 6) * 1.2
    seams = []
    sh = [(345, 330), (380, 470), (418, 600), (452, 692)]
    seams.append(sh); seams.append([(1600 - x, y) for x, y in sh])
    seam_m = sum(line_mask(catmull(s_, False, 8), 3) for s_ in seams)
    h -= cv2.GaussianBlur(seam_m, (0, 0), 2) * .25
    h = cv2.GaussianBlur(h, (0, 0), 2)

    # ---------- lighting ----------
    gy, gx = np.gradient(h * 60)
    n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array([-.45, -.55, .70]); l /= np.linalg.norm(l)
    shade = np.clip((n * l).sum(2), 0, 1)
    light = .52 + .62 * shade
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    scene = 1.06 - .10 * ((xx / S) * .5 + (yy / S) * .7)   # soft window light from top-left

    # ---------- fabric colour ----------
    black = colour == 'black'
    base = np.array([34, 33, 32] if black else [208, 199, 181], np.float32)
    wash = noise(260, 21, 4)
    knit = noise(3, 31, 1) * .5 + noise(1.4, 32, 1) * .5
    fab = np.ones((S, S, 3), np.float32) * base
    if black:
        fab += (wash[..., None] * 9 + noise(90, 22, 3)[..., None] * 4 + np.clip(h - .8, 0, 1)[..., None] * 22) * np.array([1, 1, 1.02])  # faded high points
        fab += np.clip(cv2.GaussianBlur(seam_m + collar, (0, 0), 5), 0, 1)[..., None] * 10              # seams fade first
    else:
        fab += wash[..., None] * 4
    fab += knit[..., None] * (3.2 if black else 4.5)
    # rib texture on collar / cuffs
    theta = np.arctan2(yy - 180, xx - 800)
    rib = (np.sin(theta * 260) * .5 + .5)
    fab -= (collar * rib)[..., None] * (6 if black else 14)
    fab = np.where(neck_open[..., None] > .5, fab * .55, fab)

    # ---------- print ----------
    if design:
        art = Image.open(os.path.join(DES, design + '.png')).convert('RGBA')
        bb = art.getbbox(); art = art.crop(bb)
        w = print_w if not back else 140
        hgt = int(art.height * w / art.width)
        art = art.resize((w, hgt), Image.LANCZOS)
        layer = np.zeros((S, S, 4), np.float32)
        x0 = 800 - w // 2; y0 = (print_y if not back else 300)
        layer[y0:y0 + hgt, x0:x0 + w] = np.asarray(art, np.float32) / 255
        # bend the print with the folds
        dmx = cv2.GaussianBlur(np.gradient(h)[1], (0, 0), 3) * 45
        dmy = cv2.GaussianBlur(np.gradient(h)[0], (0, 0), 3) * 45
        mapx = (xx + dmx).astype(np.float32); mapy = (yy + dmy).astype(np.float32)
        layer = cv2.remap(layer, mapx, mapy, cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
        a = layer[..., 3] * m
        crack = np.clip(noise(1.6, 41, 1) * .12 + .97, 0, 1)
        if black: a *= np.clip(crack * (1 - np.clip(wash, 0, 2) * .05), 0, 1) * .94
        else: a *= .9
        ink = layer[..., :3] * 255
        ink = ink * .92 + 255 * .02          # slightly flattened, not glossy vector colour
        if not black: ink = ink * (fab / 230)   # soaks into light fabric
        ink += knit[..., None] * 5
        fab = fab * (1 - a[..., None]) + ink * a[..., None]
    if False:
        # tiny neck print inside the back neck
        logo = Image.open(os.path.join(DES, 'logo.png')).convert('RGBA').resize((22, 22), Image.LANCZOS)
        L = np.asarray(logo, np.float32) / 255
        ys, xs = 268, 789
        reg = fab[ys:ys + 22, xs:xs + 22]
        al = L[..., 3:4] * .45
        fab[ys:ys + 22, xs:xs + 22] = reg * (1 - al) + (L[..., :3] * 255 * .85) * al

    # stitching: double needle hems
    hem_in = offset(HEM, 34, (800, 900)); hem_in2 = offset(HEM, 44, (800, 900))
    sh_hem, toward = sleeve_hem(long)
    st = dashed(catmull(hem_in, False, 8), 2) + dashed(catmull(hem_in2, False, 8), 2)
    for side in (1, -1):
        sp = sh_hem if side == 1 else [(1600 - x, y) for x, y in sh_hem]
        tw = toward if side == 1 else (1600 - toward[0], toward[1])
        d1 = 30 if not long else 70
        st += dashed(catmull(offset(sp, d1, tw), False, 8), 2)
        if not long: st += dashed(catmull(offset(sp, d1 + 10, tw), False, 8), 2)
        if long:  # cuff rib band
            band = poly_mask(catmull(sp + offset(sp, 66, tw)[::-1], True, 6))
            fab -= (band * (np.sin((xx * .6 + yy * .8) * .9) * .5 + .5))[..., None] * (7 if black else 14)
            h_edge = line_mask(catmull(offset(sp, 66, tw), False, 8), 3)
            fab -= h_edge[..., None] * 10
    st *= m
    fab += st[..., None] * (16 if black else -22)
    fab -= cv2.GaussianBlur(seam_m, (0, 0), 1)[..., None] * (10 if black else 18)
    # collar seam line
    fab -= line_mask(catmull(COLLAR_OUT, False, 8), 2.5)[..., None] * (12 if black else 25)

    tee = fab * light[..., None] * scene[..., None]

    # ---------- concrete ----------
    bgc = np.array([118, 116, 112], np.float32)
    bg = np.ones((S, S, 3), np.float32) * bgc
    bg += noise(900, 51, 3)[..., None] * 4 + noise(40, 52, 3)[..., None] * 5 + noise(2, 53, 1)[..., None] * 9 + noise(5, 56, 1)[..., None] * 5
    spk = (np.random.default_rng(54).random((S, S)) > .9965).astype(np.float32)
    spk = cv2.GaussianBlur(spk, (0, 0), 1.1) * 6
    bg -= spk[..., None] * 40
    pit = (np.random.default_rng(55).random((S, S)) > .9985).astype(np.float32)
    bg += cv2.GaussianBlur(pit, (0, 0), 1.4)[..., None] * 160
    bg *= scene[..., None]
    vig = 1 - .28 * (((xx - 800) / 800) ** 2 + ((yy - 800) / 800) ** 2)
    bg *= vig[..., None]
    sh = cv2.GaussianBlur(np.roll(np.roll(m, 14, 0), 9, 1), (0, 0), 22)
    ao = cv2.GaussianBlur(m, (0, 0), 4)
    bg *= (1 - .45 * sh - .25 * ao)[..., None]

    img = bg * (1 - m[..., None]) + tee * m[..., None]
    img += noise(1.2, 61, 1)[..., None] * 2.2      # camera grain
    img = np.clip(img, 0, 255).astype(np.uint8)
    im = Image.fromarray(img).resize((1200, 1200), Image.LANCZOS)
    im.save(os.path.join(HERE, out), quality=86, optimize=True)
    print('wrote', out)


JOBS = {
    'crest': dict(design='crest', colour='black', print_w=470, print_y=400),
    'back-black': dict(design='crest', colour='black', back=True),
    'back-bone': dict(design='crest', colour='bone', back=True),
    'crest-ls': dict(design='crest', colour='black', long=True, print_w=440, print_y=400),
    'back-ls': dict(design='crest', colour='black', long=True, back=True),
    'receipt': dict(design='receipt', colour='black', print_w=330, print_y=380),
    'note': dict(design='note', colour='bone', print_w=500, print_y=420),
    'seal': dict(design='seal', colour='bone', print_w=430, print_y=390),
    'dice': dict(design='dice', colour='black', print_w=460, print_y=400),
    'over': dict(design='over', colour='black', print_w=470, print_y=390),
    'peace': dict(design='peace', colour='black', print_w=470, print_y=390),
    'nothing': dict(design='nothing', colour='bone', print_w=470, print_y=390),
    'bic': dict(design='bic', colour='black', print_w=450, print_y=420),
}

if __name__ == '__main__':
    names = sys.argv[1:] or list(JOBS)
    for k in names:
        render(out=k + '.jpg', **JOBS[k])
