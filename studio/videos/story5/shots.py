"""story5: "In this world, everyone lives on a gigantic escalator." shots keyed to script word indices."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, random, re, os
from mathutils import Vector

V = Video(__file__)
story.bind(V)

TITAN = os.path.join(rbx.ASSETS, "fonts", "TitanOne-Regular.ttf")
PY, PZ, WID = 6.0, 3.5, 34.0
SLOPE = math.degrees(math.atan2(PZ, PY))
_R = [None]


def _tex(name, text, fg, bg, size=(512, 256), pad=24, glow=True):
    import subprocess, json as _json
    path = os.path.join(W.TEX, name + ".png")
    if os.path.exists(path):
        return path
    st = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    cands = [os.environ.get("STORY_PY", ""), os.path.join(st, ".venv", "bin", "python"),
             os.path.join(st, ".venv", "Scripts", "python.exe"), "python3", "python"]
    args = _json.dumps(dict(path=path, text=text, fg=fg, bg=bg, size=list(size), pad=pad, font=TITAN))
    for c in cands:
        if not c:
            continue
        try:
            r = subprocess.run([c, os.path.join(st, "tools", "mktex.py"), args], capture_output=True)
            if r.returncode == 0 and os.path.exists(path):
                return path
        except OSError:
            continue
    raise RuntimeError("could not make texture " + name)


def sign(name, text, w, h, loc, facing="-Y", fg="#ffffff", bg="#222a44", parent=None, emit=0.0, rot_extra=0, coll=None):
    key = "sg_" + re.sub(r"\W", "_", text) + fg[1:] + bg[1:]
    p = _tex(key, text, fg, bg, size=(min(2048, int(512 * w / h)), 512), pad=30)
    m = img_mat(key + "_m", p, 0.5, emit=emit)
    return card(name, w, h, loc, m, facing, parent=parent, rot_extra=rot_extra, coll=coll)


def P(i, x=0.0, up=0.0, sg=1):
    """Standing point on step i."""
    return (x, i * PY + PY / 2, sg * i * PZ + 0.3 + up)


def ride(ch):
    ch.root.parent = _R[0]
    return ch


def put(ob, R=None):
    ob.parent = R or _R[0]
    return ob


def esc(t0, t1, k=1, a=-6, b=30, houses=True, sg=1, dark=False, fogup=True):
    """Gigantic escalator. Steps + houses ride on the parent empty _R."""
    if dark:
        world((0.05, 0.07, 0.17), 0.6)
    else:
        world((0.4, 0.66, 1.0), 1.1)
    c = collection("ESC")
    R = empty("ride", (0, 0, 0), None, c)
    _R[0] = R
    for t, kk in ((t0, 0), (t1, k)):
        R.location = (0, PY * kk, sg * PZ * kk)
        R.keyframe_insert("location", frame=F(t))
    set_interp(R, "location", F(t0), "LINEAR"); set_interp(R, "location", F(t1), "LINEAR")
    Mt = mat("st_tread", hexc("#a9b1c4" if not dark else "#3a4256"), 0.5)
    Me = mat("st_edge", hexc("#f2c14e" if not dark else "#8a7330"), 0.4)
    Mr = mat("st_riser", hexc("#4a5164" if not dark else "#262c3c"), 0.6)
    for i in range(a, b + 1):
        y, z = i * PY, sg * i * PZ
        box(f"stt{i}", (WID, PY, 0.6), (0, y + PY / 2, z), Mt, 0.03, parent=R, coll=c)
        box(f"ste{i}", (WID, 0.5, 0.65), (0, y + 0.25, z + 0.02), Me, 0.02, parent=R, coll=c)
        box(f"str{i}", (WID, 0.3, PZ), (0, y + 0.1, z - PZ / 2 + 0.1), Mr, 0.0, parent=R, coll=c)
    # fixed handrails and balustrades
    Mw = mat("esc_wall", hexc("#d9dde6" if not dark else "#303648"), 0.4)
    L = (b - a + 4) * math.hypot(PY, PZ)
    for sx in (-1, 1):
        mid = (a + b) / 2
        box(f"rail{sx}", (1.4, L, 5.0), (sx * (WID / 2 + 0.7), mid * PY + PY / 2, sg * mid * PZ + 2.4), Mw, 0.1, rot=(sg * SLOPE, 0, 0), coll=c)
        box(f"hand{sx}", (0.9, L, 0.5), (sx * (WID / 2 + 0.7), mid * PY + PY / 2, sg * mid * PZ + 5.1), mat("handrail", hexc("#15171c"), 0.3), 0.1, rot=(sg * SLOPE, 0, 0), coll=c)
    if houses and not dark:
        cols = ["#e2725b", "#f2c14e", "#6fb3e0", "#9b8fd6", "#8fd18c", "#f59bb5"]
        for n, i in enumerate((0, 3, 5, 8, 11, 14, 18, 21)):
            x = (-9.5 if n % 2 else 9.5)
            hh = 7.0
            put(box(f"hs{i}", (8, 4.5, hh), (x, i * PY + PY / 2, i * PZ + 0.3 + hh / 2), mat("hs" + cols[n % 6], hexc(cols[n % 6]), 0.7), 0.15, coll=c), R)
            put(box(f"hr{i}", (8.8, 5.2, 1.2), (x, i * PY + PY / 2, i * PZ + 0.3 + hh + 0.6), mat("hroof", hexc("#a33b2f"), 0.7), 0.2, coll=c), R)
            put(box(f"hd{i}", (1.4, 0.2, 3.0), (x, i * PY + PY / 2 - 2.3, i * PZ + 0.3 + 1.5), mat("hdoor", hexc("#4a2a18"), 0.6), 0.03, coll=c), R)
            put(box(f"hw{i}", (1.6, 0.2, 1.6), (x + 2.4, i * PY + PY / 2 - 2.3, i * PZ + 0.3 + 4.2), mat("hwin", hexc("#fff0b0"), 0.3, emit=hexc("#fff0b0"), estr=1.5), 0.03, coll=c), R)
    if fogup and not dark:
        Mf = mat("fogc", (1, 1, 1), 1.0, emit=(0.92, 0.95, 1.0), estr=1.0, alpha=0.3)
        for n, i in enumerate((34, 40, 48)):
            plane(f"fog{n}", 150, 120, (0, i * PY, i * PZ + 20), Mf, (90, 0, 0), coll=c)
    light("e_key", "SUN", (0, 0, 20), 3.0, (1.0, 0.97, 0.9), rot=(50, 0, 20)) if False else None
    if dark:
        light("e_key", "AREA", (8, -4, 34), 30000, (0.6, 0.7, 1.0), 16, coll=c, target=(0, 20, -12))
        light("e_fill", "AREA", (-12, -10, 20), 12000, (0.8, 0.85, 1.0), 12, coll=c, target=(0, 20, -12))
    else:
        light("e_key", "AREA", (10, -30, 40), 45000, (1.0, 0.97, 0.92), 14, coll=c, target=(0, 30, 20))
        light("e_fill", "AREA", (-20, -20, 20), 16000, (0.9, 0.95, 1.0), 10, coll=c, target=(0, 30, 20))
    return R


def hero(t0, t1, expr="neutral", **kw):
    return eddie(t0, t1, expr, **kw)


def tarasik(t0, t1, expr="neutral", **kw):
    return story._live(chars.Char("Tarasik", skin="#d9b48f", shirt="#4fbf5a", pants="#2f3f6a", hair="messy",
                                  hair_color="#1d1714", face="kid", vneck="#8fe39a", **kw), t0, t1, expr)


def grandpa(t0, t1, expr="smile"):
    return story._live(chars.Char("Grandpa", skin="#efd9c0", shirt="#8a6a52", pants="#4a4a5a", hair="short", hair_color="#e0e0e0",
                                  face="mustache", extras=("glasses",), sleeves="long"), t0, t1, expr)


def oldie(i, t0, t1, expr="smile"):
    if i % 2:
        ch = chars.Char(f"Old{i}", skin="#f2dcc8", shirt=["#9a6ad6", "#e8788a", "#6fb3e0"][i % 3], pants="#6a5a8a", hair="bun",
                        hair_color="#e6e6e6", face="girl", sleeves="long")
    else:
        ch = chars.Char(f"Old{i}", skin="#efd9c0", shirt=["#8a6a52", "#4f8fbf", "#7a9a5a"][i % 3], pants="#4a4a5a", hair="short",
                        hair_color="#e6e6e6", face="mustache", sleeves="long")
    return story._live(ch, t0, t1, expr)


def mailman(t0, t1, expr="smug"):
    m = chars.kid(11, shirt="#3a6fd9", pants="#2a3f7a")
    box("mailbag", (1.6, 0.7, 1.5), (0, -0.4, -0.2), mat("mailbag", hexc("#c9a24a"), 0.6), 0.1, parent=m.torso if hasattr(m, "torso") else m.root, coll=m.coll)
    return story._live(m, t0, t1, expr)


def sit(ch, t, loc, rot=0):
    ch.pose(t, loc=loc, rot=rot, legL=(80, 3), legR=(80, -3), armL=(30, -5), armR=(30, 5))
    return ch


def toy(name, loc, s=1.0, parent=None):
    r = empty(name, loc, parent, None)
    r.scale = (s, s, s)
    box(name + "_b", (2.0, 1.0, 0.7), (0, 0, 0.5), mat("toy_red", hexc("#e0352b"), 0.35), 0.1, parent=r)
    box(name + "_c", (0.8, 0.95, 0.7), (0.7, 0, 1.1), mat("toy_red", hexc("#e0352b"), 0.35), 0.1, parent=r)
    for sx in (-0.6, 0.6):
        for sy in (-0.55, 0.55):
            cyl(f"{name}_w{sx}{sy}", 0.28, 0.2, (sx, sy, 0.28), mat("toy_wh", hexc("#1b1b1f"), 0.5), 12, rot=(90, 0, 0), parent=r)
    return r


def balloon(name, loc, col, t0, t1, rise=22.0, drift=2.0):
    ob = sphere(name, 0.9, loc, mat("bal" + col, hexc(col), 0.25, spec=0.9), (1, 1, 1.25), seg=16)
    ob.keyframe_insert("location", frame=F(t0))
    ob.location = (loc[0] + random.uniform(-drift, drift), loc[1] + random.uniform(-1, 1), loc[2] + rise)
    ob.keyframe_insert("location", frame=F(t1))
    cyl(name + "_str", 0.025, 2.2, (0, 0, -1.9), mat("bal_str", (0.9, 0.9, 0.9), 0.6), 4, parent=ob)
    return ob


def done(cam, hh=1.0):
    cam.handheld(hh)


def A(cam, t0, t1, p0, tg0, p1, tg1, lens=28, lens1=None, f0=None, f1=None, fs=3.5):
    cam.key(t0, p0, tg0, lens=lens, focus=f0, fstop=fs)
    cam.key(t1, p1, tg1, lens=lens1 or lens, focus=f1, fstop=fs, ease="EASE_IN_OUT")


def top_party(t0, t1, kids=8, banner=True):
    """Flat landing at the top, in the fog."""
    c = collection("TOP")
    i = 26
    y, z = i * PY, i * PZ
    box("top_floor", (WID + 14, 40, 0.8), (0, y + 24, z), mat("top_floor", hexc("#e8e4d8"), 0.6), 0.05, coll=c)
    if banner:
        sign("top_banner", "GOING UP DAY", 18, 4.0, (0, y + 12, z + 14), "-Y", fg="#ffffff", bg="#e8574a", emit=0.7, coll=c)
        cyl("bp1", 0.3, 12, (-9.5, y + 12, z + 6), mat("bpole", hexc("#d9d9de"), 0.4), 8, coll=c)
        cyl("bp2", 0.3, 12, (9.5, y + 12, z + 6), mat("bpole", hexc("#d9d9de"), 0.4), 8, coll=c)
    ks = []
    for n in range(kids):
        k = townie(n + 1, t0, t1, "happy")
        k.pose(t0, loc=(-12 + n * 3.4, y + 6 + (n % 3) * 2.6, z + 0.4), rot=0)
        ks.append(k)
    return c, ks, (y, z)


def party_fog():
    Mf = mat("fogc", (1, 1, 1), 1.0, emit=(0.92, 0.95, 1.0), estr=1.0, alpha=0.5)
    for n, d in enumerate((34, 48, 62)):
        plane(f"pfog{n}", 160, 110, (0, 26 * PY + d, 26 * PZ + 30), Mf, (90, 0, 0))
    light("tp_key", "AREA", (10, 26 * PY - 10, 26 * PZ + 30), 14000, (1.0, 0.95, 0.85), 12, target=(0, 26 * PY + 12, 26 * PZ + 4))


def dark_bottom():
    world((0.02, 0.02, 0.06), 0.3)
    c = collection("BOT")
    box("bt_floor", (50, 40, 0.6), (0, 0, 0), mat("bt_floor", hexc("#2a3042"), 0.6), 0.03, coll=c)
    sign("step1", "STEP 1", 8, 2.6, (0, -1.0, 6.5), "-Y", fg="#fff0b0", bg="#2a3042", emit=1.2, coll=c)
    light("bt_glow", "POINT", (0, -6, 9), 4000, (1.0, 0.9, 0.6), 4.0)
    light("bt_fill", "AREA", (0, -20, 20), 5000, (0.5, 0.6, 1.0), 10, target=(0, 0, 3))
    return c


# ================================================================== SHOTS
def cp(i, back=12.0, up=5.0, x=0.0):
    return (x, i * PY + PY / 2 - back, i * PZ + 0.3 - back * PZ / PY + up)


def tp(i, up=4.0, x=0.0):
    return (x, i * PY + PY / 2, i * PZ + 0.3 + up)


def cpd(i, back=12.0, up=5.0, x=0.0):
    return (x, i * PY + PY / 2 - back, -i * PZ + 0.3 + back * PZ / PY + up)


def tpd(i, up=4.0, x=0.0):
    return (x, i * PY + PY / 2, -i * PZ + 0.3 + up)


def stand(ch, i, x=0.0, rot=0, **kw):
    ride(ch)
    ch.pose(0.0, loc=P(i, x), rot=rot, **kw)
    return ch


def crowd_up(i, t0, t1, ids, xs, expr="neutral"):
    out = []
    for n, (idx, x) in enumerate(zip(ids, xs)):
        k = townie(idx, t0, t1, expr)
        ride(k)
        k.pose(t0, loc=P(i + (n % 2) * 0.6, x), rot=0)
        out.append(k)
    return out


@S(1, 0, 3, "HOOK: low camera, endless escalator rising into fog")
def s01(t0, t1):
    R = esc(t0, t1, k=2)
    crowd_up(8, t0, t1, [2, 3, 4], [-6, 2, 8])
    cam = Cam()
    A(cam, t0, t1, (0, -50, -12), (0, 60, 28), (3, -32, -4), (0, 70, 34), lens=22, f0=40.0, f1=40.0, fs=4)
    done(cam); sfx(t0 + 0.05, "whoosh", 0.7); sfx(t0 + 1.0, "rise", 0.6)


@S(2, 3, 12, "everyone lives on a gigantic escalator that never stops: sweep past riders")
def s02(t0, t1):
    R = esc(t0, t1, k=2)
    ks = crowd_up(9, t0, t1, [2, 3, 4, 5, 6], [-9, -4, 1, 6, 10], "happy")
    cam = Cam()
    A(cam, t0, t1, cp(7, 14, 3, -22), tp(9, 4, -4), cp(7, 14, 7, 20), tp(9, 4, 4), lens=24, f0=20.0, f1=20.0)
    done(cam); sfx(t0, "whoosh", 0.5); sfx(w(8), "rise", 0.5)


@S(3, 12, 17, "Houses sit on the steps")
def s03(t0, t1):
    R = esc(t0, t1, k=1)
    cam = Cam()
    A(cam, t0, t1, cp(0, 16, 5, 6), tp(3, 5, -9.5), cp(0, 12, 8, -6), tp(5, 5, 9.5), lens=26, f0=24.0, f1=24.0)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(14), "place", 0.5)


@S(4, 17, 21, "schools every hundred steps")
def s04(t0, t1):
    R = esc(t0, t1, k=1)
    put(box("school", (16, 6, 11), (0, 10 * PY + PY / 2 + 0.0, 10 * PZ + 0.3 + 5.5), mat("school", hexc("#d9c8a0"), 0.7), 0.2))
    put(sign("school_sign", "SCHOOL", 9, 2.4, (0, 10 * PY + PY / 2 - 3.2, 10 * PZ + 0.3 + 9.5), "-Y", fg="#ffffff", bg="#2a3f9a", emit=0.5))
    put(sign("step100", "STEP 100", 6, 2.0, (0, 10 * PY + PY / 2 - 3.3, 10 * PZ + 0.3 + 3.5), "-Y", fg="#2a2a2a", bg="#f2c14e", emit=0.4))
    k = crowd_up(9, t0, t1, [2, 3], [-7, 7], "happy")
    cam = Cam()
    A(cam, t0, t1, cp(10, 26, 4, -14), tp(10, 5, 0), cp(10, 18, 6, 8), tp(10, 6, 0), lens=26, f0=26.0, f1=18.0)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(19), "ding", 0.6)


@S(5, 21, 27, "I was born on step 4112")
def s05(t0, t1):
    R = esc(t0, t1, k=1)
    E = hero(t0, t1, "happy"); stand(E, 6, 0)
    E.act(w(23), "cheer", expr="happy")
    put(sign("step4112", "STEP 4112", 8, 2.4, (0, 6 * PY + PY / 2 - 2.0, 6 * PZ + 1.8), "-Y", fg="#ffffff", bg="#2a3f9a", emit=0.6))
    cam = Cam()
    A(cam, t0, t1, cp(6, 16, 4, 4), tp(6, 4.5, 0), cp(6, 11, 5, -2), tp(6, 4.5, 0), lens=30, f0=16.0, f1=11.0, fs=3)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(25), "ding", 0.7)


@S(6, 27, 32, "Nobody knows where it starts: camera looks down into the darkness")
def s06(t0, t1):
    R = esc(t0, t1, k=1)
    world((0.02, 0.03, 0.08), 0.25)
    box("pit", (200, 200, 1), (0, -90, -60), mat("pit", (0, 0, 0), 1.0), 0)
    cam = Cam()
    A(cam, t0, t1, cp(2, 6, 6, 3), tp(-3, 0, 0), cp(2, 4, 8, 0), (0, -80, -50), lens=30, f0=20.0, f1=40.0)
    done(cam); sfx(t0, "wind", 0.6); sfx(w(29), "rise", 0.4)


@S(7, 32, 37, "Everyone knows where it ends: look up the stairs")
def s07(t0, t1):
    R = esc(t0, t1, k=1)
    crowd_up(5, t0, t1, [2, 3, 4], [-8, 0, 8])
    cam = Cam()
    A(cam, t0, t1, cp(0, 4, 4, 0), tp(14, 2, 0), cp(0, 4, 4, 0), tp(34, 20, 0), lens=22, f0=60.0, f1=80.0, fs=4)
    done(cam); sfx(t0, "rise", 0.7); sfx(w(35), "wind", 0.4)


@S(8, 37, 43, "At the top, in the fog: glowing party in the fog")
def s08(t0, t1):
    world((0.8, 0.85, 0.92), 0.9)
    top_party(t0, t1, 5, banner=True); party_fog()
    cam = Cam()
    A(cam, t0, t1, (0, 26 * PY - 16, 26 * PZ + 8), (0, 26 * PY + 14, 26 * PZ + 8), (0, 26 * PY - 6, 26 * PZ + 7), (0, 26 * PY + 14, 26 * PZ + 7), lens=22, f0=30.0, f1=20.0)
    done(cam); sfx(t0, "wind", 0.5); sfx(w(41), "sparkle", 0.5)


@S(9, 43, 47, "When people get old: elderly riders")
def s09(t0, t1):
    R = esc(t0, t1, k=1)
    for n, x in enumerate((-7, 0, 7)):
        o = oldie(n, t0, t1, "smile"); stand(o, 8, x)
    cam = Cam()
    A(cam, t0, t1, cp(8, 14, 3, 4), tp(8, 4.5, 0), cp(8, 10, 5, -3), tp(8, 4.5, 0), lens=30, f0=14.0, f1=10.0)
    done(cam); sfx(t0, "whoosh", 0.4)


@S(10, 47, 55, "they get a party called Going Up Day")
def s10(t0, t1):
    world((0.8, 0.85, 0.92), 0.9)
    c, ks, (y, z) = top_party(t0, t1, 8); party_fog()
    for n, col in enumerate(["#e8574a", "#4aa5e8", "#f2c14e", "#63c06a", "#f09ac2"]):
        balloon(f"bl{n}", (-10 + n * 5, y + 8, z + 2), col, t0, t1, rise=18)
    for k in ks:
        k.act(t0 + 0.3, "cheer", expr="joy")
    cam = Cam()
    A(cam, t0, t1, (-6, y - 10, z + 3), (0, y + 12, z + 6), (6, y - 4, z + 7), (0, y + 12, z + 8), lens=24, f0=24.0, f1=16.0)
    done(cam); sfx(t0, "cheer", 0.6); sfx(w(51), "confetti", 0.6); sfx(w(53), "ding", 0.6)


@S(11, 55, 59, "Everybody cheers, throws confetti")
def s11(t0, t1):
    world((0.8, 0.85, 0.92), 0.9)
    c, ks, (y, z) = top_party(t0, t1, 8, banner=False); party_fog()
    for k in ks:
        k.act(t0 + 0.2, "cheer", expr="joy")
    confetti("cf", (0, y + 8, z + 6), (14, 4, 4), w(57), dur=1.6, n=90, seed=3, fall=12)
    cam = Cam()
    A(cam, t0, t1, (-4, y - 8, z + 2.5), (0, y + 8, z + 5), (4, y - 5, z + 5), (0, y + 8, z + 6), lens=28, f0=14.0, f1=12.0, fs=3)
    done(cam); sfx(t0, "cheer", 0.7); sfx(w(57), "confetti", 0.8)


@S(12, 59, 62, "and waves goodbye")
def s12(t0, t1):
    R = esc(t0, t1, k=1)
    G = grandpa(t0, t1, "smile"); stand(G, 9, 0)
    G.act(t0 + 0.2, "wave", expr="smile")
    ks = crowd_up(7, t0, t1, [2, 3, 4], [-8, 0, 8], "happy")
    cam = Cam()
    A(cam, t0, t1, cp(9, 14, 3, 0), tp(9, 4.5, 0), cp(9, 9, 5, 0), tp(9, 5.5, 0), lens=30, f0=14.0, f1=9.0, fs=3)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(60), "pop", 0.4)


@S(13, 62, 66, "Nobody comes back down: wide empty downhill")
def s13(t0, t1):
    R = esc(t0, t1, k=1)
    E = hero(t0, t1, "sleepy"); stand(E, 6, 0, rot=180)
    cam = Cam()
    A(cam, t0, t1, cp(10, 4, 5, 0), tp(0, 0, 0), cp(10, 4, 5, 0), (0, -80, -60), lens=24, f0=60.0, f1=80.0, fs=4)
    done(cam); sfx(t0, "wind", 0.6); sfx(w(64), "crickets", 0.4)


@S(14, 66, 72, "I always wondered where they went")
def s14(t0, t1):
    R = esc(t0, t1, k=1)
    E = hero(t0, t1, "confused"); stand(E, 6, 0)
    E.pose(w(68), head=(0, -30, 0)); E.act(w(69), "think", expr="confused")
    cam = Cam()
    A(cam, t0, t1, cp(6, 12, 3, 4), tp(6, 5, 0), cp(6, 8, 5, -2), tp(6, 6, 0), lens=30, f0=12.0, f1=8.0, fs=3)
    done(cam); sfx(t0, "whoosh", 0.3)


@S(15, 72, 79, "Tarasik says the top has free pizza")
def s15(t0, t1):
    R = esc(t0, t1, k=1)
    T = tarasik(t0, t1, "joy"); stand(T, 6, 0)
    T.act(w(75), "point", expr="joy")
    pz = put(cyl("pizza_big", 2.6, 0.3, (0, 6 * PY + PY / 2 - 1.0, 6 * PZ + 11.5), mat("pizza", hexc("#f2b04a"), 0.5), 24, rot=(90, 0, 0)))
    for n in range(5):
        put(sphere(f"pep{n}", 0.35, (-1.2 + n * 0.6, 6 * PY + PY / 2 - 1.2, 6 * PZ + 11.2 + (n % 2) * 0.8), mat("pep", hexc("#c0352b"), 0.5)))
    cam = Cam()
    A(cam, t0, t1, cp(6, 14, 5, 3), tp(6, 7, 0), cp(6, 10, 7, -3), tp(6, 8, 0), lens=28, f0=14.0, f1=10.0, fs=3)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(77), "ding", 0.6)


@S(16, 79, 87, "My grandpa went up when I was six")
def s16(t0, t1):
    R = esc(t0, t1, k=2)
    G = grandpa(t0, t1, "smile"); stand(G, 8, -3)
    K = hero(t0, t1, "worried", scale=0.7); stand(K, 8, 3)
    G.pose(t0, rot=180); G.walk(t0, t1, P(8, -3), P(14, -3), rate=2.2) if False else None
    G.pose(t1, loc=P(11, -3))
    cam = Cam()
    A(cam, t0, t1, cp(7, 12, 4, 0), tp(8, 4.5, 0), cp(7, 16, 6, 2), tp(10, 5.5, -2), lens=28, f0=12.0, f1=18.0)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(84), "aww", 0.4)


@S(17, 87, 93, "He winked at me and said")
def s17(t0, t1):
    R = esc(t0, t1, k=1)
    G = grandpa(t0, t1, "smile"); stand(G, 8, 0)
    G.act(w(88), "lean", expr="wink"); G.face(w(90), "smile")
    cam = Cam()
    A(cam, t0, t1, cp(8, 13, 4, 3), tp(8, 5.2, 0), cp(8, 8, 5.5, -1.5), tp(8, 5.5, 0), lens=34, f0=13.0, f1=8.0, fs=2.8)
    done(cam); sfx(w(88), "pop", 0.5)


@S(18, 93, 97, "don't drop your toy: toy truck close-up")
def s18(t0, t1):
    R = esc(t0, t1, k=1)
    K = hero(t0, t1, "smile", scale=0.7); stand(K, 8, 0)
    tr = toy("toy1", (0.6, 8 * PY + PY / 2 - 0.8, 8 * PZ + 3.4), 0.9, _R[0])
    cam = Cam()
    A(cam, t0, t1, cp(8, 9, 4.5, 2), tp(8, 3.4, 0.5), cp(8, 5, 5, 0.6), tp(8, 3.4, 0.6), lens=36, f0=9.0, f1=5.5, fs=2.6)
    done(cam); sfx(t0, "click", 0.5); sfx(w(95), "ding", 0.5)


@S(19, 97, 101, "I never understood that")
def s19(t0, t1):
    R = esc(t0, t1, k=1)
    E = hero(t0, t1, "confused"); stand(E, 8, 0)
    E.act(w(98), "shrug", expr="confused")
    cam = Cam()
    A(cam, t0, t1, cp(8, 12, 3, -3), tp(8, 5, 0), cp(8, 8, 5, 2), tp(8, 5.5, 0), lens=32, f0=12.0, f1=8.0, fs=3)
    done(cam); sfx(w(99), "click", 0.4)


@S(20, 101, 106, "Nobody can walk down: kid tries to step down, people gasp")
def s20(t0, t1):
    R = esc(t0, t1, k=1)
    E = hero(t0, t1, "worried"); stand(E, 8, 0, rot=0)
    E.pose(t0, legL=(30, 0)); E.act(w(103), "recoil", expr="shock")
    ks = crowd_up(8, t0, t1, [2, 3, 4], [-9, -5, 7], "shock")
    for k in ks:
        k.act(w(103), "shock", expr="gasp")
    cam = Cam()
    A(cam, t0, t1, cp(8, 15, 4, 5), tp(8, 5, 0), cp(8, 10, 5, -4), tp(8, 5, 0), lens=28, f0=15.0, f1=10.0)
    done(cam); sfx(w(103), "gasp", 0.7)


@S(21, 106, 113, "It's rude, and the mailman does it anyway")
def s21(t0, t1):
    R = esc(t0, t1, k=1)
    M = mailman(t0, t1, "smug"); ride(M)
    M.walk(t0, t1, P(10, 4), P(6, 4), rate=2.4)
    ks = crowd_up(8, t0, t1, [2, 3], [-8, -4], "side_l")
    cam = Cam()
    A(cam, t0, t1, cp(5, 12, 4, -6), tp(8, 4.5, 4), cp(5, 10, 5, 8), tp(7, 4.5, 4), lens=28, f0=14.0, f1=10.0)
    done(cam); sfx(t0, "footsteps", 0.6); sfx(w(110), "snort", 0.4)


@S(22, 113, 120, "Last week, it was Tarasik's grandma's turn: parade")
def s22(t0, t1):
    R = esc(t0, t1, k=2)
    G = grandma(t0, t1, "joy"); stand(G, 12, 0)
    G.act(w(115), "wave", expr="joy")
    ks = crowd_up(11, t0, t1, [2, 3, 4, 5], [-9, -5, 5, 9], "happy")
    for n, col in enumerate(["#e8574a", "#4aa5e8", "#f2c14e"]):
        put(balloon(f"pb{n}", (-4 + n * 4, 12 * PY + 3, 12 * PZ + 6), col, t0, t1, rise=10))
    cam = Cam()
    A(cam, t0, t1, cp(10, 16, 4, 6), tp(12, 5, 0), cp(10, 14, 6, -6), tp(12, 5, 0), lens=26, f0=16.0, f1=14.0)
    done(cam); sfx(t0, "cheer", 0.5); sfx(w(118), "confetti", 0.4)


@S(23, 120, 126, "I snuck up behind the parade")
def s23(t0, t1):
    R = esc(t0, t1, k=2)
    E = hero(t0, t1, "sus"); ride(E)
    E.walk(t0, t1, P(9, 8), P(12, 8), rate=2.0, face_dir=False); E.pose(t0, rot=180)
    ks = crowd_up(13, t0, t1, [2, 3, 4, 5], [-9, -5, 0, 4], "happy")
    for k in ks:
        k.pose(t0, rot=180)
    cam = Cam()
    A(cam, t0, t1, cp(9, 8, 4, 12), tp(11, 4.5, 4), cp(9, 12, 6, 4), tp(12, 5, 0), lens=28, f0=12.0, f1=14.0)
    done(cam); sfx(t0, "footsteps", 0.5)


@S(24, 126, 130, "The steps got faster: shaking, speed")
def s24(t0, t1):
    R = esc(t0, t1, k=5)
    E = hero(t0, t1, "terror"); stand(E, 8, 0)
    E.act(t0 + 0.2, "brace", expr="scream")
    cam = Cam()
    A(cam, t0, t1, cp(8, 8, 3, 8), tp(8, 5, 0), cp(8, 6, 4, -6), tp(8, 5, 0), lens=24, f0=8.0, f1=6.0, fs=3)
    cam.handheld(3.0); cam.crash(t0 + 0.3, 30, 42, 0.12)
    sfx(t0, "whoosh", 0.9); sfx(t0 + 0.4, "rise", 0.8)


@S(25, 130, 135, "Fog swallowed the whole crowd")
def s25(t0, t1):
    R = esc(t0, t1, k=3)
    ks = crowd_up(18, t0, t1, [2, 3, 4, 5, 6], [-10, -5, 0, 5, 10], "worried")
    Mf = mat("fogc", (1, 1, 1), 1.0, emit=(0.92, 0.95, 1.0), estr=1.0, alpha=0.8)
    f = plane("fog_in", 140, 100, (0, 17 * PY, 17 * PZ + 18), Mf, (90, 0, 0))
    f.location = (0, 12 * PY, 12 * PZ + 14); f.keyframe_insert("location", frame=F(t0))
    f.location = (0, 21 * PY, 21 * PZ + 14); f.keyframe_insert("location", frame=F(t1))
    cam = Cam()
    A(cam, t0, t1, cp(10, 12, 4, 0), tp(16, 5, 0), cp(10, 10, 5, 0), tp(18, 5, 0), lens=26, f0=36.0, f1=40.0, fs=3.5)
    done(cam); sfx(t0, "wind", 0.7); sfx(w(133), "crowd", 0.4)


@S(26, 135, 144, "Then the steps flattened and slipped underneath the floor")
def s26(t0, t1):
    world((0.8, 0.85, 0.92), 0.9)
    c = collection("FLAT")
    Mt = mat("st_tread", hexc("#7b8394"), 0.5)
    for n in range(8):
        b = box(f"fl{n}", (WID, PY, 0.6), (0, n * PY, 0), Mt, 0.03, coll=c)
        b.keyframe_insert("location", frame=F(t0))
        b.location = (0, n * PY, 0 - (n * 0.0))
        b.location = (0, n * PY - 18, 0)
        b.keyframe_insert("location", frame=F(w(141)))
    box("tfloor", (WID + 10, 40, 0.8), (0, 56, -0.1), mat("top_floor", hexc("#e8e4d8"), 0.6), 0.05, coll=c)
    box("tfloor2", (WID + 10, 20, 0.8), (0, 6, -0.45), mat("top_floor", hexc("#e8e4d8"), 0.6), 0.05, coll=c)
    Mf = mat("fogc", (1, 1, 1), 1.0, emit=(0.92, 0.95, 1.0), estr=1.0, alpha=0.5)
    plane("pf0", 160, 90, (0, 90, 25), Mf, (90, 0, 0)); plane("pf1", 160, 90, (0, 130, 25), Mf, (90, 0, 0))
    ks = []
    for n in range(5):
        k = townie(n + 2, t0, t1, "gasp"); k.pose(t0, loc=(-8 + n * 4, 28 + (n % 2) * 4, 0.4), rot=0); ks.append(k)
    light("fl_key", "AREA", (0, -10, 25), 12000, (1.0, 0.95, 0.9), 14, target=(0, 20, 0))
    cam = Cam()
    A(cam, t0, t1, (0, -16, 9), (0, 18, 1), (0, -6, 11), (0, 28, 1), lens=24, f0=26.0, f1=34.0)
    done(cam); sfx(t0, "rope", 0.6); sfx(w(139), "whoosh", 0.7); sfx(w(141), "thud", 0.7)


@S(27, 144, 146, "Grandma disappeared")
def s27(t0, t1):
    world((0.8, 0.85, 0.92), 0.9)
    c = collection("FLAT2")
    box("tfloor", (WID + 10, 40, 0.8), (0, 20, -0.4), mat("top_floor", hexc("#e8e4d8"), 0.6), 0.05, coll=c)
    box("hole", (7, 7, 0.5), (0, 8, 0.02), mat("hole", (0, 0, 0), 1.0), 0, coll=c)
    G = grandma(t0, t1, "gasp"); G.pose(t0, loc=(0, 8, 0.4), rot=0)
    G.pose(w(145), loc=(0, 8, 0.4)); G.pose(t1, loc=(0, 8, -9), armL=(160, 30), armR=(160, 30))
    light("fl_key", "AREA", (0, -10, 25), 12000, (1.0, 0.95, 0.9), 14, target=(0, 8, 0))
    cam = Cam()
    A(cam, t0, t1, (0, -8, 8), (0, 8, 3), (0, -2, 12), (0, 8, 0), lens=30, f0=16.0, f1=14.0, fs=3)
    done(cam); sfx(t0, "poof", 0.6); sfx(w(145), "whoosh", 0.7)


@S(28, 146, 151, "So I jumped after her")
def s28(t0, t1):
    world((0.8, 0.85, 0.92), 0.9)
    c = collection("FLAT3")
    box("tfloor", (WID + 10, 40, 0.8), (0, 20, -0.4), mat("top_floor", hexc("#e8e4d8"), 0.6), 0.05, coll=c)
    box("hole", (7, 7, 0.5), (0, 8, 0.02), mat("hole", (0, 0, 0), 1.0), 0, coll=c)
    E = hero(t0, t1, "determined"); E.pose(t0, loc=(0, -2, 0.4), rot=0)
    E.act(t0 + 0.3, "cheer", expr="scream")
    E.pose(w(148), loc=(0, 3, 0.4)); E.pose(w(149), loc=(0, 8, 3.0)); E.pose(t1, loc=(0, 8, -12), armL=(150, 30), armR=(150, 30))
    light("fl_key", "AREA", (0, -10, 25), 12000, (1.0, 0.95, 0.9), 14, target=(0, 8, 0))
    cam = Cam()
    A(cam, t0, t1, (-8, -10, 6), (0, 4, 2), (-2, 0, 10), (0, 8, -2), lens=26, f0=14.0, f1=10.0)
    done(cam); sfx(w(148), "boing", 0.7); sfx(w(149), "whoosh", 0.8)


@S(29, 151, 154, "Darkness, cold wind")
def s29(t0, t1):
    R = esc(t0, t1, k=2, sg=-1, a=-8, b=26, houses=False, dark=True)
    E = hero(t0, t1, "scared"); ride(E); E.pose(0.0, loc=P(6, 0, sg=-1), rot=0)
    cam = Cam()
    A(cam, t0, t1, cpd(6, 10, 6, 0), tpd(8, 0, 0), cpd(6, 8, 9, 0), tpd(10, 0, 0), lens=24, f0=10.0, f1=10.0, fs=3)
    done(cam, 1.6); sfx(t0, "wind", 0.9); sfx(t0, "rise", 0.4)


@S(30, 154, 158, "We were riding down")
def s30(t0, t1):
    R = esc(t0, t1, k=2, sg=-1, a=-8, b=26, houses=False, dark=True)
    E = hero(t0, t1, "worried"); ride(E); E.pose(0.0, loc=P(3, -3, sg=-1), rot=0)
    G = grandma(t0, t1, "smile"); ride(G); G.pose(0.0, loc=P(3, 3, sg=-1), rot=0)
    cam = Cam()
    A(cam, t0, t1, cpd(3, 9, 3, 0), tpd(3, 4, 0), cpd(3, 6, 4, 3), tpd(3, 4.5, 0), lens=28, f0=9.0, f1=7.0, fs=3)
    done(cam, 1.2); sfx(t0, "wind", 0.7)


def old_crowd(t0, t1, sg=-1, mode="smile"):
    out = []
    for n in range(14):
        i = 2 + (n // 3) * 1.4
        x = -10 + (n % 3) * 8 + random.uniform(-1.2, 1.2)
        o = oldie(n, t0, t1, mode); ride(o)
        o.pose(0.0, loc=P(i, x, sg=sg), rot=0, legL=(80, 3), legR=(80, -3), armL=(30, -5), armR=(30, 5))
        out.append(o)
    return out


@S(31, 158, 167, "Thousands of old people sat quietly on the steps")
def s31(t0, t1):
    R = esc(t0, t1, k=2, sg=-1, a=-8, b=26, houses=False, dark=True)
    ks = old_crowd(t0, t1)
    cam = Cam()
    A(cam, t0, t1, cpd(2, 10, 10, -18), tpd(5, 0, 0), cpd(2, 8, 14, 14), tpd(5, 0, 0), lens=24, f0=22.0, f1=22.0, fs=3.2)
    done(cam); sfx(t0, "crowd", 0.5); sfx(t0, "wind", 0.4)


@S(32, 167, 172, "going back toward the bottom: reveal")
def s32(t0, t1):
    R = esc(t0, t1, k=2, sg=-1, a=-8, b=26, houses=False, dark=True)
    ks = old_crowd(t0, t1)
    cam = Cam()
    A(cam, t0, t1, cpd(0, 14, 26, 0), tpd(8, 0, 0), cpd(0, 20, 40, 0), tpd(14, 0, 0), lens=22, f0=30.0, f1=40.0, fs=4)
    done(cam); sfx(t0, "rise", 0.6)


@S(33, 172, 178, "They were laughing, talking, holding hands")
def s33(t0, t1):
    R = esc(t0, t1, k=1, sg=-1, a=-8, b=26, houses=False, dark=True)
    A1, A2 = oldie(1, t0, t1, "joy"), oldie(2, t0, t1, "joy")
    for o, x in ((A1, -1.6), (A2, 1.6)):
        ride(o); o.pose(0.0, loc=P(4, x, sg=-1), rot=0, legL=(80, 3), legR=(80, -3))
    A1.pose(0.0, armR=(40, -25)); A2.pose(0.0, armL=(40, -25))
    laugh(A1, t0, t1, rate=3, belly=False); laugh(A2, t0, t1, rate=3.4, belly=False)
    cam = Cam()
    A(cam, t0, t1, cpd(4, 10, 3, -5), tpd(4, 4.5, 0), cpd(4, 7, 3, 4), tpd(4, 4.5, 0), lens=30, f0=10.0, f1=8.0, fs=2.8)
    done(cam); sfx(t0, "kids_laugh", 0.4); sfx(t0, "chat", 0.4)


@S(34, 178, 183, "Grandpa spotted me and smiled")
def s34(t0, t1):
    R = esc(t0, t1, k=1, sg=-1, a=-8, b=26, houses=False, dark=True)
    G = grandpa(t0, t1, "smile"); ride(G); G.pose(0.0, loc=P(4, 0, sg=-1), rot=0, legL=(80, 3), legR=(80, -3))
    G.act(w(180), "wave", expr="happy")
    cam = Cam()
    A(cam, t0, t1, cpd(4, 11, 4, 5), tpd(4, 5.2, 0), cpd(4, 6, 4, 1.5), tpd(4, 5.2, 0), lens=34, f0=11.0, f1=6.0, fs=2.6)
    done(cam); sfx(w(180), "ding", 0.5)


@S(35, 183, 190, "You dropped your toy, buddy, he said")
def s35(t0, t1):
    R = esc(t0, t1, k=1, sg=-1, a=-8, b=26, houses=False, dark=True)
    G = grandpa(t0, t1, "smile"); ride(G); G.pose(0.0, loc=P(4, 0, sg=-1), rot=0, legL=(80, 3), legR=(80, -3))
    G.talk(t0, t1)
    cam = Cam()
    A(cam, t0, t1, cpd(4, 9, 4, -4), tpd(4, 5.2, 0), cpd(4, 6, 4, 2), tpd(4, 5.2, 0), lens=36, f0=9.0, f1=6.0, fs=2.5)
    done(cam)


@S(36, 190, 194, "Not yet, I answered: gripping the toy")
def s36(t0, t1):
    R = esc(t0, t1, k=1, sg=-1, a=-8, b=26, houses=False, dark=True)
    K = hero(t0, t1, "determined", scale=1.0); ride(K); K.pose(0.0, loc=P(4, 0, sg=-1), rot=0, legL=(80, 3), legR=(80, -3), armL=(60, -20), armR=(60, -20))
    toy("toy2", (0.5, 4 * PY + PY / 2 - 0.8, -4 * PZ + 3.2), 0.8, _R[0])
    K.act(w(192), "shake", expr="determined") if False else None
    cam = Cam()
    A(cam, t0, t1, cpd(4, 9, 3, 3), tpd(4, 3.5, 0.4), cpd(4, 5.5, 3.5, 0.8), tpd(4, 3.5, 0.4), lens=36, f0=9.0, f1=5.5, fs=2.5)
    done(cam); sfx(t0, "click", 0.5)


@S(37, 194, 196, "You will: grandpa grin")
def s37(t0, t1):
    R = esc(t0, t1, k=1, sg=-1, a=-8, b=26, houses=False, dark=True)
    G = grandpa(t0, t1, "grin"); ride(G); G.pose(0.0, loc=P(4, 0, sg=-1), rot=0, legL=(80, 3), legR=(80, -3))
    cam = Cam()
    A(cam, t0, t1, cpd(4, 6, 3, 0), tpd(4, 5.2, 0), cpd(4, 4.5, 3.2, 0), tpd(4, 5.2, 0), lens=40, f0=6.0, f1=4.5, fs=2.4)
    done(cam); sfx(t0, "rise", 0.4)


@S(38, 196, 208, "My toy truck slipped from my pocket and tumbled into the dark")
def s38(t0, t1):
    R = esc(t0, t1, k=2, sg=-1, a=-8, b=26, houses=False, dark=True)
    K = hero(t0, t1, "gasp"); ride(K); K.pose(0.0, loc=P(4, -4, sg=-1), rot=0, legL=(80, 3), legR=(80, -3))
    tr = toy("toy3", (-3.2, 4 * PY + PY / 2 - 1.0, -4 * PZ + 3.0))
    for t, p in ((w(199), (-3.2, 4 * PY + PY / 2 - 1.0, -4 * PZ + 3.0)), (w(202), (-3.2, 4 * PY + PY / 2 + 8, -4 * PZ - 6)), (t1, (-3.0, 4 * PY + PY / 2 + 40, -4 * PZ - 60))):
        tr.location = p; tr.keyframe_insert("location", frame=F(t))
    for ax in range(3):
        noise(tr, "rotation_euler", ax, 2.0, 4)
    K.act(w(203), "reach", expr="shock")
    cam = Cam()
    A(cam, t0, t1, cpd(4, 10, 3, -8), tpd(4, 4, -4), cpd(4, 8, 4, -6), tpd(8, -2, -4), lens=26, f0=9.0, f1=20.0, fs=3)
    done(cam); sfx(w(199), "pop", 0.5); sfx(w(203), "whoosh", 0.7); sfx(w(206), "gasp", 0.5)


@S(39, 208, 213, "Then, he pointed far below")
def s39(t0, t1):
    R = esc(t0, t1, k=1, sg=-1, a=-8, b=26, houses=False, dark=True)
    G = grandpa(t0, t1, "smile"); ride(G); G.pose(0.0, loc=P(4, 0, sg=-1), rot=0, legL=(80, 3), legR=(80, -3))
    G.act(w(210), "point", expr="smile")
    cam = Cam()
    A(cam, t0, t1, cpd(4, 9, 3, -6), tpd(4, 5, 0), cpd(4, 6, 4, -2), tpd(9, -4, 0), lens=30, f0=9.0, f1=20.0, fs=3)
    done(cam); sfx(w(210), "whoosh", 0.5)


@S(40, 213, 222, "At the bottom, a baby cried on step one")
def s40(t0, t1):
    dark_bottom()
    b = chars.Char("BabyS", skin="#f5d6b8", shirt="#ffd1e8", pants="#ffd1e8", hair="bald", face="kid", scale=0.5)
    b = story._live(b, t0, t1, "cry"); b.pose(t0, loc=(0, 0, 0.3), rot=0, legL=(80, 3), legR=(80, -3))
    b.talk(w(217), t1, open_m="scream", wide_m="scream")
    cam = Cam()
    A(cam, t0, t1, (0, -26, 12), (0, 0, 3), (0, -9, 5), (0, 0, 3), lens=30, f0=26.0, f1=9.0, fs=3)
    done(cam); sfx(t0, "wind", 0.4); sfx(w(218), "aww", 0.7)


@S(41, 222, 229, "Everyone down here sighed. We're nearly home.")
def s41(t0, t1):
    R = esc(t0, t1, k=1, sg=-1, a=-8, b=26, houses=False, dark=True)
    ks = old_crowd(t0, t1, mode="relief")
    for o in ks[:5]:
        o.act(w(225), "slump", expr="relief")
    cam = Cam()
    A(cam, t0, t1, cpd(2, 10, 10, -14), tpd(5, 0, 0), cpd(2, 8, 10, 12), tpd(5, 0, 0), lens=24, f0=22.0, f1=22.0, fs=3.2)
    done(cam); sfx(t0, "aww", 0.6); sfx(w(226), "sparkle", 0.4)


@S(42, 229, 236, "I woke up on my own step")
def s42(t0, t1):
    world((0.9, 0.9, 1.0), 0.6)
    c = collection("BEDW")
    box("bd_floor", (40, 40, 0.4), (0, 0, -0.2), mat("bd_floor", hexc("#b88a5a"), 0.6), 0, coll=c)
    box("bd_back", (40, 0.5, 16), (0, 10, 8), mat("bd_wall", hexc("#c4d0e8"), 0.85), 0, coll=c)
    box("bd_bed", (9, 12, 1.8), (0, 4, 1.0), mat("bd_bedm", hexc("#e8e4f0"), 0.9), 0.15, coll=c)
    box("bd_blank", (9.1, 8, 0.7), (0, 1.5, 2.1), mat("bd_blanket", hexc("#5a7ad6"), 0.9), 0.2, coll=c)
    box("bd_pillow", (4.2, 2.4, 1.0), (0, 8.5, 2.3), mat("bd_pillow", hexc("#ffffff"), 0.9), 0.3, coll=c)
    sign("bd_step", "STEP 4112", 6, 1.8, (0, 9.6, 12), "-Y", fg="#ffffff", bg="#2a3f9a", emit=0.5, coll=c)
    light("bd_key", "AREA", (0, -6, 12), 5000, (1.0, 0.97, 0.92), 10, coll=c, target=(0, 6, 3))
    light("bd_fill", "AREA", (-10, -4, 6), 1500, (0.9, 0.95, 1.0), 6, coll=c, target=(0, 6, 3))
    E = hero(t0, t1, "yawn"); E.pose(t0, loc=(0, 6.5, 2.6), rot=0, legL=(10, 3), legR=(10, -3), torso=(0, 70, 0))
    E.pose(w(231), torso=(0, 70, 0)); E.pose(w(233), torso=(0, -5, 0), armL=(120, 20), armR=(120, 20)); E.face(w(232), "joy")
    cam = Cam()
    A(cam, t0, t1, (5, -6, 9), (0, 6, 5.5), (2, -2, 8), (0, 6.5, 6.0), lens=28, f0=14.0, f1=9.0, fs=3)
    done(cam); sfx(t0, "crickets", 0.3); sfx(w(231), "pop", 0.5); sfx(w(234), "ding", 0.6)


def living(t0, t1, baby_vis=True):
    locs.living_room()
    M = story._live(chars.Char("MomL", skin="#f2dbc6", shirt="#e8788a", pants="#4a4a6a", hair="bun", hair_color="#6a3f26",
                               face="girl", sleeves="long"), t0, t1, "joy")
    M.pose(t0, loc=(0, 6.2, 2.2), rot=0, legL=(80, 3), legR=(80, -3), armL=(70, -20), armR=(70, -20))
    return M


@S(43, 236, 243, "That morning, my baby sister was born")
def s43(t0, t1):
    M = living(t0, t1)
    b = chars.Char("Sis", skin="#f5d6b8", shirt="#ffd1e8", pants="#ffd1e8", hair="bald", face="kid", scale=0.4)
    b = story._live(b, t0, t1, "happy"); b.pose(t0, loc=(0.2, 3.9, 4.4), rot=0)
    E = hero(t0, t1, "joy"); E.pose(t0, loc=(-3.6, 3.6, 0.2), rot=20)
    E.act(w(238), "cheer", expr="joy")
    cam = Cam()
    A(cam, t0, t1, (5, -4, 7), (0, 5, 5.5), (1.5, -1, 7), (0, 5, 5.4), lens=28, f0=11.0, f1=7.0, fs=2.8)
    done(cam); sfx(t0, "aww", 0.6); sfx(w(240), "sparkle", 0.5)


@S(44, 243, 247, "She stared at me")
def s44(t0, t1):
    locs.living_room()
    b = chars.Char("Sis", skin="#f5d6b8", shirt="#ffd1e8", pants="#ffd1e8", hair="bald", face="kid", scale=0.7)
    b = story._live(b, t0, t1, "neutral"); b.pose(t0, loc=(0, 4.0, 2.2), rot=0, legL=(80, 3), legR=(80, -3))
    cam = Cam()
    A(cam, t0, t1, (0, -3, 5.6), (0, 4, 5.0), (0, 0.6, 5.2), (0, 4, 5.0), lens=40, f0=7.0, f1=4.6, fs=2.4)
    done(cam, 0.6); sfx(t0, "click", 0.4)


@S(45, 247, 255, "Then she giggled and opened her tiny hand")
def s45(t0, t1):
    locs.living_room()
    b = chars.Char("Sis", skin="#f5d6b8", shirt="#ffd1e8", pants="#ffd1e8", hair="bald", face="kid", scale=0.7)
    b = story._live(b, t0, t1, "joy"); b.pose(t0, loc=(0, 4.0, 2.2), rot=0, legL=(80, 3), legR=(80, -3), armL=(30, 0), armR=(30, 0))
    laugh(b, w(248), w(250), rate=5, belly=False)
    b.pose(w(251), armL=(90, 25)); b.pose(w(254), armL=(95, 28))
    cam = Cam()
    A(cam, t0, t1, (-2, -3.5, 5.0), (0, 4, 4.4), (-1.0, 0.0, 4.6), (-0.6, 3.4, 4.0), lens=40, f0=7.0, f1=3.6, fs=2.4)
    done(cam, 0.6); sfx(w(248), "kids_laugh", 0.5); sfx(w(251), "sparkle", 0.6)


@S(46, 255, None, "She was holding my toy: toy truck in her hand")
def s46(t0, t1):
    locs.living_room()
    box("hand", (0.9, 0.9, 0.9), (0.0, 1.5, 4.6), mat("hand_skin", hexc("#f5d6b8"), 0.6), 0.3)
    toy("toy_final", (0.0, 1.2, 5.0), 0.8)
    sparkle = sphere("glint", 0.15, (0.9, 0.8, 6.0), mat("glint", (1, 1, 0.8), 0.3, emit=(1, 1, 0.8), estr=6.0))
    cam = Cam()
    A(cam, t0, t1, (-1.5, -4.0, 6.0), (0, 1.3, 5.0), (-0.6, -1.0, 5.6), (0, 1.3, 5.0), lens=44, f0=5.0, f1=2.8, fs=2.2)
    done(cam, 0.6); sfx(t0, "ding", 0.7); sfx(t0 + 0.5, "sparkle", 0.7); sfx(t0 + 1.0, "aww", 0.6)
