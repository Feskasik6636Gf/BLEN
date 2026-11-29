"""story6: "In this town, every family has a giant thing in the basement." shots keyed to script word indices."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, random, re, os
from mathutils import Vector

V = Video(__file__)
story.bind(V)

TITAN = os.path.join(rbx.ASSETS, "fonts", "TitanOne-Regular.ttf")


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


def hero(t0, t1, expr="neutral", **kw):
    return eddie(t0, t1, expr, **kw)


def tarasik(t0, t1, expr="neutral", **kw):
    return story._live(chars.Char("Tarasik", skin="#d9b48f", shirt="#4fbf5a", pants="#2f3f6a", hair="messy",
                                  hair_color="#1d1714", face="kid", vneck="#8fe39a", **kw), t0, t1, expr)


def done(cam, hh=1.0):
    cam.handheld(hh)


def A(cam, t0, t1, p0, tg0, p1, tg1, lens=28, lens1=None, f0=None, f1=None, fs=3.5):
    cam.key(t0, p0, tg0, lens=lens, focus=f0, fstop=fs)
    cam.key(t1, p1, tg1, lens=lens1 or lens, focus=f1, fstop=fs, ease="EASE_IN_OUT")




def mom(t0, t1, expr="smile"):
    return story._live(chars.Char("Mom", skin="#f2dbc6", shirt="#e8788a", pants="#4a4a6a", hair="bun", hair_color="#6a3f26",
                                  face="girl", sleeves="long"), t0, t1, expr)


def dadc(t0, t1, expr="happy"):
    return story._live(chars.dad("Dad"), t0, t1, expr)


def dunell(t0, t1, expr="worried"):
    return story._live(chars.Char("Dunell", skin="#f2dcc8", shirt="#9a6ad6", pants="#6a5a8a", hair="bun", hair_color="#dcdcdc",
                                  face="girl", sleeves="long", extras=("glasses",)), t0, t1, expr)


def blob(name, loc, s=1.0, col="#6fc16f", sleepy=False, coll=None):
    r = empty(name, loc, None, coll)
    r.scale = (s, s, s)
    Mb = mat("blob_" + col[1:], hexc(col), 0.55)
    sphere(name + "_body", 2.0, (0, 0, 2.0), Mb, (1.25, 1.0, 0.95), parent=r, coll=coll, seg=20)
    for sx in (-1, 1):
        sphere(f"{name}_ear{sx}", 0.6, (sx * 1.7, 0.2, 3.7), Mb, parent=r, coll=coll, seg=10)
        sphere(f"{name}_foot{sx}", 0.7, (sx * 1.3, -0.8, 0.3), Mb, (1, 1.3, 0.6), parent=r, coll=coll, seg=10)
        sphere(f"{name}_eye{sx}", 0.42, (sx * 0.8, -1.7, 2.7), mat("blob_eye", hexc("#ffffff"), 0.3), (1, 0.5, 1.1) if not sleepy else (1, 0.5, 0.15), parent=r, coll=coll, seg=12)
        if not sleepy:
            sphere(f"{name}_pup{sx}", 0.2, (sx * 0.8, -1.95, 2.7), mat("blob_pup", hexc("#15151a"), 0.3), parent=r, coll=coll, seg=8)
    mouth = sphere(name + "_mouth", 0.8, (0, -1.85, 1.5), mat("blob_mouth", hexc("#2a0d12"), 0.4), (1.1, 0.3, 0.3), parent=r, coll=coll, seg=14)
    sphere(name + "_tongue", 0.45, (0, -1.95, 1.3), mat("blob_tongue", hexc("#e8607a"), 0.4), (1, 0.3, 0.5), parent=r, coll=coll, seg=8)
    noise(r, "scale", 2, 0.04 * s, 6)
    return r, mouth


def mouth_open(m, t0, t1, a=0.3, b=1.0):
    for t, v in ((t0, a), (t1, b)):
        m.scale = (1.1, 0.3, v)
        m.keyframe_insert("scale", frame=F(t))


def breathe_big(r, t0, t1, s, amp=0.04, per=1.6):
    t = t0
    k = 0
    while t <= t1 + per:
        v = s * (1 + amp * (1 if k % 2 == 0 else -1))
        r.scale = (v, v, v * (1 + amp * (1 if k % 2 == 0 else -1)))
        r.keyframe_insert("scale", frame=F(t))
        t += per / 2
        k += 1


def kitchen(night=False, vanish=None):
    world((0.05, 0.06, 0.15) if night else (0.9, 0.92, 1.0), 0.4 if night else 0.55)
    c = collection("KIT")
    box("k_floor", (30, 24, 0.4), (-7, 2, -0.2), planks("k_floor", "#b88a5a", "#a87a4e", "#5c3a27") if False else sets.planks("k_floor", "#b88a5a", "#a87a4e", "#5c3a27"), 0, coll=c)
    box("k_back", (46, 0.5, 18), (-2, 10, 9), mat("k_wall", hexc("#e8d6a8" if not night else "#4a4a7a"), 0.85), 0, coll=c)
    box("k_table", (7, 4, 0.5), (-6, 4, 3.4), mat("k_tbl", hexc("#a0703f"), 0.5), 0.05, coll=c)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f"k_tl{sx}{sy}", (0.4, 0.4, 3.2), (-6 + sx * 3, 4 + sy * 1.5, 1.6), mat("k_tl", hexc("#704a2a"), 0.5), 0.02, coll=c)
    box("k_fridge", (3.4, 3, 8), (-17, 8, 4), mat("k_fr", hexc("#d9dde6"), 0.35), 0.1, coll=c)
    box("k_win", (5, 0.3, 4), (-9, 9.6, 8), mat("k_winm", hexc("#bfe3ff" if not night else "#1a2a6a"), 0.3, emit=hexc("#bfe3ff" if not night else "#2a3a8a"), estr=1.5), 0.05, coll=c)
    # stairwell going down along +Y
    box("k_wallR", (0.6, 24, 14), (13, 12, -2), mat("k_dark", hexc("#1a1c24"), 0.8), 0, coll=c)
    box("k_wallL", (0.6, 24, 14), (7.5, 12, -2), mat("k_dark", hexc("#1a1c24"), 0.8), 0, coll=c)
    box("k_pit", (6, 0.5, 30), (10, 26, -8), mat("k_pit", (0, 0, 0), 1.0), 0, coll=c)
    for k in range(10):
        Ms = mat("k_step", hexc("#8a6a4a"), 0.6) if k != 3 else mat("k_step4", hexc("#c0352b"), 0.4, emit=hexc("#ff3a2a"), estr=2.0)
        box(f"k_st{k}", (4.4, 2.2, 0.6), (10, 1.0 + k * 2.2, -k * 1.5 - 0.3), Ms, 0.02, coll=c)
    light("k_key", "AREA", (-4, -10, 16), 5000 if not night else 1800, (1.0, 0.95, 0.85) if not night else (0.6, 0.65, 1.0), 10, coll=c, target=(-4, 5, 3))
    light("k_fill", "AREA", (-14, -6, 8), 1800, (0.9, 0.95, 1.0), 6, coll=c, target=(-4, 5, 3))
    light("k_pit", "POINT", (10, 14, -9), 1800, (0.4, 1.0, 0.5), 3.0, coll=c)
    light("k_st", "POINT", (10, 8, -2), 2500, (1.0, 0.9, 0.7), 3.0, coll=c)
    return c


def street_row(n=19, night=True, lit=True):
    world((0.04, 0.05, 0.16) if night else (0.5, 0.7, 1.0), 0.5 if night else 1.0)
    c = collection("ROW")
    box("sr_ground", (260, 100, 0.4), (0, 20, -0.2), mat("sr_grass", hexc("#2f5f3a" if night else "#5fb04a"), 0.9), 0, coll=c)
    box("sr_road", (260, 8, 0.1), (0, 8, 0.03), mat("sr_road", hexc("#3a3b44"), 0.8), 0, coll=c)
    cols = ["#e2725b", "#f2c14e", "#6fb3e0", "#9b8fd6", "#8fd18c", "#f59bb5"]
    for i in range(n):
        x = (i - n // 2) * 10
        col = cols[i % 6]
        box(f"sr_h{i}", (7, 7, 6), (x, 20, 3), mat("srh" + col, hexc(col), 0.7), 0.15, coll=c)
        box(f"sr_r{i}", (7.8, 7.8, 1.2), (x, 20, 6.6), mat("sr_roof", hexc("#7a3a2f"), 0.7), 0.2, coll=c)
        box(f"sr_w{i}", (1.6, 0.2, 1.6), (x + 1.5, 16.4, 3.6), mat("sr_win", hexc("#ffd27a"), 0.3, emit=hexc("#ffd27a"), estr=3.0 if lit else 0.0), 0.03, coll=c)
        box(f"sr_d{i}", (1.2, 0.2, 2.4), (x - 1.5, 16.4, 1.2), mat("sr_door", hexc("#4a2a18"), 0.6), 0.03, coll=c)
    light("sr_key", "AREA", (0, -20, 30), 40000, (0.7, 0.8, 1.0) if night else (1.0, 0.97, 0.9), 14, coll=c, target=(0, 18, 3))
    return c


def tunnel():
    world((0.1, 0.03, 0.04), 0.3)
    c = collection("TUN")
    Mf = mat("tun_flesh", hexc("#c46a6a"), 0.35, emit=hexc("#7a2a2a"), estr=0.5)
    box("t_floor", (14, 120, 0.8), (0, 50, -0.4), Mf, 0.2, coll=c)
    box("t_ceil", (14, 120, 0.8), (0, 50, 10.4), Mf, 0.2, coll=c)
    for sx in (-1, 1):
        box(f"t_wall{sx}", (0.8, 120, 11), (sx * 7, 50, 5), Mf, 0.2, coll=c)
        cyl(f"t_pipe{sx}", 0.6, 120, (sx * 4.5, 50, 9.0), mat("t_pipe", hexc("#8a9099"), 0.3, metal=0.7), 14, rot=(90, 0, 0), coll=c)
        for k in range(10):
            cyl(f"t_ring{sx}{k}", 0.85, 0.3, (sx * 4.5, 5 + k * 11, 9.0), mat("t_ring", hexc("#5a6068"), 0.4, metal=0.6), 14, rot=(90, 0, 0), coll=c)
    for k in range(8):
        light(f"t_l{k}", "POINT", (0, 4 + k * 14, 8), 900, (1.0, 0.55, 0.4), 1.5, coll=c)
    return c


def pipe(name, p0, p1, r=0.5, col="#8a9099", coll=None):
    v = Vector(p1) - Vector(p0)
    mid = (Vector(p0) + Vector(p1)) / 2
    e = v.to_track_quat("Z", "Y").to_euler()
    return cyl(name, r, v.length, tuple(mid), mat("pipe" + col[1:], hexc(col), 0.3, metal=0.7), 12,
               rot=(math.degrees(e.x), math.degrees(e.y), math.degrees(e.z)), coll=coll)


def big_room(sleepy=True, mouth_t=None):
    world((0.08, 0.03, 0.05), 0.3)
    c = collection("ROOM")
    box("br_floor", (200, 200, 1), (0, 60, -0.5), mat("br_floor", hexc("#5a2a30"), 0.5, emit=hexc("#401820"), estr=0.4), 0.2, coll=c)
    # ceiling town (upside down)
    box("br_ceil", (200, 200, 1), (0, 60, 50.5), mat("br_ceil", hexc("#4a2024"), 0.5), 0.1, coll=c)
    rnd = random.Random(8)
    cols = ["#e2725b", "#f2c14e", "#6fb3e0", "#9b8fd6", "#8fd18c", "#f59bb5"]
    for gy in range(5):
        for gx in range(19):
            x, y = (gx - 9) * 8.0, 20 + gy * 12
            col = cols[(gx + gy) % 6]
            h = rnd.uniform(4, 6)
            box(f"cl_h{gx}_{gy}", (5.5, 5.5, h), (x, y, 50 - h / 2), mat("clh" + col, hexc(col), 0.7), 0.12, coll=c)
            plane(f"cl_w{gx}_{gy}", 1.3, 1.3, (x + 1.0, y - 2.8, 50 - h / 2), mat("cl_win", hexc("#ffd27a"), 0.3, emit=hexc("#ffd27a"), estr=4.0), (90, 0, 0), coll=c)
    r, mouth = blob("giant", (0, 90, 0), 15.0, col="#5aa86a", sleepy=sleepy, coll=c)
    for i in range(19):
        a = (i / 19) * math.tau
        pipe(f"bp{i}", (math.cos(a) * 34, 62 + math.sin(a) * 18, 8 + (i % 4) * 7), (math.cos(a) * 12, 86 + math.sin(a) * 5, 30 + (i % 3) * 5), 0.55, coll=c)
    light("br_key", "AREA", (0, 5, 45), 30000, (1.0, 0.8, 0.7), 20, coll=c, target=(0, 80, 10))
    light("br_fill", "POINT", (0, 40, 14), 6000, (1.0, 0.5, 0.45), 6.0, coll=c)
    return c, r, mouth


# ================================================================== SHOTS
@S(1, 0, 3, "HOOK: night street of houses, windows glowing, camera pushes in")
def s01(t0, t1):
    street_row(19, True)
    cam = Cam()
    A(cam, t0, t1, (-30, -12, 5), (-18, 20, 4), (-10, -8, 5), (4, 20, 4), lens=24, f0=30.0, f1=24.0)
    done(cam); sfx(t0 + 0.05, "whoosh", 0.7); sfx(t0 + 1.0, "rise", 0.6)


@S(2, 3, 9, "every family has a giant thing: family in kitchen, floor rumbles")
def s02(t0, t1):
    kitchen()
    M = mom(t0, t1, "smile"); M.pose(t0, loc=(-9, 4.0, 0), rot=0)
    D = dadc(t0, t1, "happy"); D.pose(t0, loc=(-3, 5.5, 0), rot=0)
    K = hero(t0, t1, "happy"); K.pose(t0, loc=(-6, -1.0, 0), rot=0)
    M.act(w(5), "point", expr="smile"); D.act(w(6), "shrug", expr="happy")
    cam = Cam()
    A(cam, t0, t1, (-6, -22, 9), (-6, 5, 4.5), (-6, -14, 8), (-6, 5, 4.5), lens=26, f0=24.0, f1=16.0)
    cam.crash(w(7), 30, 42, 0.1)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(7), "thud", 0.7)


@S(3, 9, 13, "living in the basement: down the stairs, two glowing eyes")
def s03(t0, t1):
    kitchen(night=True)
    r, m = blob("bs", (10, 22.0, -13.5), 1.3)
    cam = Cam()
    A(cam, t0, t1, (10, -8, 8), (10, 14, -9), (10, 2, 2.5), (10, 20, -12), lens=26, f0=24.0, f1=22.0, fs=3)
    done(cam); sfx(t0, "wind", 0.5); sfx(w(11), "zombie", 0.5)


@S(4, 13, 17, "You must feed it every night: dad sets a giant bowl")
def s04(t0, t1):
    kitchen()
    D = dadc(t0, t1, "determined"); D.pose(t0, loc=(-3, 5.5, 0), rot=0, armL=(70, -10), armR=(70, 10))
    cyl("bowl", 1.6, 0.9, (-3, 3.8, 3.7), mat("bowl", hexc("#d03030"), 0.4), 20)
    M = mom(t0, t1, "smile"); M.pose(t0, loc=(-9, 4.0, 0), rot=0)
    cam = Cam()
    A(cam, t0, t1, (-6, -14, 8), (-5, 5, 4.5), (-4, -8, 7), (-4, 5, 4.5), lens=28, f0=18.0, f1=12.0)
    done(cam); sfx(t0, "place", 0.6); sfx(w(15), "clink", 0.5)


@S(5, 17, 21, "every night at 9: wall clock 9:00")
def s05(t0, t1):
    world((0.05, 0.06, 0.15), 0.5)
    sign("clock", "9:00", 5.0, 2.4, (0, 0, 0), "-Y", fg="#ff4a3d", bg="#0a0a12", emit=1.4)
    cam = Cam()
    A(cam, t0, t1, (0, -12, 0.2), (0, 0, 0), (0, -8.5, 0), (0, 0, 0), lens=30)
    done(cam, 0.8); sfx(t0, "click", 0.6); sfx(w(19), "alarm", 0.6)


@S(6, 21, 25, "Our thing eats broccoli: creature gobbles broccoli")
def s06(t0, t1):
    kitchen(night=True)
    r, m = blob("th", (-3, 4, 0), 1.6)
    for n in range(4):
        sphere(f"broc{n}", 0.7, (-3.6 + n * 0.5, -1.0 - n * 0.8, 2.8 + n * 0.6), mat("broc", hexc("#3f9a3a"), 0.8), seg=10)
    mouth_open(m, t0, t0 + 0.3, 0.3, 1.0); mouth_open(m, t0 + 0.9, t0 + 1.2, 1.0, 0.3)
    mouth_open(m, t0 + 1.6, t0 + 1.9, 0.3, 1.0); mouth_open(m, t0 + 2.4, t1, 1.0, 0.3)
    cam = Cam()
    A(cam, t0, t1, (-8, -12, 6), (-3, 4, 3.5), (-3, -8, 5), (-3, 4, 3.8), lens=28, f0=14.0, f1=10.0)
    done(cam); sfx(t0 + 0.3, "snort", 0.6); sfx(t0 + 1.2, "pop", 0.5); sfx(t0 + 2.0, "snort", 0.6)


@S(7, 25, 28, "old shoes")
def s07(t0, t1):
    kitchen(night=True)
    r, m = blob("th", (-3, 4, 0), 1.6)
    for n in range(3):
        box(f"shoe{n}", (1.6, 0.8, 0.7), (-4 + n * 1.4, -1.5 - n * 0.5, 0.5), mat("shoe", hexc("#6a4a3a"), 0.7), 0.15, rot=(0, 0, 20 * n))
    mouth_open(m, t0, t0 + 0.3, 0.3, 1.0); mouth_open(m, t0 + 0.8, t1, 1.0, 0.3)
    cam = Cam()
    A(cam, t0, t1, (-9, -10, 3), (-4, 0, 1.5), (-5, -6, 4), (-3, 4, 3), lens=30, f0=10.0, f1=9.0)
    done(cam); sfx(t0 + 0.3, "snort", 0.6); sfx(t0 + 0.9, "bonk", 0.4)


@S(8, 28, 31, "and dad's bad jokes: dad tells joke, creature groans")
def s08(t0, t1):
    kitchen(night=True)
    D = dadc(t0, t1, "grin"); D.pose(t0, loc=(-9, -2, 0), rot=-20)
    D.talk(t0, t1); D.act(w(30), "point", expr="grin")
    r, m = blob("th", (-3, 6, 0), 1.6, sleepy=True)
    cam = Cam()
    A(cam, t0, t1, (-10, -16, 7), (-6, 2, 4), (-6, -10, 6), (-6, 2, 4), lens=28, f0=18.0, f1=12.0)
    done(cam); sfx(t0, "chat", 0.4); sfx(w(30) + 0.3, "rimshot", 0.6); sfx(w(30) + 0.8, "zombie", 0.4)


@S(9, 31, 36, "It purrs when it's happy: hearts")
def s09(t0, t1):
    kitchen(night=True)
    r, m = blob("th", (-3, 4, 0), 1.7, col="#6fc16f")
    for n in range(6):
        h = sphere(f"hrt{n}", 0.4, (-3 + (n % 3 - 1) * 1.4, 3.2, 6.5), mat("hrt", hexc("#ff4a7a"), 0.3, emit=hexc("#ff4a7a"), estr=3.0))
        t = t0 + 0.4 + n * 0.5
        h.keyframe_insert("location", frame=F(t))
        h.location = (h.location[0], 3.2, 12.0); h.keyframe_insert("location", frame=F(t + 1.6))
        sets.set_obj_visible(h, t - 0.02, False); sets.set_obj_visible(h, t, True)
    cam = Cam()
    A(cam, t0, t1, (-8, -12, 6), (-3, 4, 4), (-2, -9, 5), (-3, 4, 4.5), lens=28, f0=14.0, f1=11.0)
    done(cam); sfx(t0, "aww", 0.6); sfx(t0 + 0.3, "sparkle", 0.5)


@S(10, 36, 41, "Tarasic's family feeds theirs pancakes")
def s10(t0, t1):
    kitchen()
    r, m = blob("th2", (-2, 7, 0), 2.6, col="#a67ad9")
    T = tarasik(t0, t1, "happy"); T.pose(t0, loc=(-8, -2, 0), rot=0, armL=(70, -10), armR=(70, 10))
    for n in range(5):
        cyl(f"pc{n}", 1.4, 0.3, (-8.2, -4.4, 3.0 + n * 0.32), mat("pcake", hexc("#e8b86a"), 0.5), 20)
    mouth_open(m, t0, t0 + 0.3, 0.3, 1.0); mouth_open(m, t0 + 1.2, t0 + 1.5, 1.0, 0.3); mouth_open(m, t0 + 2.4, t0 + 2.7, 0.3, 1.0)
    cam = Cam()
    A(cam, t0, t1, (-10, -16, 8), (-4, 3, 5), (-2, -12, 9), (-2, 4, 6), lens=26, f0=18.0, f1=14.0)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(t0 + 0.5, "snort", 0.6); sfx(t0 + 2.4, "pop", 0.5)


def bus(loc=(0, 20, 0)):
    c = collection("BUS")
    x, y, z = loc
    box("bus_b", (6, 24, 6), (x, y, z + 4), mat("bus_y", hexc("#f2c14e"), 0.4), 0.3, coll=c)
    for k in range(5):
        box(f"bus_w{k}", (0.2, 2.2, 1.8), (x - 3.05, y - 8 + k * 4, z + 5.4), mat("bus_win", hexc("#bfe3ff"), 0.2), 0.03, coll=c)
    for sy in (-7, 7):
        for sx in (-3, 3):
            cyl(f"bus_wh{sx}{sy}", 1.2, 0.8, (x + sx, y + sy, z + 1.2), mat("bus_tire", hexc("#15151a"), 0.6), 16, rot=(0, 90, 0), coll=c)
    return c


@S(11, 41, 48, "Theirs is the size of a bus: giant creature next to a school bus")
def s11(t0, t1):
    world((0.5, 0.7, 1.0), 1.0)
    box("g", (300, 300, 0.4), (0, 20, -0.2), mat("sr_grass", hexc("#5fb04a"), 0.9), 0)
    r, m = blob("th2", (-9, 24, 0), 6.0, col="#a67ad9")
    bus((11, 24, 0))
    light("bk", "AREA", (10, -30, 40), 30000, (1.0, 0.97, 0.9), 14, target=(0, 24, 6))
    cam = Cam()
    A(cam, t0, t1, (-30, -22, 6), (-9, 24, 8), (14, -26, 12), (0, 24, 8), lens=24, f0=50.0, f1=50.0, fs=4)
    done(cam); sfx(t0, "whoosh", 0.5); sfx(w(45), "boom", 0.6)


@S(12, 48, 55, "Ours is the size of a car: small creature next to a red car")
def s12(t0, t1):
    world((0.5, 0.7, 1.0), 1.0)
    box("g", (300, 300, 0.4), (0, 20, -0.2), mat("sr_grass", hexc("#5fb04a"), 0.9), 0)
    r, m = blob("th", (-4, 24, 0), 2.0, col="#6fc16f")
    box("car_b", (6, 12, 2.4), (9, 24, 1.8), mat("redcar", hexc("#d03030"), 0.3), 0.3)
    box("car_t", (5, 6, 1.8), (9, 24, 3.7), mat("redcar", hexc("#d03030"), 0.3), 0.3)
    for sx in (-2.6, 2.6):
        for sy in (-4, 4):
            cyl(f"cw{sx}{sy}", 0.9, 0.6, (9 + sx, 24 + sy, 0.9), mat("bus_tire", hexc("#15151a"), 0.6), 14, rot=(0, 90, 0))
    light("bk", "AREA", (10, -30, 40), 30000, (1.0, 0.97, 0.9), 14, target=(0, 24, 3))
    cam = Cam()
    A(cam, t0, t1, (-14, -14, 5), (0, 24, 3), (6, -12, 6), (2, 24, 3), lens=28, f0=36.0, f1=36.0)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(52), "click", 0.5)


@S(13, 55, 59, "because mom forgets Tuesdays: calendar, mom shrugs")
def s13(t0, t1):
    kitchen()
    sign("cal", "TUE", 3.6, 2.6, (-12, 9.6, 8), "-Y", fg="#d03030", bg="#f6f6f0", emit=0.4)
    M = mom(t0, t1, "worried"); M.pose(t0, loc=(-8, 3.0, 0), rot=0)
    M.act(w(57), "shrug", expr="worried")
    cam = Cam()
    A(cam, t0, t1, (-6, -12, 8), (-10, 6, 5), (-9, -8, 7), (-10, 6, 5.5), lens=30, f0=18.0, f1=11.0)
    done(cam); sfx(t0, "aww", 0.4); sfx(w(57), "ding", 0.4)


@S(14, 59, 65, "Mrs. Dunell once skipped a week: calendar with week crossed out")
def s14(t0, t1):
    kitchen()
    G = dunell(t0, t1, "gasp"); G.pose(t0, loc=(-7, 3.0, 0), rot=0)
    G.act(w(62), "hands_head", expr="gasp")
    sign("cal2", "WEEK\nSKIPPED", 5.0, 3.0, (-12, 9.6, 8), "-Y", fg="#ffffff", bg="#d03030", emit=0.6)
    cam = Cam()
    A(cam, t0, t1, (-6, -12, 8), (-9, 6, 5.5), (-9, -8, 7), (-9, 6, 6), lens=30, f0=18.0, f1=11.0)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(63), "buzzer", 0.5)


@S(15, 65, 68, "Her kitchen vanished: cutaway house, kitchen disappears into void")
def s15(t0, t1):
    world((0.05, 0.06, 0.15), 0.4)
    c = collection("VAN")
    box("ground", (200, 100, 0.4), (0, 20, -0.2), mat("sr_grass", hexc("#2f5f3a"), 0.9), 0)
    house = box("vh", (10, 8, 8), (0, 12, 4), mat("vh", hexc("#9b8fd6"), 0.7), 0.15)
    kit = box("vk", (5, 6, 5), (0, 8.4, 3.5), mat("vk", hexc("#ffe8b0"), 0.7, emit=hexc("#ffd27a"), estr=1.5), 0.1)
    sets.set_obj_visible(kit, t0 + 0.9, True); sets.set_obj_visible(kit, t0 + 1.0, False)
    box("vh2", (10.4, 0.2, 8.2), (0, 7.9, 4), mat("vh", hexc("#9b8fd6"), 0.7), 0)
    void = box("void", (5, 6, 5), (0, 8.4, 3.5), mat("voidb", (0, 0, 0), 1.0), 0)
    sets.set_obj_visible(void, t0 + 0.9, False); sets.set_obj_visible(void, t0 + 1.0, True)
    light("vk", "AREA", (0, -20, 25), 14000, (0.7, 0.8, 1.0), 10, target=(0, 10, 4))
    cam = Cam()
    A(cam, t0, t1, (-12, -14, 7), (0, 9, 4), (-5, -10, 6), (0, 9, 4), lens=28, f0=22.0, f1=18.0)
    done(cam); sfx(t0 + 0.9, "poof", 0.8); sfx(t0 + 1.0, "glitch", 0.7)


@S(16, 68, 73, "Dad says, never go lower: dad stern warning")
def s16(t0, t1):
    kitchen()
    D = dadc(t0, t1, "angry"); D.pose(t0, loc=(0, 3.5, 0), rot=0)
    D.talk(t0, t1); D.act(w(70), "point", expr="angry")
    cam = Cam()
    A(cam, t0, t1, (-3, -12, 7), (1, 4, 5.5), (0, -8, 6.5), (1, 4, 6), lens=32, f0=16.0, f1=11.0)
    done(cam); sfx(t0, "whoosh", 0.3); sfx(w(72), "boom", 0.4)


@S(17, 73, 77, "the fourth step: red glowing 4th step")
def s17(t0, t1):
    kitchen(night=True)
    sign("s4", "4", 1.6, 1.6, (10, 6.4, -4.1), "-Y", fg="#ffffff", bg="#c0352b", emit=1.5)
    cam = Cam()
    A(cam, t0, t1, (10, -6, 6), (10, 5, -2), (10, 2, 3), (10, 7.6, -4.5), lens=26, f0=12.0, f1=8.0)
    done(cam); sfx(t0, "rise", 0.5); sfx(w(76), "alarm", 0.4)


@S(18, 77, 83, "Last night, I counted the food: hero counts bowls at table")
def s18(t0, t1):
    kitchen(night=True)
    E = hero(t0, t1, "sus"); E.pose(t0, loc=(-6, 0.0, 0), rot=0, armL=(70, 0), armR=(70, 0))
    for n in range(5):
        cyl(f"cb{n}", 0.9, 0.5, (-9 + n * 1.5, 4, 3.9), mat("cbowl", hexc("#d03030"), 0.4), 16)
    E.act(w(81), "point", expr="sus")
    cam = Cam()
    A(cam, t0, t1, (-10, -12, 8), (-6, 3, 4.5), (-5, -8, 7), (-6, 3, 4.5), lens=28, f0=16.0, f1=11.0)
    done(cam); sfx(t0, "crickets", 0.4); sfx(w(80), "click", 0.5)


@S(19, 83, 90, "There were 19 houses on our street: tracking along the row")
def s19(t0, t1):
    street_row(19, True)
    sign("n19", "19", 5.0, 3.0, (0, 6, 16), "-Y", fg="#ffffff", bg="#2a3f9a", emit=1.2)
    cam = Cam()
    A(cam, t0, t1, (-50, -16, 6), (-30, 20, 4), (50, -16, 6), (30, 20, 4), lens=24, f0=34.0, f1=34.0)
    done(cam); sfx(t0, "whoosh", 0.5); sfx(w(85), "ding", 0.5)


@S(20, 90, 94, "19 dinners, 19 things")
def s20(t0, t1):
    street_row(19, True)
    for i in range(19):
        x = (i - 9) * 10
        cyl(f"dn{i}", 0.7, 0.4, (x, 12, 0.6), mat("dnbowl", hexc("#d03030"), 0.4), 14)
    cam = Cam()
    A(cam, t0, t1, (-28, -6, 4), (-10, 14, 1.5), (28, -6, 4), (10, 14, 1.5), lens=28, f0=14.0, f1=14.0)
    done(cam); sfx(t0, "click", 0.5); sfx(w(92), "click", 0.5)


@S(21, 94, 102, "But the purring came from only one place: hero listens, one window glows")
def s21(t0, t1):
    street_row(19, True)
    E = hero(t0, t1, "confused"); E.pose(t0, loc=(0, 4, 0), rot=0)
    E.act(w(96), "think", expr="confused"); E.pose(w(97), head=(15, 0, 12))
    box("pur", (2.0, 0.3, 2.0), (-8, 16.3, 3.6), mat("pur", hexc("#6fff9a"), 0.3, emit=hexc("#6fff9a"), estr=6.0), 0.05)
    cam = Cam()
    A(cam, t0, t1, (6, -10, 7), (0, 10, 3), (3, -3, 5.5), (-4, 14, 3.5), lens=28, f0=14.0, f1=10.0)
    done(cam); sfx(t0, "crickets", 0.5); sfx(w(99), "zombie", 0.5)


@S(22, 102, 108, "So I went down, past the fourth step: hero on the stairs")
def s22(t0, t1):
    kitchen(night=True)
    E = hero(t0, t1, "worried"); E.pose(t0, loc=(10, -1.0, 0), rot=180)
    for t, p in ((w(104), (10, 1.0, -0.3)), (w(106), (10, 5.4, -4.0)), (t1, (10, 9.8, -7.5))):
        E.pose(t, loc=p, rot=180)
    cam = Cam()
    A(cam, t0, t1, (10, -9, 9), (10, 6, -2), (10, -4, 8), (10, 9, -4), lens=26, f0=16.0, f1=12.0)
    done(cam); sfx(t0, "footsteps", 0.6); sfx(w(105), "wind", 0.4)


@S(23, 108, 114, "the fifth, the tenth: stairs pass by")
def s23(t0, t1):
    kitchen(night=True)
    E = hero(t0, t1, "scared"); E.pose(t0, loc=(10, 9.8, -7.5), rot=180)
    E.pose(t1, loc=(10, 18, -12.8), rot=180)
    sign("s10", "10", 1.6, 1.6, (10, 4, -8.2), "-Y", fg="#ffffff", bg="#2a3f9a", emit=1.2)
    cam = Cam()
    A(cam, t0, t1, (10, 3, -1), (10, 13, -8), (10, 10, -5), (10, 19, -12.5), lens=26, f0=10.0, f1=8.0)
    done(cam, 1.3); sfx(t0, "footsteps", 0.6); sfx(w(111), "click", 0.4); sfx(w(113), "click", 0.4)


@S(24, 114, 126, "The basement had no floor, just a tunnel of warm, wet walls")
def s24(t0, t1):
    tunnel()
    E = hero(t0, t1, "gasp"); E.pose(t0, loc=(0, 4, 0), rot=180)
    E.walk(t0, t1, (0, 4, 0), (0, 24, 0), rate=2.0, face_dir=False); E.pose(t0, rot=180)
    cam = Cam()
    A(cam, t0, t1, (0, -6, 6), (0, 20, 4), (0, 2, 5.5), (0, 40, 4), lens=22, f0=14.0, f1=20.0)
    done(cam, 1.3); sfx(t0, "wind", 0.6); sfx(w(120), "zombie", 0.5); sfx(w(123), "splat", 0.4)


@S(25, 126, 130, "I followed the pipes: camera follows the pipe")
def s25(t0, t1):
    tunnel()
    E = hero(t0, t1, "sus"); E.pose(t0, loc=(0, 20, 0), rot=180)
    E.walk(t0, t1, (0, 20, 0), (0, 34, 0), rate=2.2, face_dir=False); E.pose(t0, rot=180)
    cam = Cam()
    A(cam, t0, t1, (-1.5, 6, 7), (-4.5, 30, 9), (-1.5, 18, 7), (-4.5, 50, 9), lens=28, f0=14.0, f1=20.0)
    done(cam, 1.2); sfx(t0, "footsteps", 0.5); sfx(w(128), "click", 0.4)


@S(26, 130, 138, "Every house's pipe connected to a huge room: pipes converge")
def s26(t0, t1):
    c, r, m = big_room()
    cam = Cam()
    A(cam, t0, t1, (0, 0, 24), (0, 70, 20), (0, 20, 22), (0, 90, 26), lens=22, f0=50.0, f1=50.0, fs=4)
    done(cam); sfx(t0, "whoosh", 0.5); sfx(w(136), "rise", 0.6)


@S(27, 138, 144, "Inside, one enormous creature lay breathing")
def s27(t0, t1):
    c, r, m = big_room()
    breathe_big(r, t0, t1, 15.0)
    E = hero(t0, t1, "terror"); E.pose(t0, loc=(0, 40, 0), rot=0)
    cam = Cam()
    A(cam, t0, t1, (30, -20, 24), (0, 90, 25), (-10, -4, 22), (0, 90, 25), lens=20, f0=100.0, f1=100.0, fs=5)
    done(cam); sfx(t0, "zombie", 0.6); sfx(w(141), "wind", 0.5)


@S(28, 144, 147, "It stirred: eye opens")
def s28(t0, t1):
    c, r, m = big_room(sleepy=False)
    breathe_big(r, t0, t1, 15.0, 0.08, 1.0)
    cam = Cam()
    A(cam, t0, t1, (0, 10, 26), (0, 64, 38), (0, 30, 34), (0, 64, 38), lens=28, f0=40.0, f1=30.0, fs=3.5)
    done(cam); sfx(t0, "zombie", 0.8); sfx(t0 + 0.4, "boom", 0.7)


@S(29, 147, 151, "Then, I noticed the ceiling: hero looks up")
def s29(t0, t1):
    c, r, m = big_room()
    E = hero(t0, t1, "gasp"); E.pose(t0, loc=(0, 36, 0), rot=0, head=(0, 0, 0))
    E.pose(w(149), head=(0, -40, 0)); 
    cam = Cam()
    A(cam, t0, t1, (0, 22, 6), (0, 36, 5), (0, 26, 5), (0, 50, 40), lens=26, f0=14.0, f1=30.0)
    done(cam); sfx(t0, "gasp", 0.6)


@S(30, 151, 157, "It was lined with tiny windows: look up at the ceiling")
def s30(t0, t1):
    c, r, m = big_room()
    cam = Cam()
    A(cam, t0, t1, (0, 20, 4), (0, 55, 48), (0, 40, 6), (0, 62, 49), lens=22, f0=40.0, f1=28.0, fs=4)
    done(cam); sfx(t0, "rise", 0.6); sfx(w(155), "sparkle", 0.5)


@S(31, 157, 163, "Our windows. Our street. Our town.: zoom to the ceiling houses")
def s31(t0, t1):
    c, r, m = big_room()
    cam = Cam()
    A(cam, t0, t1, (0, 20, 30), (0, 40, 48), (-4, 28, 40), (-8, 34, 49), lens=28, lens1=40, f0=24.0, f1=10.0, fs=3)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(159), "ding", 0.5); sfx(w(161), "ding", 0.5)


@S(32, 163, 169, "We were not living on top of it: hero shocked")
def s32(t0, t1):
    c, r, m = big_room()
    E = hero(t0, t1, "terror"); E.pose(t0, loc=(0, 36, 0), rot=0)
    E.act(w(166), "shock", expr="terror")
    cam = Cam()
    A(cam, t0, t1, (0, 24, 6), (0, 36, 5), (0, 29, 5.5), (0, 36, 5.5), lens=34, f0=12.0, f1=7.0, fs=2.8)
    cam.crash(w(167), 30, 42, 0.12)
    done(cam); sfx(t0, "gasp", 0.6); sfx(w(167), "boom", 0.7)


@S(33, 169, 175, "We were inside it: huge pull back")
def s33(t0, t1):
    c, r, m = big_room()
    breathe_big(r, t0, t1, 15.0)
    E = hero(t0, t1, "terror"); E.pose(t0, loc=(0, 36, 0), rot=0)
    cam = Cam()
    A(cam, t0, t1, (0, 28, 5), (0, 36, 5), (0, -30, 40), (0, 60, 24), lens=22, f0=10.0, f1=60.0, fs=4)
    done(cam); sfx(t0, "rise", 0.8); sfx(w(172), "zombie", 0.6)


@S(34, 175, None, "And its mouth was opening")
def s34(t0, t1):
    c, r, m = big_room(sleepy=False)
    mouth_open(m, t0, t0 + 0.3, 0.3, 0.3); mouth_open(m, t1 - 0.5, t1, 0.3, 2.6)
    E = hero(t0, t1, "panic"); E.pose(t0, loc=(0, 36, 0), rot=0)
    E.act(t0 + 0.2, "brace", expr="scream")
    cam = Cam()
    A(cam, t0, t1, (0, 10, 12), (0, 62, 22), (0, 30, 14), (0, 62, 24), lens=26, f0=50.0, f1=35.0, fs=4)
    cam.handheld(2.0); cam.crash(t0 + 0.6, 30, 42, 0.1)
    sfx(t0, "zombie", 0.8); sfx(t0 + 0.6, "boom", 0.9); sfx(t1 - 0.4, "rise", 0.8)
