"""story4: "In this world, everyone has a health bar." shots keyed to script word indices."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, random, re, os
from mathutils import Vector

V = Video(__file__)
story.bind(V)

GREEN, YELLOW, RED = "#5cf0a8", "#f2c14e", "#ff4a3d"
TITAN = os.path.join(rbx.ASSETS, "fonts", "TitanOne-Regular.ttf")
_BARS = []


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


def _col(p):
    return GREEN if p > 50 else (YELLOW if p > 20 else RED)


def hbar(ch, states, z=7.3, s=1.0, label=True):
    """Floating health bar that follows `ch` and faces the camera. states = [(t, pct), ...] (linear between)."""
    n = ch.name + "_hb%d" % len(_BARS)
    piv = empty(n, (0, 0, 0), None, None)
    c1 = piv.constraints.new("COPY_LOCATION"); c1.target = ch.root
    piv.scale = (s, s, s)
    W_, H_ = 2.4, 0.42
    Mb = mat("hb_back", hexc("#101418"), 0.5)
    box(n + "_bk", (W_ + 0.16, 0.08, H_ + 0.16), (0, 0.03, z), Mb, 0.0, parent=piv)
    fills = {}
    for cname in (GREEN, YELLOW, RED):
        m = mat("hb_" + cname[1:], hexc(cname), 0.4, emit=hexc(cname), estr=0.9)
        fills[cname] = box(n + "_f" + cname[1:], (1.0, 0.1, H_), (0, 0, z), m, 0.0, parent=piv)
    labs = []
    for i, (t, p) in enumerate(states):
        f = max(0.001, p / 100.0)
        for cname, ob in fills.items():
            ob.scale = (f * W_, 1, 1)
            ob.location = (-W_ / 2 + f * W_ / 2, -0.03, z)
            ob.keyframe_insert("scale", frame=F(t)); ob.keyframe_insert("location", frame=F(t))
            for ch_ in ("scale", "location"):
                set_interp(ob, ch_, F(t), "LINEAR")
            if i > 0:
                sets.set_obj_visible(ob, t - 0.02, ob.get("_v", False) if False else (cname == _col(states[i - 1][1])))
            sets.set_obj_visible(ob, t, cname == _col(p))
        if label:
            txt = f"{int(round(p))}%"
            lb = sign(n + "_l%d" % i, txt, 1.6, 0.8, (0, -0.02, z + 0.8), "-Y", fg=_col(p), bg="#00000000", emit=1.2, parent=piv)
            sets.set_obj_visible(lb, max(0, t - 0.03), False)
            sets.set_obj_visible(lb, t, True)
            if i + 1 < len(states):
                sets.set_obj_visible(lb, states[i + 1][0], False)
    _BARS.append(piv)
    return piv


def bars_face(cam):
    for piv in _BARS:
        c = piv.constraints.new("TRACK_TO"); c.target = cam.ob
        c.track_axis = "TRACK_NEGATIVE_Y"; c.up_axis = "UP_Z"
    _BARS.clear()


def tarasik(t0, t1, expr="neutral", **kw):
    return story._live(chars.Char("Tarasik", skin="#d9b48f", shirt="#4fbf5a", pants="#2f3f6a", hair="messy",
                                  hair_color="#1d1714", face="kid", vneck="#8fe39a", **kw), t0, t1, expr)


def mom(t0, t1, expr="smile"):
    return story._live(chars.Char("Mom", skin="#f2dbc6", shirt="#e8788a", pants="#4a4a6a", hair="bun", hair_color="#6a3f26",
                                  face="girl", sleeves="long"), t0, t1, expr)


def hero(t0, t1, expr="neutral", **kw):
    return eddie(t0, t1, expr, **kw)


def street():
    return town_scene()


def room(night=False):
    world((0.04, 0.05, 0.16) if night else (0.85, 0.9, 1.0), 0.3 if night else 0.55)
    c = collection("ROOM")
    box("rm_floor", (40, 40, 0.4), (0, 0, -0.2), sets.planks("rm_floor", "#b88a5a", "#a87a4e", "#5c3a27"), 0, coll=c)
    box("rm_back", (40, 0.5, 16), (0, 10, 8), mat("rm_wall", hexc("#3a4a8a" if night else "#c4d0e8"), 0.85), 0, coll=c)
    box("rm_bed", (9, 12, 1.8), (-6, 4, 1.0), mat("rm_bedm", hexc("#e8e4f0"), 0.9), 0.15, coll=c)
    box("rm_blank", (9.1, 8, 0.7), (-6, 1.5, 2.1), mat("rm_blanket", hexc("#5a7ad6"), 0.9), 0.2, coll=c)
    box("rm_pillow", (4.2, 2.4, 1.0), (-6, 8.5, 2.3), mat("rm_pillow", hexc("#ffffff"), 0.9), 0.3, coll=c)
    box("rm_frame", (4.4, 0.4, 8.6), (6, 9.6, 4.3), mat("rm_frame", hexc("#5a3a22"), 0.5), 0.05, coll=c)
    pv = empty("rm_hinge", (4.0, 9.3, 0), None, c)
    box("rm_door", (3.8, 0.35, 8.2), (1.9, 0, 4.1), mat("rm_door", hexc("#b8312a"), 0.5), 0.05, parent=pv, coll=c)
    sphere("rm_knob", 0.22, (3.2, -0.3, 4.0), mat("rm_knob", hexc("#f2c14e"), 0.2, metal=0.8), parent=pv, coll=c)
    light("rm_key", "AREA", (0, -6, 12), 5000 if not night else 2500, (1.0, 0.97, 0.92) if not night else (0.6, 0.7, 1.0), 10, coll=c, target=(0, 6, 3))
    light("rm_fill", "AREA", (-10, -4, 6), 1500, (0.9, 0.95, 1.0), 6, coll=c, target=(0, 6, 3))
    return pv


def door(pv, t0, t1, a0=0, a1=-100):
    for t, a in ((t0, a0), (t1, a1)):
        pv.rotation_euler[2] = math.radians(a)
        pv.keyframe_insert("rotation_euler", index=2, frame=F(t))


def woods(dusk=True):
    world((0.45, 0.5, 0.75) if dusk else (0.55, 0.7, 0.95), 0.9)
    c = collection("WOODS")
    box("wd_ground", (400, 400, 0.4), (0, 0, -0.2), mat("wd_grass", hexc("#3f6f3a"), 0.9), 0, coll=c)
    rnd = random.Random(4)
    for i in range(60):
        x, y = rnd.uniform(-60, 60), rnd.uniform(-10, 70)
        if abs(x) < 9 and y < 24:
            continue
        cyl(f"wd_tr{i}", 0.6, 7, (x, y, 3.5), mat("wd_bark", hexc("#5a3a22"), 0.7), 10, coll=c)
        for k in range(3):
            sphere(f"wd_lf{i}_{k}", 3.0 - k * 0.6, (x, y, 7 + k * 1.8), mat("wd_pine", hexc("#1f5a35"), 0.8), (1, 1, 0.9), coll=c, seg=10)
    box("cb_walls", (12, 9, 7), (0, 26, 3.5), mat("cb_wood", hexc("#8a5a34"), 0.7), 0.1, coll=c)
    box("cb_roof", (13.4, 10, 1.4), (0, 26, 7.7), mat("cb_roof", hexc("#4a2a18"), 0.7), 0.2, coll=c, rot=(0, 0, 0))
    box("cb_door", (2.2, 0.3, 4.4), (0, 21.4, 2.2), mat("cb_door", hexc("#3a2414"), 0.6), 0.05, coll=c)
    box("cb_win", (2.4, 0.3, 2.2), (-3.6, 21.4, 4.0), mat("cb_glow", hexc("#ffd27a"), 0.3, emit=hexc("#ffd27a"), estr=4.0), 0.05, coll=c)
    light("wd_key", "AREA", (0, -8, 14), 12000, (1.0, 0.85, 0.7), 10, coll=c, target=(0, 18, 3))
    light("wd_fill", "AREA", (-10, -4, 8), 4000, (0.7, 0.8, 1.0), 6, coll=c, target=(0, 18, 3))
    return c


def front(cam, t0, t1, tgt, d0, d1, yaw=0, pitch=5, lens=30, yaw1=None, fstop=3):
    cam.push(t0, t1, tgt, d0, d1, yaw=yaw, pitch=pitch, lens=lens, yaw1=yaw1, fstop=fstop)


def done(cam):
    cam.handheld(1.0)
    bars_face(cam)


def folks(t0, t1, spots, bars=True, seed=0):
    out = []
    rnd = random.Random(seed)
    for i, (x, y) in enumerate(spots):
        k = townie(i + 2, t0, t1, rnd.choice(["neutral", "happy", "smile"]))
        k.pose(t0, loc=(x, y, 0), rot=rnd.uniform(-30, 30))
        if bars:
            p = rnd.choice([85, 70, 55, 95, 40, 100])
            hbar(k, [(t0, p), (t1, p)], z=7.4, label=False)
        out.append(k)
    return out


GRID = [(-7, -26), (-3, -33), (2, -27), (6, -34), (-10, -34), (9, -27)]
# ================================================================== SHOTS
@S(1, 0, 3, "HOOK: street, everybody has a bar, push in")
def s01(t0, t1):
    street(); ks = folks(t0, t1, GRID, seed=1)
    cam = Cam()
    cam.key(t0, (-1, -62, 9), (0, -30, 7.5), lens=24, focus=32.0, fstop=4)
    cam.key(t1, (0.5, -42, 8.5), (0, -30, 7.5), lens=28, focus=12.0, fstop=3, ease="EASE_IN_OUT")
    done(cam); sfx(t0 + 0.05, "whoosh", 0.7); sfx(t0 + 1.2, "rise", 0.6)


@S(2, 3, 12, "everyone has a health bar floating above their head: orbit")
def s02(t0, t1):
    street(); ks = folks(t0, t1, GRID, seed=2)
    cam = Cam()
    cam.key(t0, (-16, -44, 4.5), (-2, -30, 7.5), lens=26, focus=16.0, fstop=3.5)
    cam.key(t1, (14, -44, 6.5), (2, -30, 7.5), lens=26, focus=16.0, fstop=3.5, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "whoosh", 0.5); sfx(w(9), "ding", 0.5)


@S(3, 12, 16, "Fall off your bike?: kid tumbles, bar drops")
def s03(t0, t1):
    street(); k = townie(3, t0, t1, "happy")
    k.pose(t0, loc=(-6, -30, 0), rot=-90); k.pose(w(14), loc=(0, -30, 0), rot=-90)
    k.act(w(14), "recoil", expr="scream"); k.pose(t1, loc=(1.5, -30, -0.6), rot=-70, torso=(0, 40, 0), armL=(150, 30), armR=(150, 30))
    hbar(k, [(t0, 90), (w(14), 90), (w(15), 55), (t1, 50)])
    box("bike_f", (3.6, 0.3, 0.3), (0, -30.2, 1.0), mat("bike", hexc("#d9453a"), 0.4), 0.05, rot=(0, 0, 0))
    cam = Cam()
    front(cam, t0, t1, (0, -30, 4.0), 12, 8, yaw=0, pitch=4, lens=30)
    done(cam); sfx(w(14), "bonk", 0.9); sfx(w(14) + 0.1, "thud", 0.7)


@S(4, 16, 18, "It drops: bar close-up falling")
def s04(t0, t1):
    street(); k = townie(3, t0, t1, "cry")
    k.pose(t0, loc=(0, -30, 0), rot=0)
    hbar(k, [(t0, 55), (t1, 20)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 7.5), 12, 9.5, yaw=0, pitch=-2, lens=30)
    done(cam); sfx(t0 + 0.1, "buzzer", 0.6)


@S(5, 18, 20, "Eat pizza?: kid bites a pizza slice")
def s05(t0, t1):
    street(); k = townie(4, t0, t1, "happy")
    k.pose(t0, loc=(0, -30, 0), rot=0, armR=(100, 10))
    k.act(t0 + 0.4, "cheer", expr="joy")
    box("pizza", (1.6, 0.15, 1.6), (2.2, -31.0, 2.6), mat("pizza", hexc("#f2b04a"), 0.5), 0.2, rot=(0, 0, 45))
    hbar(k, [(t0, 30), (t1, 30)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 4.5), 10, 6, yaw=0, pitch=4, lens=30)
    done(cam); sfx(t0 + 0.5, "snort", 0.5)


@S(6, 20, 22, "It fills: bar fills up")
def s06(t0, t1):
    street(); k = townie(4, t0, t1, "joy")
    k.pose(t0, loc=(0, -30, 0), rot=0); laugh(k, t0, t1, rate=4, belly=False)
    hbar(k, [(t0, 30), (t1, 95)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 6.5), 12, 9.5, yaw=0, pitch=-2, lens=30)
    done(cam); sfx(t0, "rise", 0.7); sfx(t1 - 0.3, "ding", 0.7)


@S(7, 22, 28, "Nobody can see their own bar: narrator looks up, finds nothing")
def s07(t0, t1):
    street(); E = hero(t0, t1, "confused")
    E.pose(t0, loc=(0, -30, 0), rot=0, head=(0, 0, 0))
    E.pose(w(24), head=(0, -35, 0)); E.pose(w(26), head=(0, -35, 0), armL=(130, 20))
    E.act(w(26), "shrug", expr="confused")
    ks = folks(t0, t1, [(-8, -33), (7, -34)], seed=7)
    cam = Cam()
    front(cam, t0, t1, (0, -30, 5.5), 13, 8, yaw=0, pitch=2, lens=30, yaw1=-15)
    done(cam); sfx(t0, "whoosh", 0.4); sfx(w(26), "click", 0.5)


@S(8, 28, 33, "My bar has never moved: bars flicker around, his stays full (seen by others)")
def s08(t0, t1):
    street(); E = hero(t0, t1, "neutral")
    E.pose(t0, loc=(0, -30, 0), rot=0)
    hbar(E, [(t0, 100), (t1, 100)])
    ks = folks(t0, t1, [(-6, -33), (6, -34), (-9, -28)], seed=8)
    cam = Cam()
    cam.key(t0, (0, -48, 8), (0, -30, 7), lens=30, focus=16.0, fstop=3.5)
    cam.key(t1, (0.3, -41, 8), (0, -30, 7.2), lens=40, focus=11.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(w(31), "click", 0.6)


@S(9, 33, 40, "But my mom's bar is at 4%")
def s09(t0, t1):
    locs.living_room(); M = mom(t0, t1, "smile")
    M.pose(t0, loc=(0, 6.2, 2.2), rot=0, legL=(80, 3), legR=(80, -3), armL=(60, -10), armR=(60, 10), head=(0, 0, 0))
    hbar(M, [(t0, 4), (t1, 4)], z=6.6, s=1.0)
    cam = Cam()
    cam.key(t0, (3, -9, 9.0), (0, 6, 7.4), lens=28, focus=16.0, fstop=3.2)
    cam.key(t1, (-1.5, -6.5, 8.6), (0, 6, 7.4), lens=32, focus=12.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(t0 + 0.2, "whoosh", 0.5); sfx(w(38), "buzzer", 0.5)


@S(10, 40, 45, "I'm just tired, she says")
def s10(t0, t1):
    locs.living_room(); M = mom(t0, t1, "sleepy")
    M.pose(t0, loc=(0, 6.2, 2.2), rot=0, legL=(80, 3), legR=(80, -3), armL=(60, -10), armR=(60, 10))
    M.act(w(42), "slump", expr="yawn"); M.face(w(43), "smile")
    hbar(M, [(t0, 4), (t1, 4)], z=6.6)
    cam = Cam()
    cam.key(t0, (3, -9, 9.0), (0, 6, 7.4), lens=28, focus=16.0, fstop=3.2)
    cam.key(t1, (-1.5, -6.5, 8.6), (0, 6, 7.4), lens=32, focus=12.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(w(42), "aww", 0.4)


@S(11, 45, 49, "Tarasik's is at 20")
def s11(t0, t1):
    street(); T = tarasik(t0, t1, "bored")
    T.pose(t0, loc=(0, -30, 0), rot=0)
    hbar(T, [(t0, 20), (t1, 20)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 5.5), 13, 8, yaw=0, pitch=2, lens=30, yaw1=20)
    done(cam); sfx(t0, "whoosh", 0.5); sfx(w(47), "click", 0.5)


@S(12, 49, 54, "Grandma's was full last summer")
def s12(t0, t1):
    street(); G = grandma(t0, t1, "joy")
    G.pose(t0, loc=(0, -30, 0), rot=0); G.act(w(51), "cheer", expr="joy")
    hbar(G, [(t0, 100), (t1, 100)])
    cam = Cam()
    cam.key(t0, (8, -44, 5.0), (0, -30, 6.0), lens=26, focus=14.0, fstop=3.2)
    cam.key(t1, (-6, -42, 8.0), (0, -30, 6.5), lens=28, focus=12.0, fstop=3.2, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "sparkle", 0.5)


@S(13, 54, 58, "Now she's at 15")
def s13(t0, t1):
    street(); G = grandma(t0, t1, "sleepy")
    G.pose(t0, loc=(0, -30, 0), rot=0); G.act(w(55), "slump", expr="sleepy")
    hbar(G, [(t0, 100), (w(55), 100), (w(56), 15), (t1, 15)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 5.0), 12, 8, yaw=0, pitch=3, lens=30)
    done(cam); sfx(w(55), "buzzer", 0.6); sfx(w(55), "aww", 0.4)


@S(14, 58, 63, "Our whole street looks sleepy")
def s14(t0, t1):
    street(); ks = []
    spots = [(-9, -27), (-5, -33), (-1, -28), (3, -34), (7, -28), (10, -33)]
    for i, (x, y) in enumerate(spots):
        k = townie(i + 1, t0, t1, "sleepy"); k.pose(t0, loc=(x, y, 0), rot=15 * (i - 3)); k.act(t0 + 0.3 * i, "slump", expr="yawn")
        hbar(k, [(t0, 25), (t1, 12)], label=False); ks.append(k)
    cam = Cam()
    cam.key(t0, (-14, -50, 7), (-2, -30, 6), lens=26, focus=22.0, fstop=3.5)
    cam.key(t1, (12, -46, 8), (2, -30, 6.5), lens=26, focus=18.0, fstop=3.5, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "wind", 0.5); sfx(w(60), "aww", 0.4)


@S(15, 63, 70, "Then I locked myself in my room: door slam")
def s15(t0, t1):
    pv = room(); E = hero(t0, t1, "worried")
    E.walk(t0, w(66), (-1, 2, 0), (3.6, 8.0, 0), rate=2.6)
    door(pv, t0, w(67), -100, -100); door(pv, w(68), w(68) + 0.15, -100, 0)
    cam = Cam()
    cam.key(t0, (-8, -9, 8), (1, 6, 4.5), lens=26, focus=14.0, fstop=3.5)
    cam.key(t1, (7, -8, 7), (3.5, 9, 4.5), lens=30, focus=14.0, fstop=3.2, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "footsteps", 0.5); sfx(w(68) + 0.1, "door", 0.9); sfx(w(68) + 0.15, "boom", 0.5)


@S(16, 70, 73, "for three days: day cards")
def s16(t0, t1):
    world((0.12, 0.16, 0.45), 1.0)
    sign("dc", "3 DAYS", 4.4, 2.0, (0, 0, 0), "-Y", fg="#ffffff", bg="#2a3f9a", emit=0.9)
    for i in range(6):
        c = "#f2c14e" if i % 2 else "#f09ac2"
        sphere(f"dcd{i}", 0.5, (-6 + i * 2.4, 1.0, -3.4 + (i % 3) * 0.5), mat("dcdot" + c, hexc(c), 0.4, emit=hexc(c), estr=1.2))
    cam = Cam()
    cam.key(t0, (0.6, -15, 0.4), (0, 0, 0), lens=30)
    cam.key(t1, (-0.4, -10.5, -0.2), (0, 0, 0), lens=30, roll=-4, ease="EASE_OUT")
    cam.handheld(0.8); sfx(t0, "whoosh", 0.6); sfx(w(72), "click", 0.6)


@S(17, 73, 78, "Mom's bar climbed to 30")
def s17(t0, t1):
    locs.living_room(); M = mom(t0, t1, "happy")
    M.pose(t0, loc=(0, 6.2, 2.2), rot=0, legL=(80, 3), legR=(80, -3), armL=(60, -10), armR=(60, 10))
    M.act(w(75), "cheer", expr="happy")
    hbar(M, [(t0, 4), (w(77), 30), (t1, 30)], z=6.6, s=1.0)
    cam = Cam()
    cam.key(t0, (3, -9, 9.0), (0, 6, 7.4), lens=28, focus=16.0, fstop=3.2)
    cam.key(t1, (-1.5, -6.5, 8.6), (0, 6, 7.4), lens=32, focus=12.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(w(75), "rise", 0.7); sfx(w(77), "ding", 0.6)


@S(18, 78, 82, "I opened the door")
def s18(t0, t1):
    pv = room(); E = hero(t0, t1, "neutral")
    E.pose(t0, loc=(2.0, 6.5, 0), rot=0)
    door(pv, t0 + 0.3, t0 + 1.2, 0, -100)
    cam = Cam()
    cam.key(t0, (-1, -6, 6.5), (4, 9, 4.5), lens=30, focus=14.0, fstop=3)
    cam.key(t1, (3, -1, 6.0), (4, 9, 4.5), lens=40, focus=10.0, fstop=2.6, ease="EASE_IN_OUT")
    done(cam); sfx(t0 + 0.3, "door", 0.8)


@S(19, 82, 86, "It started falling again")
def s19(t0, t1):
    locs.living_room(); M = mom(t0, t1, "worried")
    M.pose(t0, loc=(0, 6.2, 2.2), rot=0, legL=(80, 3), legR=(80, -3), armL=(60, -10), armR=(60, 10))
    M.act(w(83), "slump", expr="sleepy")
    hbar(M, [(t0, 30), (w(83), 30), (t1, 12)], z=6.6, s=1.0)
    cam = Cam()
    cam.key(t0, (3, -9, 9.0), (0, 6, 7.4), lens=28, focus=16.0, fstop=3.2)
    cam.key(t1, (-1.5, -6.5, 8.6), (0, 6, 7.4), lens=32, focus=12.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(w(83), "buzzer", 0.6)


@S(20, 86, 90, "I told Tarasik")
def s20(t0, t1):
    street(); E = hero(t0, t1, "talk"); T = tarasik(t0, t1, "gasp")
    E.pose(t0, loc=(-2.4, -30, 0), rot=-20); T.pose(t0, loc=(2.4, -30, 0), rot=20)
    E.act(w(87), "point", expr="worried")
    hbar(T, [(t0, 20), (t1, 20)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 5.0), 11, 7, yaw=0, pitch=2, lens=32, yaw1=-10)
    done(cam); sfx(t0, "chat", 0.4)


@S(21, 90, 96, "and he held a stopwatch beside me")
def s21(t0, t1):
    street(); E = hero(t0, t1, "worried"); T = tarasik(t0, t1, "determined")
    E.pose(t0, loc=(-2.4, -30, 0), rot=-15); T.pose(t0, loc=(2.4, -30, 0), rot=15, armL=(80, 20))
    sw = sphere("stopw", 0.55, (1.0, -31.2, 4.0), mat("stopw", hexc("#e8e8ee"), 0.2, metal=0.6))
    box("stopw_btn", (0.2, 0.2, 0.3), (1.0, -31.2, 4.7), mat("stopb", hexc("#d03030"), 0.4), 0.02)
    hbar(T, [(t0, 20), (t1, 20)]); hbar(E, [(t0, 100), (t1, 100)])
    cam = Cam()
    cam.key(t0, (0, -42, 6), (0, -30, 5), lens=30, focus=12.0, fstop=3)
    cam.key(t1, (0.4, -35.5, 4.6), (1.0, -31, 4.0), lens=44, focus=5.0, fstop=2.2, ease="EASE_IN_OUT")
    done(cam); sfx(w(93), "click", 0.8); sfx(w(93), "clink", 0.5)


@S(22, 96, 102, "His bar dropped 5 every minute")
def s22(t0, t1):
    street(); T = tarasik(t0, t1, "sleepy")
    T.pose(t0, loc=(0, -30, 0), rot=0); T.act(w(99), "slump", expr="sleepy")
    hbar(T, [(t0, 20), (w(98), 20), (w(99), 15), (w(100), 15), (w(101), 10), (t1, 10)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 6.0), 12, 9, yaw=0, pitch=-2, lens=30)
    done(cam); sfx(t0, "click", 0.6); sfx(w(98), "buzzer", 0.5); sfx(w(100), "buzzer", 0.5)


@S(23, 102, 107, "Dude, he whispered. It's you.")
def s23(t0, t1):
    street(); E = hero(t0, t1, "terror"); T = tarasik(t0, t1, "worried")
    E.pose(t0, loc=(-2.4, -30, 0), rot=-20); T.pose(t0, loc=(2.4, -30, 0), rot=20)
    T.act(w(105), "point_l", expr="worried"); E.act(w(106), "shock", expr="terror")
    hbar(T, [(t0, 10), (t1, 10)])
    cam = Cam()
    cam.key(t0, (0, -42, 5.5), (-1, -30, 5), lens=30, focus=12.0, fstop=3)
    cam.key(t1, (-1.5, -36, 5.2), (-2.4, -30, 5.2), lens=46, focus=6.0, fstop=2.2, ease="EASE_IN")
    cam.crash(w(106), 30, 42, 0.1)
    done(cam); sfx(w(105), "gasp", 0.7); sfx(w(106), "boom", 0.6)


@S(24, 107, 112, "That night, I packed a bag")
def s24(t0, t1):
    pv = room(night=True); E = hero(t0, t1, "worried")
    door(pv, t0, t0 + 0.01, 0, 0)
    E.pose(t0, loc=(-3.0, 3.5, 2.7), rot=0, legL=(80, 3), legR=(80, -3), armL=(40, 0), armR=(40, 0))
    E.pose(w(110), head=(0, 25, 0))
    box("bag", (3.2, 1.6, 2.4), (-2.0, 1.2, 3.4), mat("bag", hexc("#d9453a"), 0.6), 0.25)
    cam = Cam()
    cam.key(t0, (8, -12, 11.0), (-3, 4, 5.0), lens=26, focus=20.0, fstop=3.5)
    cam.key(t1, (3, -8, 9.0), (-3, 3.5, 4.8), lens=30, focus=13.0, fstop=3, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "crickets", 0.5); sfx(w(110), "pack", 0.6)


@S(25, 112, 116, "Mom was asleep")
def s25(t0, t1):
    locs.living_room(); M = mom(t0, t1, "sleepy")
    M.pose(t0, loc=(0, 6.2, 2.4), rot=0, legL=(80, 3), legR=(80, -3), armL=(30, -10), armR=(30, 10), head=(20, 28, 14))
    M.face(t0, "sleepy")
    cam = Cam()
    cam.key(t0, (6, -6, 8.0), (0, 6, 5.5), lens=26, focus=14.0, fstop=3)
    cam.key(t1, (3, -3, 7.0), (0, 6, 5.5), lens=32, focus=10.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "crickets", 0.5)


@S(26, 116, 121, "Her bar glowing at 10%")
def s26(t0, t1):
    locs.living_room(); M = mom(t0, t1, "sleepy")
    M.pose(t0, loc=(0, 6.2, 2.4), rot=0, legL=(80, 3), legR=(80, -3), armL=(30, -10), armR=(30, 10), head=(20, 28, 14))
    hbar(M, [(t0, 10), (t1, 10)], z=6.6, s=1.0)
    cam = Cam()
    cam.key(t0, (3, -9, 9.0), (0, 6, 7.4), lens=28, focus=16.0, fstop=3.2)
    cam.key(t1, (-1.5, -6.5, 8.6), (0, 6, 7.4), lens=32, focus=12.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "rise", 0.5); sfx(w(119), "ding", 0.5)


@S(27, 121, 125, "I left a note")
def s27(t0, t1):
    locs.living_room()
    box("note_table", (6, 3, 0.35), (0, -6, 2.0), mat("nt_table", hexc("#a0703f"), 0.5), 0.05)
    sign("note1", "SORRY MOM", 2.2, 1.4, (0, -6, 2.4), "-Y", fg="#2a2a2a", bg="#f4ecd0", emit=0.3, rot_extra=0)
    cam = Cam()
    cam.key(t0, (4, -18, 6.0), (0, -6, 2.4), lens=30, focus=14.0, fstop=3)
    cam.key(t1, (0.5, -14.0, 3.8), (0, -6, 2.4), lens=30, focus=8.0, fstop=2.6, ease="EASE_IN_OUT")
    done(cam); sfx(w(122), "paper", 0.8); sfx(w(123), "place", 0.6)


@S(28, 125, 133, "I'm going to a place with no one: note close-up")
def s28(t0, t1):
    world((0.9, 0.88, 0.8), 0.9)
    sign("note2", "GOING TO A PLACE\nWITH NO ONE", 3.3, 2.1, (0, 0, 0), "-Y", fg="#2a2a2a", bg="#f4ecd0", emit=0.5)
    cam = Cam()
    cam.key(t0, (0.5, -11, 0.4), (0, 0, 0), lens=30)
    cam.key(t1, (-0.3, -8.2, -0.2), (0, 0, 0), lens=30, roll=-3, ease="EASE_OUT")
    cam.handheld(0.7); sfx(t0, "paper", 0.6)


@S(29, 133, 139, "I walked until the houses disappeared")
def s29(t0, t1):
    street(); E = hero(t0, t1, "sleepy", extras=("backpack:NEW",))
    E.walk(t0, t1, (-20, -30, 0), (60, -30, 0), rate=2.4)
    cam = Cam()
    cam.key(t0, (-34, -38, 6), (-10, -30, 5), lens=26, focus=26.0, fstop=3.5)
    cam.key(t1, (24, -38, 6), (46, -30, 5), lens=26, focus=24.0, fstop=3.5, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "footsteps", 0.7); sfx(w(137), "wind", 0.5)


@S(30, 139, 148, "Now I live in a cabin in the woods")
def s30(t0, t1):
    woods(); E = hero(t0, t1, "smile")
    E.pose(t0, loc=(0, 17, 0), rot=0)
    cam = Cam()
    cam.key(t0, (6, -12, 16), (0, 26, 4), lens=22, focus=40.0, fstop=4)
    cam.key(t1, (3, 2, 7), (0, 24, 4), lens=28, focus=22.0, fstop=3, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "wind", 0.5); sfx(t0, "crickets", 0.5)


@S(31, 148, 152, "Last week, Grandma's bar was 90")
def s31(t0, t1):
    street(); G = grandma(t0, t1, "joy")
    G.pose(t0, loc=(0, -30, 0), rot=0); G.act(w(150), "cheer", expr="joy")
    hbar(G, [(t0, 90), (t1, 90)])
    cam = Cam()
    front(cam, t0, t1, (0, -30, 5.5), 12, 8, yaw=0, pitch=3, lens=30, yaw1=-15)
    done(cam); sfx(t0, "sparkle", 0.5)


@S(32, 152, 157, "Mom's was full")
def s32(t0, t1):
    locs.living_room(); M = mom(t0, t1, "joy")
    M.pose(t0, loc=(0, 6.2, 2.2), rot=0, legL=(80, 3), legR=(80, -3), armL=(60, -10), armR=(60, 10))
    M.act(w(154), "cheer", expr="joy")
    hbar(M, [(t0, 100), (t1, 100)], z=6.6, s=1.0)
    cam = Cam()
    cam.key(t0, (3, -9, 9.0), (0, 6, 7.4), lens=28, focus=16.0, fstop=3.2)
    cam.key(t1, (-1.5, -6.5, 8.6), (0, 6, 7.4), lens=32, focus=12.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "sparkle", 0.5); sfx(w(155), "cheer", 0.5)


@S(33, 157, 162, "Everyone is fine without me: lonely wide shot")
def s33(t0, t1):
    woods(); E = hero(t0, t1, "sleepy")
    E.pose(t0, loc=(0, 16, 0), rot=0); E.act(t0 + 0.5, "slump", expr="sleepy")
    cam = Cam()
    cam.key(t0, (4, 6, 6), (0, 16, 5), lens=34, focus=10.0, fstop=3)
    cam.key(t1, (10, -30, 22), (0, 20, 3), lens=24, focus=48.0, fstop=4, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "wind", 0.6)


@S(34, 162, 168, "Yesterday, I found a lost puppy")
def s34(t0, t1):
    woods(); E = hero(t0, t1, "gasp")
    E.pose(t0, loc=(-3, 14, 0), rot=-30)
    d = W.dog("puppy", (3.5, 24, 0), color="#e8c08a")
    d.scale = (0.5, 0.5, 0.5)
    d.location = (3.5, 24, 0); d.keyframe_insert("location", frame=F(t0))
    d.location = (1.0, 17, 0); d.keyframe_insert("location", frame=F(w(166)))
    E.act(w(166), "point", expr="gasp")
    cam = Cam()
    cam.key(t0, (-9, 3, 5), (0, 17, 3), lens=30, focus=15.0, fstop=3)
    cam.key(t1, (-1, 6, 4), (1, 17, 2.5), lens=36, focus=11.0, fstop=2.8, ease="EASE_IN_OUT")
    done(cam); sfx(w(165), "gasp", 0.5); sfx(w(167), "aww", 0.6)


@S(35, 168, 174, "It curled up in my arms")
def s35(t0, t1):
    woods(); E = hero(t0, t1, "smile")
    E.pose(t0, loc=(0, 16, 0), rot=0, armL=(70, -30), armR=(70, -30))
    d = W.dog("puppy", (0, 15.2, 3.2), color="#e8c08a")
    d.scale = (0.4, 0.4, 0.4)
    cam = Cam()
    cam.key(t0, (-5, 5, 6.5), (0, 16, 4.5), lens=30, focus=12.0, fstop=3)
    cam.key(t1, (-1.5, 9, 5.5), (0, 16, 4.0), lens=40, focus=7.5, fstop=2.4, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "aww", 0.6)


@S(36, 174, 178, "I felt its heartbeat: heart pulse")
def s36(t0, t1):
    woods()
    d = W.dog("puppy", (0, 15.2, 3.2), color="#e8c08a")
    d.scale = (0.5, 0.5, 0.5)
    h = sphere("heart", 0.3, (0.0, 13.2, 2.5), mat("heart", hexc("#ff4a6a"), 0.3, emit=hexc("#ff4a6a"), estr=3.0))
    for i in range(6):
        t = t0 + 0.2 + i * 0.6
        for dt, s in ((0, 1.0), (0.12, 1.35), (0.3, 1.0)):
            h.scale = (s, s, s); h.keyframe_insert("scale", frame=F(t + dt))
        sfx(t, "thud", 0.5)
    cam = Cam()
    cam.key(t0, (-1, 7, 4.2), (0, 15, 3.4), lens=40, focus=7.0, fstop=2.4)
    cam.key(t1, (0.6, 9.5, 3.9), (0, 15, 3.4), lens=50, focus=5.0, fstop=2.0, ease="EASE_IN_OUT")
    done(cam)


@S(37, 178, 182, "Its bar dropped 1%")
def s37(t0, t1):
    woods(); E = hero(t0, t1, "worried")
    E.pose(t0, loc=(0, 16, 0), rot=0, armL=(70, -30), armR=(70, -30))
    d = W.dog("puppy", (0, 15.2, 3.2), color="#e8c08a")
    d.scale = (0.4, 0.4, 0.4)
    pv = empty("pup_root", (0, 15.2, 0), None, None)
    pr = type("P", (), {"name": "puppy", "root": pv})()
    hbar(pr, [(t0, 100), (w(180), 100), (t1, 99)], z=7.6, s=1.0)
    cam = Cam()
    cam.key(t0, (-3, 3, 7.0), (0, 15, 6.4), lens=30, focus=13.0, fstop=3)
    cam.key(t1, (-1.5, 6, 6.6), (0, 15, 6.4), lens=34, focus=10.0, fstop=2.6, ease="EASE_IN_OUT")
    done(cam); sfx(w(180), "buzzer", 0.5)


@S(38, 182, None, "I didn't put it down: final pull back")
def s38(t0, t1):
    woods(); E = hero(t0, t1, "sleepy")
    E.pose(t0, loc=(0, 16, 0), rot=0, armL=(70, -30), armR=(70, -30))
    d = W.dog("puppy", (0, 15.2, 3.2), color="#e8c08a")
    d.scale = (0.4, 0.4, 0.4)
    cam = Cam()
    cam.key(t0, (-2.5, 7, 5.5), (0, 16, 4.5), lens=36, focus=9.0, fstop=2.6)
    cam.key(t1, (6, -14, 12), (0, 18, 4), lens=26, focus=32.0, fstop=3.5, ease="EASE_IN_OUT")
    done(cam); sfx(t0, "aww", 0.5); sfx(w(185), "wind", 0.5)
