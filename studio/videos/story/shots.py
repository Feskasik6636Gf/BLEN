"""story: "In this world, every baby is born with a timer on their wrist." 63 shots keyed to script word indices."""
from shotkit import *
from rbx import story
from rbx.story import *
import math, random, re
from mathutils import Vector

V = Video(__file__)
story.bind(V)

GREEN, RED, DARK = "#5cf0a8", "#ff4a3d", "#5a6168"
TITAN = os.path.join(rbx.ASSETS, "fonts", "TitanOne-Regular.ttf")


# ------------------------------------------------------------------ textures (Pillow, Titan One)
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


def timer_tex(text, col):
    key = "tm_" + re.sub(r"\W", "_", text) + col[1:]
    return key, _tex(key, text, col, "#06140e" if col != DARK else "#15181b", size=(512, 256), pad=34)


def timer(ch, states, side="L"):
    """Wrist timer. states = [(t, text, colour), ...]; each shows from its t until the next one."""
    piv = ch.shL if side == "L" else ch.shR
    Mb = mat("timer_band", hexc("#2a2f38"), 0.35, metal=0.4)
    ch.tband = box(ch.name + "_tband", (1.12, 1.12, 0.62), (0, 0, -1.22), Mb, 0.1, parent=piv, coll=ch.coll)
    for i, (t, text, col) in enumerate(states):
        key, path = timer_tex(text, col)
        m = img_mat(key + "_m", path, 0.3, emit=1.6)
        c = card(f"{ch.name}_tc{i}", 0.96, 0.48, (0, -0.572, -1.22), m, "-Y", parent=piv, coll=ch.coll)
        if i > 0:
            sets.set_obj_visible(c, t - 0.1, False)
        sets.set_obj_visible(c, t, True)
        if i + 1 < len(states):
            sets.set_obj_visible(c, states[i + 1][0], False)
    return ch


def wpos(ob, t):
    bpy.context.scene.frame_set(F(t))
    return tuple(ob.matrix_world.translation)


def wrist_push(cam, ch, t0, t1, d0, d1, yaw=0, pitch=50, lens=40, yaw1=None, pitch1=None, lens1=None, fstop=2.8):
    tgt = wpos(ch.tband, (t0 + t1) / 2)
    cam.push(t0, t1, tgt, d0, d1, yaw=yaw, pitch=pitch, lens=lens, yaw1=yaw1, pitch1=pitch1, lens1=lens1, fstop=fstop)
    return tgt


def tm(ch, t0, text="3 DAYS", col=GREEN):
    return timer(ch, [(t0, text, col)])


_tex("chalk_zero", "DON'T ASK\nABOUT ZERO", "#f4f4f0", "#2f4a3a", size=(1200, 450), pad=60)


# ------------------------------------------------------------------ cast
def tarasic(t0, t1, expr="neutral", helmet=False, **kw):
    hair = "helmet" if helmet else "messy"
    return story._live(chars.Char("Tarasic", skin="#d9b48f", shirt="#4fbf5a", pants="#2f3f6a", hair=hair,
                                  hair_color="#1d1714" if not helmet else "#4a8fe0", face="kid", vneck="#8fe39a", **kw),
                       t0, t1, expr)


def mom(t0, t1, expr="smile"):
    return story._live(chars.Char("Mom", skin="#f2dbc6", shirt="#e8788a", pants="#4a4a6a", hair="bun", hair_color="#6a3f26",
                                  face="girl", sleeves="long"), t0, t1, expr)


def dadc(t0, t1, expr="happy"):
    return story._live(chars.dad("Dad"), t0, t1, expr)


def teach(t0, t1, expr="neutral"):
    return story._live(chars.teacher("Teacher"), t0, t1, expr)


def baby(name, t0, t1, expr="happy", shirt="#ffd1e8"):
    b = chars.Char(name, skin="#f5d6b8", shirt=shirt, pants=shirt, hair="bald", face="kid", scale=0.5)
    return story._live(b, t0, t1, expr)


def wrist_up(ch, t, side="L", fwd=78, out=8):
    ch.pose(t, **{"arm" + side: (fwd, out)})


def hide_tree(root, t, vis=False):
    obs = [root] + list(root.children_recursive)
    for ob in obs:
        sets.set_obj_visible(ob, t - 0.08, not vis)
        sets.set_obj_visible(ob, t, vis)


def yard(t0, t1):
    """Open street/plaza in front of the school."""
    return town_scene()


def day_card(text, t0, t1, bg=(0.12, 0.16, 0.45)):
    world(bg, 1.0)
    sign("daycard", text, 5.2, 2.6, (0, 0, 0), "-Y", fg="#ffffff", bg="#2a3f9a", emit=0.9)
    for i in range(6):
        c = "#f2c14e" if i % 2 else "#f09ac2"
        sphere(f"dc_dot{i}", 0.5, (-6 + i * 2.4, 1.0, -3.4 + (i % 3) * 0.5), mat("dcdot" + c, hexc(c), 0.4, emit=hexc(c), estr=1.2))
    cam = Cam()
    cam.key(t0, (0.6, -15, 0.4), (0, 0, 0), lens=30)
    cam.key(t1, (-0.4, -10.5, -0.2), (0, 0, 0), lens=30, roll=-4, ease="EASE_OUT")
    cam.handheld(0.8)


def puddle(name, loc, r=1.4):
    ob = cyl(name, r, 0.03, loc, mat("puddle", hexc("#5fa8e0"), 0.05, spec=1.0), 24)
    ob.scale = (1.0, 0.7, 1.0)
    return ob


def mop(ch, side="R"):
    piv = ch.shR if side == "R" else ch.shL
    cyl(ch.name + "_mopstick", 0.1, 5.6, (0, -0.7, -1.2), mat("mop_stick", hexc("#a0703f"), 0.5), 8, parent=piv, coll=ch.coll)
    sphere(ch.name + "_mophead", 0.7, (0, -0.7, -3.9), mat("mop_head", hexc("#e8e4d0"), 0.9), (1, 1, 0.7), parent=piv, coll=ch.coll)


def nursery(night=False):
    c = collection("NURSERY")
    world((0.04, 0.06, 0.2), 0.4) if night else world((0.9, 0.85, 0.9), 0.5)
    box("nu_floor", (60, 40, 0.4), (0, 0, -0.2), mat("nu_floor", hexc("#c9a27a"), 0.6), 0, coll=c)
    box("nu_back", (60, 0.5, 20), (0, 12, 10), mat("nu_wall", hexc("#9fc4e8" if not night else "#2a3a6a"), 0.85), 0, coll=c)
    for i in range(3):
        box(f"nu_stripe{i}", (60, 0.2, 1.0), (0, 11.7, 3 + i * 3.5), mat("nu_stripe", hexc("#f2c14e"), 0.7), 0, coll=c)
    if night:
        sphere("nu_moon", 2.2, (-8, 11.4, 12), mat("moon_glow", (1, 1, 0.9), 0.5, emit=(1, 1, 0.85), estr=5.0), seg=24)
        for i in range(14):
            sphere(f"nu_star{i}", 0.12, (random.uniform(-20, 20), 11.5, random.uniform(5, 17)),
                   mat("nu_starm", (1, 1, 0.9), 0.5, emit=(1, 1, 0.9), estr=6), seg=6)
        light("nu_key", "AREA", (-8, 0, 12), 9000, (0.55, 0.65, 1.0), 8, coll=c, target=(0, 6, 2))
        light("nu_fill", "AREA", (8, -6, 8), 3500, (0.6, 0.7, 1.0), 8, coll=c, target=(0, 6, 2))
    else:
        light("nu_key", "AREA", (0, -6, 12), 4500, (1.0, 0.97, 0.92), 10, coll=c, target=(0, 6, 2))
        light("nu_fill", "AREA", (-10, -4, 6), 1500, (0.9, 0.95, 1.0), 6, coll=c, target=(0, 6, 3))
    return c


def crib(name, loc, coll=None):
    root = empty(name, loc)
    Mw = mat("crib_wood", hexc("#e8d2b0"), 0.5)
    box(name + "_base", (4.6, 3.2, 0.5), (0, 0, 1.6), Mw, 0.05, parent=root, coll=coll)
    box(name + "_mat", (4.2, 2.8, 0.4), (0, 0, 2.0), mat("crib_mat", hexc("#ffffff"), 0.9), 0.1, parent=root, coll=coll)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f"{name}_post{sx}{sy}", (0.3, 0.3, 3.2), (sx * 2.2, sy * 1.5, 1.6), Mw, 0.04, parent=root, coll=coll)
    for k in range(9):
        box(f"{name}_barF{k}", (0.12, 0.12, 2.0), (-2.0 + k * 0.5, -1.5, 3.0), Mw, 0.02, parent=root, coll=coll)
    box(name + "_railF", (4.6, 0.2, 0.2), (0, -1.5, 4.0), Mw, 0.04, parent=root, coll=coll)
    box(name + "_railB", (4.6, 0.2, 2.0), (0, 1.5, 3.0), Mw, 0.04, parent=root, coll=coll)
    return root


# ------------------------------------------------------------------ props
def explosion(name, loc, t, r=3.0):
    ob = sphere(name, r, loc, mat("boom_fire", (1, 0.55, 0.1), 0.5, emit=(1, 0.5, 0.08), estr=7.0), seg=20)
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t - 0.04))
    ob.scale = (1.3, 1.3, 1.3)
    ob.keyframe_insert("scale", frame=F(t + 0.16))
    ob.scale = (0.01,) * 3
    ob.keyframe_insert("scale", frame=F(t + 0.5))
    return ob


def claw(name, x, y, z0, z1, t0, t1):
    root = empty(name, (x, y, z0))
    Mg = mat("claw_metal", hexc("#9aa3b0"), 0.3, metal=0.8)
    cyl(name + "_arm", 0.35, 60, (0, 0, 31), Mg, 12, parent=root)
    cyl(name + "_hub", 1.2, 1.0, (0, 0, 0.6), Mg, 16, parent=root)
    for i in range(3):
        a = i / 3 * math.tau
        px, py = math.cos(a) * 1.3, math.sin(a) * 1.3
        f = box(f"{name}_f{i}", (0.5, 0.5, 3.2), (px, py, -1.2), Mg, 0.1, parent=root, rot=(-20 * math.sin(a), 20 * math.cos(a), 0))
        f.rotation_euler = (math.radians(-22 * math.sin(a)), math.radians(22 * math.cos(a)), 0)
    root.keyframe_insert("location", frame=F(t0))
    root.location = (x, y, z1)
    root.keyframe_insert("location", frame=F(t1))
    return root


def cushion_bunker(name="bk", center=(0, 4), coll=None, roof=True):
    """Couch fort (2 layers of walls + roof). Returns the pieces."""
    pcs = []
    cols = ["#4fb3b8", "#e8788a", "#f2c14e", "#7a6ad6", "#63c06a"]
    cx, cy = center
    spec = []
    for layer, z in enumerate((1.3, 3.9)):
        for k in range(7):
            spec.append((cx - 7 + k * 2.3, cy + 4.2, z, 2.4, 1.5, 2.6, layer))
        for k in range(3):
            spec.append((cx - 7.5, cy + 3.0 - k * 2.3, z, 1.6, 2.4, 2.6, layer + 1))
            spec.append((cx + 7.5, cy + 3.0 - k * 2.3, z, 1.6, 2.4, 2.6, layer + 1))
    for k in range(7 if roof else 0):
        spec.append((cx - 7 + k * 2.3, cy + 1.2, 6.2, 2.4, 6.8, 0.9, 2))
    for i, (x, y, z, sx, sy, sz, c) in enumerate(spec):
        p = box(f"{name}{i}", (sx, sy, sz), (x, y, z), mat("bk" + cols[(i + c) % 5], hexc(cols[(i + c) % 5]), 0.7), 0.35, coll=coll)
        pcs.append(p)
    return pcs


def blast(pcs, t, center, power=26.0, dur=1.6):
    rnd = random.Random(5)
    for p in pcs:
        p.keyframe_insert("location", frame=F(t))
        p.keyframe_insert("rotation_euler", frame=F(t))
        d = Vector((p.location[0] - center[0], p.location[1] - center[1], 0))
        d = d.normalized() if d.length > 0.1 else Vector((0, -1, 0))
        k = rnd.uniform(0.6, 1.3)
        p.location = (p.location[0] + d.x * power * k, p.location[1] + d.y * power * k, p.location[2] + rnd.uniform(6, 20))
        p.rotation_euler = (rnd.uniform(-4, 4), rnd.uniform(-4, 4), rnd.uniform(-4, 4))
        p.keyframe_insert("location", frame=F(t + dur))
        p.keyframe_insert("rotation_euler", frame=F(t + dur))
        set_interp(p, "location", F(t), "BEZIER", "EASE_OUT")


def fort_in(t0, t1, dim=0.45):
    world((0.25, 0.22, 0.2), dim)
    L = locs.living_room()
    pcs = cushion_bunker("bk", (0, 0), roof=False)
    light("lamp", "POINT", (0, 1.5, 5.4), 900, (1.0, 0.75, 0.45), 2.0)
    return pcs


def fort_out(t0, t1):
    town_scene()
    return cushion_bunker("bk", (0, -22))


def balloon(name, loc, col, t0, t1, rise=22.0, drift=2.0):
    ob = sphere(name, 0.9, loc, mat("bal" + col, hexc(col), 0.25, spec=0.9), (1, 1, 1.25), seg=16)
    ob.keyframe_insert("location", frame=F(t0))
    ob.location = (loc[0] + random.uniform(-drift, drift), loc[1] + random.uniform(-1, 1), loc[2] + rise)
    ob.keyframe_insert("location", frame=F(t1))
    cyl(name + "_str", 0.025, 2.2, (0, 0, -1.9), mat("bal_str", (0.9, 0.9, 0.9), 0.6), 4, parent=ob)
    return ob


def cake(name, loc, s=1.0):
    root = empty(name, loc)
    layers = [(6.0, 2.2, "#f4a6c8", 0.0), (4.4, 2.0, "#fff2cf", 2.2), (2.8, 1.6, "#f4a6c8", 4.2)]
    for i, (r, h, col, z) in enumerate(layers):
        cyl(f"{name}_l{i}", r * s, h * s, (0, 0, (z + h / 2) * s), mat("cake" + col, hexc(col), 0.5), 40, bev=0.1, parent=root)
        cyl(f"{name}_f{i}", (r + 0.15) * s, 0.35 * s, (0, 0, (z + h) * s), mat("frost", hexc("#ffffff"), 0.4), 40, parent=root)
    for i in range(5):
        a = i / 5 * math.tau
        cyl(f"{name}_c{i}", 0.12 * s, 1.1 * s, (math.cos(a) * 0.9 * s, math.sin(a) * 0.9 * s, 6.4 * s), mat("candle", hexc("#5fc0f0"), 0.5), 8, parent=root)
        sphere(f"{name}_fl{i}", 0.2 * s, (math.cos(a) * 0.9 * s, math.sin(a) * 0.9 * s, 7.15 * s),
               mat("flame", (1, 0.8, 0.2), 0.5, emit=(1, 0.7, 0.1), estr=8), (1, 1, 1.5), parent=root, seg=8)
    return root


def banner_text(text, loc, w=16, h=4, fg="#ffffff", bg="#e8574a", emit=0.5):
    return sign("banner_" + re.sub(r"\W", "", text), text, w, h, loc, "-Y", fg=fg, bg=bg, emit=emit)


def crowd_ring(prefix, t0, t1, n, center, r0, r1, mode="cheer", seed=0, facing_center=True, kid0=300):
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        k = townie(kid0 + i, t0, t1, "joy" if mode != "whisper" else "sus")
        a = rnd.uniform(0, math.tau)
        r = rnd.uniform(r0, r1)
        p = (center[0] + math.cos(a) * r, center[1] + math.sin(a) * r, 0)
        k.pose(t0, loc=p, rot=facing(p, center) if facing_center else rnd.uniform(0, 360))
        out.append(k)
    return out


# ================================================================== SHOTS
@S(1, 0, 3, "HOOK: Eddie looks at the timer on his wrist")
def s01(t0, t1):
    yard(t0, t1)
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0, -22, 0), rot=0)
    wrist_up(E, t0, "L", 80, 10)
    E.pose(t0 + 0.3, head=(0, 16, 0))
    tm(E, t0, "3 DAYS")
    for i in range(3):
        k = townie(i + 10, t0, t1, "neutral")
        k.pose(t0, loc=(-6 + i * 6, -14 - i, 0), rot=facing((-6 + i * 6, -14 - i), (0, -30)))
        tm(k, t0, "%d YRS" % (9 + i), GREEN)
    cam = Cam()
    cam.key(t0, (5.5, -36, 11.0), (0.4, -21, 5.0), lens=22, focus=16.0, fstop=4)
    cam.key(t0 + 1.0, (2.0, -32, 7.0), (0.3, -22, 4.2), lens=30, focus=10.0, fstop=3, ease="EASE_OUT")
    cam.key(t1, (0.9, -29.5, 5.8), (0.2, -22.6, 4.0), lens=40, focus=7.0, fstop=2.8)
    cam.handheld(1.2)
    sfx(t0 + 0.05, "whoosh", 0.7)
    sfx(t0 + 1.0, "ding", 0.6)


@S(2, 3, 7, "Every baby is born: baby in a crib")
def s02(t0, t1):
    nursery()
    crib("crib", (0, 6, 0))
    B = baby("Baby", t0, t1, "happy")
    B.pose(t0, loc=(0, 6, 2.2), rot=0, armL=(150, 20), armR=(150, 20), legL=(70, 5), legR=(70, -5))
    B.pose(t0 + 0.5, armL=(120, 45), armR=(165, 15))
    B.pose(t1, armL=(165, 15), armR=(120, 45))
    cam = Cam()
    cam.push(t0, t1, (0, 6, 4.4), 14.0, 8.0, yaw=-22, pitch=16, lens=30, yaw1=8, fstop=3)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "aww", 0.6)
    sfx(t0 + 1.2, "pop", 0.5)


@S(3, 7, 13, "...with a timer on their wrist: insert, timer pops on")
def s03(t0, t1):
    nursery()
    crib("crib", (0, 6, 0))
    B = baby("Baby", t0, t1, "wink")
    B.pose(t0, loc=(0, 6, 2.2), rot=0, armL=(105, 20), armR=(150, 20), legL=(75, 5), legR=(75, -5))
    B.pose(t1, armL=(110, 18))
    tm(B, t0, "80 YRS")
    ta = w(9)
    cam = Cam()
    cam.key(t0, (-3.6, 0.2, 6.4), (0.8, 6.0, 3.9), lens=26, focus=7.0, fstop=3)
    cam.key(t1, (1.6, 3.8, 5.0), (1.0, 6.0, 3.7), lens=60, focus=2.5, fstop=2.8, ease="EASE_IN_OUT")
    cam.handheld(0.9)
    sfx(ta, "ding", 0.7)
    sfx(ta + 0.05, "sparkle", 0.6)


@S(4, 13, 17, "...and nobody knows: kids shrug, question marks")
def s04(t0, t1):
    yard(t0, t1)
    cx = (-5.5, -1.8, 1.8, 5.5)
    ks = []
    for i, x in enumerate(cx):
        k = townie(20 + i, t0, t1, "confused")
        k.pose(t0, loc=(x, -22 - (i % 2) * 2.5, 0), rot=facing((x, -22), (0, -33)) + 6 * (i - 1.5))
        k.act(t0 + 0.1 + i * 0.12, "shrug")
        tm(k, t0, "%d YRS" % (8 + i))
        ks.append(k)
    cam = Cam()
    cam.key(t0, (-9, -36, 4.0), (-4, -22, 4.5), lens=26, focus=16.0, fstop=4)
    cam.key(t1, (9, -36, 5.0), (4, -22, 4.5), lens=26, focus=16.0, fstop=4)
    cam.handheld(1.0)
    sfx(t0, "whoosh", 0.6)
    sfx(t0 + 0.6, "chat", 0.5)


@S(5, 17, 20, "...what happens at zero: giant red 0:00")
def s05(t0, t1):
    world((0.02, 0.02, 0.05), 0.15)
    ch = tarasic(t0, t1, "terror")
    ch.pose(t0, loc=(0, 0, 0), rot=0, armL=(88, 10), torso=(0, 6, 0))
    timer(ch, [(t0, "0:03", RED), (w(18), "0:01", RED), (w(19), "0:00", RED)])
    light("z_key", "AREA", (0, -10, 8), 3000, (1.0, 0.35, 0.3), 6, target=(0, 0, 5))
    cam = Cam()
    cam.key(t0, (0.4, -7.5, 8.2), (0.9, -0.5, 3.4), lens=28, focus=8.0, fstop=3)
    cam.key(t1, (1.1, -3.8, 5.8), (1.0, -0.6, 2.9), lens=48, focus=3.4, fstop=2.8, ease="EASE_IN_OUT")
    cam.crash(w(19), 48, 70, 0.1)
    cam.handheld(1.4)
    sfx(t0, "rise", 0.9)
    sfx(w(19), "boom", 0.8)


@S(6, 20, 24, "Mine says three days: Eddie shows his wrist")
def s06(t0, t1):
    yard(t0, t1)
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0, -22, 0), rot=-8)
    wrist_up(E, t0 + 0.05, "L", 84, 12)
    E.act(t0 + 0.05, "recoil", expr="worried")
    tm(E, t0, "3 DAYS")
    cam = Cam()
    cam.push(t0, t1, (0.5, -22.6, 5.0), 9.5, 4.6, yaw=-14, pitch=14, lens=28, yaw1=12, fstop=3)
    cam.crash(w(22), 28, 40, 0.1)
    cam.handheld(1.1)
    sfx(w(22), "thud", 0.7)


@S(7, 24, 28, "Kids compare timers at recess on the playground")
def s07(t0, t1):
    yard(t0, t1)
    c0 = (22, -24)
    for i in range(6):
        k = townie(30 + i, t0, t1, "happy")
        a = i / 6 * math.tau
        p = (c0[0] + math.cos(a) * 3.4, c0[1] + math.sin(a) * 3.4, 0)
        k.pose(t0, loc=p, rot=facing(p, c0))
        wrist_up(k, t0 + 0.1 * i, "L", 70, 25)
        tm(k, t0, "%d DAYS" % (3 + i * 7), GREEN)
        k.nod(t0 + 0.3 + 0.1 * i)
    cam = Cam()
    cam.whip(t0, t0 + 0.2, (2, -42, 7), (8, -30, 3), (c0[0] - 9, c0[1] - 15, 7.5), (c0[0], c0[1], 4.0))
    cam.orbit(t0 + 0.2, t1, (c0[0], c0[1], 4.0), 18.0, -25, 35, pitch=14, lens=30, fstop=4)
    cam.handheld(0.8)
    sfx(t0 + 0.3, "chat", 0.6)
    sfx(t0 + 1.2, "pop", 0.5)


@S(8, 28, 32, "...like trading cards: two kids swap timer cards")
def s08(t0, t1):
    yard(t0, t1)
    A = townie(40, t0, t1, "smug")
    B = townie(41, t0, t1, "grin")
    A.pose(t0, loc=(-2.6, -21, 0), rot=facing((-2.6, -21), (2.6, -21)), armL=(78, -6))
    B.pose(t0, loc=(2.6, -21, 0), rot=facing((2.6, -21), (-2.6, -21)), armR=(78, -6))
    tm(A, t0, "14 YRS")
    tm(B, t0, "9 YRS", GREEN)
    A.act(t0 + 0.2, "hold")
    B.act(t0 + 0.5, "cheer")
    for i in range(7):
        c = plane(f"card{i}", 0.9, 1.25, (random.uniform(-1.2, 1.2), -21 + random.uniform(-0.6, 0.6), 7.5),
                  mat("tcard" + str(i % 3), hexc(["#f2c14e", "#4aa5e8", "#e8574a"][i % 3]), 0.4, emit=hexc(["#f2c14e", "#4aa5e8", "#e8574a"][i % 3]), estr=0.3),
                  rot=(90, 0, random.uniform(-30, 30)))
        sets.set_obj_visible(c, t0 + 0.35, False)
        sets.set_obj_visible(c, t0 + 0.4 + i * 0.05, True)
        c.keyframe_insert("location", frame=F(t0 + 0.4 + i * 0.05))
        c.location = (c.location[0] + random.uniform(-2, 2), c.location[1], c.location[2] + random.uniform(-2.5, 2.5))
        c.keyframe_insert("location", frame=F(t1))
    cam = Cam()
    cam.orbit(t0, t1, (0, -21, 4.6), 15.0, -50, 25, pitch=8, lens=28, fstop=4)
    cam.handheld(0.9)
    sfx(t0 + 0.4, "place", 0.6)
    sfx(t0 + 0.8, "pop", 0.6)


@S(9, 32, 37, "Tarasic has three days too: matching timers, double take")
def s09(t0, t1):
    yard(t0, t1)
    E = eddie(t0, t1, "happy")
    T = tarasic(t0, t1, "happy")
    E.pose(t0, loc=(-2.8, -22, 0), rot=18)
    T.pose(t0, loc=(2.8, -22, 0), rot=-18)
    wrist_up(E, t0 + 0.1, "L", 80, 14)
    wrist_up(T, t0 + 0.1, "R", 80, 14)
    tm(E, t0, "3 DAYS")
    timer(T, [(t0, "3 DAYS", GREEN)], side="R")
    E.act(t0 + 0.7, "point_l", expr="gasp")
    T.act(t0 + 0.8, "point", expr="gasp")
    cam = Cam()
    cam.push(t0, t1, (0, -22.6, 4.2), 17.0, 11.0, yaw=-6, pitch=6, lens=30, yaw1=8, fstop=3.5)
    cam.crash(t0 + 0.7, 30, 42, 0.1)
    cam.handheld(1.0)
    sfx(t0 + 0.7, "ding", 0.7)


@S(10, 37, 44, "We were born on the same night: two babies in cribs under the moon")
def s10(t0, t1):
    nursery(night=True)
    crib("cribA", (-3.6, 6, 0))
    crib("cribB", (3.6, 6, 0))
    for nm, x, col in (("BabyE", -3.6, "#ffd1e8"), ("BabyT", 3.6, "#c8f0d2")):
        B = baby(nm, t0, t1, "sleepy", col)
        B.pose(t0, loc=(x, 6, 2.2), rot=0, armL=(40, 20), armR=(40, 20), legL=(78, 5), legR=(78, -5))
        B.pose(t0 + 1.0, armL=(55, 22))
        B.pose(t1, armL=(40, 20))
        tm(B, t0, "80 YRS")
    cam = Cam()
    cam.key(t0, (-7, -10, 6.0), (-1.5, 6, 3.0), lens=20, focus=17.0, fstop=3)
    cam.key(t1, (7, -10, 6.0), (1.5, 6, 3.0), lens=20, focus=17.0, fstop=3)
    cam.handheld(0.6)
    sfx(t0, "sparkle", 0.5)
    sfx(w(41), "aww", 0.6)


@S(11, 44, 50, "Teachers say, don't ask about zero: teacher shushes class")
def s11(t0, t1):
    R, ks = class_scene(t0, t1, kids=6, board="chalk_zero.png")
    T = teach(t0, t1, "angry")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.act(t0 + 0.2, "point", expr="angry")
    T.act(w(46), "cross", expr="furious")
    E = eddie(t0, t1, "worried")
    W.sit(E, t0, E_DESK)
    E.act(t0 + 0.1, "hold")
    E.pose(w(46), armL=(5, 6))
    E.act(w(47), "recoil", expr="shock")
    for k in ks:
        k.face(w(46), "shock")
    cam = Cam()
    cam.push(t0, t1, (-3.0, 10.5, 5.0), 14.0, 9.0, yaw=-6, pitch=6, lens=28, yaw1=10, fstop=4)
    cam.crash(w(46), 28, 38, 0.1)
    cam.handheld(1.0)
    sfx(t0 + 0.2, "whoosh", 0.5)
    sfx(w(47), "gasp", 0.7)


@S(12, 50, 55, "Old Mr. Pickles, the janitor, mopping the hallway")
def s12(t0, t1):
    world((0.85, 0.9, 1.0), 0.4)
    W.hallway_day()
    P = pickle(t0, t1, "bored")
    P.pose(t0, loc=(0, 9, 0), rot=0)
    mop(P)
    P.pose(t0, armR=(40, -8), armL=(25, 8))
    P.pose(t0 + 0.4, armR=(60, -8))
    P.pose(t0 + 0.8, armR=(30, -8))
    P.pose(t1, armR=(60, -8))
    timer(P, [(t0, "0:00", RED)])
    cam = Cam()
    cam.key(t0, (-2.2, -4, 3.4), (0, 9, 3.6), lens=24, focus=13.0, fstop=4)
    cam.key(t1, (1.0, 0.5, 4.2), (0, 9, 4.0), lens=30, focus=8.5, fstop=3, ease="EASE_OUT")
    cam.handheld(0.8)
    sfx(t0, "footsteps", 0.5)


@S(13, 55, 61, "...has shown zero for forty years: wrist insert")
def s13(t0, t1):
    world((0.85, 0.9, 1.0), 0.4)
    W.hallway_day()
    P = pickle(t0, t1, "bored")
    P.pose(t0, loc=(0, 9, 0), rot=0, armR=(82, 8), torso=(0, 6, 0))
    timer(P, [(t0, "0:00", RED)], side="R")
    sign("yrs40", "40 YEARS", 3.4, 1.4, (3.0, 12, 5.6), "-Y", fg="#ffffff", bg="#b8312a", emit=0.5, rot_extra=-8)
    cam = Cam()
    wrist_push(cam, P, t0, t1, 9.0, 5.0, yaw=8, pitch=36, lens=32, yaw1=-8)
    cam.crash(w(59), 32, 50, 0.12)
    cam.handheld(0.9)
    sfx(w(59), "thud", 0.7)
    sfx(w(60), "rimshot", 0.5)


@S(14, 61, 67, "He's fine, just angry at puddles: stomps a puddle")
def s14(t0, t1):
    world((0.85, 0.9, 1.0), 0.4)
    W.hallway_day()
    puddle("pud", (0, 6.2, 0.06))
    P = pickle(t0, t1, "angry")
    P.pose(t0, loc=(0, 9.4, 0), rot=0)
    P.face(t0, eyes="angry", mouth="grimace")
    ts = w(64)
    P.pose(ts, armL=(10, 10), armR=(10, 10))
    P.act(ts - 0.1, "fists", expr="furious")
    fly(P, ts - 0.1, ts + 0.25, (0, 9.4, 0), (0, 6.4, 0))
    P.jump(ts + 0.15, 0.5, 0.25)
    for i in range(7):
        b = sphere(f"splash{i}", 0.2, (0, 6.2, 0.2), mat("splash", hexc("#8fc4f0"), 0.05), seg=8)
        sets.set_obj_visible(b, ts + 0.05, False)
        sets.set_obj_visible(b, ts + 0.12, True)
        b.keyframe_insert("location", frame=F(ts + 0.12))
        b.location = (random.uniform(-2.2, 2.2), 6.2 + random.uniform(-1.5, 1), random.uniform(1.4, 3.2))
        b.keyframe_insert("location", frame=F(ts + 0.5))
    cam = Cam()
    cam.push(t0, t1, (0, 7.6, 3.0), 13.0, 8.0, yaw=-6, pitch=10, lens=28, yaw1=10, fstop=3.5)
    cam.crash(ts, 28, 38, 0.1)
    cam.handheld(1.0)
    sfx(ts + 0.12, "splat", 0.9)
    sfx(ts + 0.3, "stomp", 0.6)


@S(15, 67, 72, "Some kids think you explode: a kid at zero goes BOOM")
def s15(t0, t1):
    yard(t0, t1)
    k = townie(50, t0, t1, "scared")
    p = (0, -22, 0)
    k.pose(t0, loc=p, rot=0)
    timer(k, [(t0, "0:03", RED), (w(70), "0:01", RED), (w(71), "0:00", RED)])
    wrist_up(k, t0 + 0.1, "L", 88, 10)
    k.act(t0 + 0.3, "shock")
    tb = w(71) + 0.12
    explosion("kaboom", (0, -22, 4.2), tb, 3.6)
    hide_tree(k.root, tb + 0.02, False)
    for i in range(9):
        puff(f"smk{i}", (random.uniform(-2.5, 2.5), -22 + random.uniform(-2, 2), 3 + random.uniform(0, 3)), tb + 0.05 + i * 0.01, 1.2)
    cam = Cam()
    cam.push(t0, t1, (0, -22, 4.4), 9.0, 7.0, yaw=-10, pitch=6, lens=26, yaw1=6, fstop=4)
    cam.crash(tb, 26, 18, 0.08)
    cam.handheld(1.6)
    sfx(tb, "boom", 1.0)
    sfx(t0 + 0.2, "rise", 0.6)


@S(16, 72, 77, "Others think a giant claw: kids look up, claw descends")
def s16(t0, t1):
    yard(t0, t1)
    for i in range(4):
        k = townie(60 + i, t0, t1, "lookup")
        x = -4.5 + i * 3
        k.pose(t0, loc=(x, -22, 0), rot=0, head=(0, -28, 0))
    claw("claw", 0, -22, 26, 10, t0 + 0.1, t1)
    cam = Cam()
    cam.key(t0, (0, -31, 2.0), (0, -22, 11), lens=20, focus=12.0, fstop=4)
    cam.key(t1, (1.5, -30, 1.8), (0, -22, 13), lens=20, focus=12.0, fstop=4, ease="EASE_IN_OUT")
    cam.handheld(1.0)
    sfx(t0 + 0.2, "rise", 0.7)
    sfx(t0 + 0.2, "wind", 0.4)


@S(17, 77, 82, "...grabs you from the sky: the claw snatches a kid")
def s17(t0, t1):
    yard(t0, t1)
    k = townie(64, t0, t1, "scream")
    k.pose(t0, loc=(0, -22, 0), rot=0)
    tg = w(77) + 0.35
    cl = claw("claw", 0, -22, 12, 6.5, t0, tg)
    cl.keyframe_insert("location", frame=F(tg + 0.05))
    cl.location = (0, -22, 70)
    cl.keyframe_insert("location", frame=F(t1))
    k.pose(tg + 0.05, loc=(0, -22, 0))
    k.pose(t1, loc=(0, -22, 63))
    dangle(k, tg, t1)
    k.panic(tg, t1)
    cam = Cam()
    cam.key(t0, (6, -38, 7.0), (0, -22, 7.0), lens=26, focus=17.0, fstop=4)
    cam.key(tg, (5, -37, 7.5), (0, -22, 7.0), lens=26, focus=16.0, fstop=4)
    cam.key(t1, (3.0, -33, 4.0), (0, -22, 40), lens=30, focus=30.0, fstop=4, ease="EASE_IN")
    cam.crash(tg, 26, 38, 0.08)
    cam.handheld(1.1)
    sfx(tg, "thud", 0.9)
    sfx(tg + 0.1, "rise", 0.8)
    sfx(tg + 0.2, "whoosh", 0.9)


@S(18, 82, 89, "Tarasic thinks you turn into a pigeon: he poofs into one")
def s18(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "confused")
    T.pose(t0, loc=(0, -22, 0), rot=-6)
    T.act(t0 + 0.2, "think", expr="confused")
    tv = w(88) - 0.2
    pg = W.pigeon("pig", (0, -22, 0.6))
    pg.scale = (1.5, 1.5, 1.5)
    pg.rotation_euler[2] = math.radians(10)
    sets.set_obj_visible(pg, t0, False)
    for ob in pg.children_recursive:
        sets.set_obj_visible(ob, t0, False)
        sets.set_obj_visible(ob, tv, True)
    sets.set_obj_visible(pg, tv, True)
    W2.vanish(T, tv)
    W2.poof("poofP", (0, -22, 3.5), tv, 1.0)
    cam = Cam()
    cam.push(t0, t1, (0, -22, 4.6), 9.5, 5.6, yaw=-14, pitch=6, lens=28, yaw1=10, fstop=3.5)
    cam.crash(tv, 28, 40, 0.1)
    cam.handheld(1.0)
    sfx(w(85), "rise", 0.6)
    sfx(tv, "poof", 0.9)
    sfx(tv + 0.15, "pigeon", 0.8)


@S(19, 89, 95, "Pigeons don't have timers, I said: pigeon close-up, Eddie behind")
def s19(t0, t1):
    yard(t0, t1)
    pg = W.pigeon("pig", (0, -24, 0.6))
    pg.scale = (1.7, 1.7, 1.7)
    pg.rotation_euler[2] = math.radians(180)
    E = eddie(t0, t1, "sus")
    E.pose(t0, loc=(3.6, -18, 0), rot=facing((3.6, -18), (-2, -30)))
    E.act(t0 + 0.3, "point", expr="sus")
    lips(E, w(93), w(95))
    cam = Cam()
    cam.key(t0, (-1.8, -30.5, 1.8), (0.4, -24, 1.3), lens=36, focus=7.0, fstop=2.4)
    cam.key(t1, (-0.8, -28.0, 1.5), (0.3, -24, 1.3), lens=50, focus=4.0, fstop=2.0, ease="EASE_IN_OUT")
    cam.handheld(0.9)
    sfx(t0 + 0.2, "pigeon", 0.8)
    sfx(w(92), "pigeon", 0.5)


@S(20, 95, 99, "Exactly, they already finished: Tarasic smug")
def s20(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "smug")
    T.pose(t0, loc=(0, -22, 0), rot=10)
    T.act(t0 + 0.1, "point", expr="smug")
    lips(T, t0, t1)
    cam = Cam()
    cam.push(t0, t1, (0, -22.6, 5.0), 8.0, 4.4, yaw=18, pitch=4, lens=30, yaw1=-8, fstop=3)
    cam.crash(w(97), 30, 42, 0.1)
    cam.handheld(1.0)
    sfx(w(98) + 0.1, "ding", 0.6)
    sfx(w(98) + 0.2, "rimshot", 0.5)


@S(21, 99, 102, "DAY 2 title card")
def s21(t0, t1):
    day_card("DAY 2", t0, t1)
    sfx(t0 + 0.02, "whoosh", 0.7)
    sfx(t0 + 0.12, "pop", 0.7)


@S(22, 102, 109, "We built a bunker out of couches: the fort pops up piece by piece")
def s22(t0, t1):
    world((0.85, 0.9, 1.0), 0.5)
    L = locs.living_room()
    pcs = cushion_bunker("bk", (0, 0))
    n = len(pcs)
    for i, p in enumerate(pcs):
        ts = t0 + 0.12 + (i / n) * (t1 - t0 - 0.9)
        sets.set_obj_visible(p, ts - 0.1, False)
        sets.set_obj_visible(p, ts, True)
        if i % 3 == 0:
            sfx(ts, "place", 0.5)
    E = eddie(t0, t1, "determined")
    T = tarasic(t0, t1, "determined")
    E.pose(t0, loc=(-6, -2, 0), rot=facing((-6, -2), (-2, 3)))
    T.pose(t0, loc=(6, -2, 0), rot=facing((6, -2), (2, 3)))
    for ch in (E, T):
        ch.act(t0 + 0.2, "push")
    cam = Cam()
    cam.orbit(t0, t1, (0, 3.0, 3.5), 20.0, -35, 25, pitch=16, lens=28, fstop=5)
    cam.handheld(0.9)
    sfx(t0, "whoosh", 0.5)


@S(23, 109, 112, "Tarasic packed snacks: chip bags pile up")
def s23(t0, t1):
    fort_in(t0, t1)
    T = tarasic(t0, t1, "happy", extras=("backpack:TARASIC",))
    T.pose(t0, loc=(0, 1.0, 0), rot=0)
    T.act(t0 + 0.1, "reach", expr="grin")
    cols = ["#f2c14e", "#e8574a", "#4aa5e8", "#63c06a"]
    for i in range(9):
        b = box(f"snack{i}", (1.1, 0.35, 1.5), (-3 + (i % 3) * 1.4 + random.uniform(-0.3, 0.3), -1.5 - (i // 3) * 0.8, 0.75 + (i // 3) * 0.3),
                mat("snack" + cols[i % 4], hexc(cols[i % 4]), 0.4), 0.1, rot=(0, random.uniform(-20, 20), random.uniform(-25, 25)))
        ts = t0 + 0.1 + i * 0.12
        sets.set_obj_visible(b, ts - 0.1, False)
        sets.set_obj_visible(b, ts, True)
        if i % 2 == 0:
            sfx(ts, "pop", 0.5)
    cam = Cam()
    cam.push(t0, t1, (0, 0.5, 3.4), 13.0, 8.5, yaw=-24, pitch=14, lens=28, yaw1=12, fstop=3.5)
    cam.handheld(1.0)
    sfx(t0, "paper", 0.7)


@S(24, 112, 114, "a helmet: bonk")
def s24(t0, t1):
    fort_in(t0, t1)
    T = tarasic(t0, t1, "determined", helmet=True)
    T.pose(t0, loc=(0, 1.0, 0), rot=0)
    T.act(t0 + 0.1, "cheer", expr="grin")
    tb = t0 + 0.4
    T.face(tb, "shock")
    T.pose(tb, head=(0, 14, 0))
    cam = Cam()
    cam.push(t0, t1, (0, 1.0, 5.0), 10.5, 6.0, yaw=-10, pitch=4, lens=34, yaw1=10, fstop=3)
    cam.crash(tb, 34, 48, 0.08)
    cam.handheld(1.2)
    sfx(tb, "bonk", 0.9)


@S(25, 114, 121, "a pillow shaped like a hotdog: Tarasic hugs it")
def s25(t0, t1):
    fort_in(t0, t1)
    T = tarasic(t0, t1, "happy")
    T.pose(t0, loc=(0, 0.5, 0), rot=0)
    T.act(t0 + 0.1, "hold", expr="grin")
    root = empty("hotdog", (0, -1.0, 3.3), parent=T.root)
    root.location = (0, -1.4, 2.8)
    cyl("hd_bun", 0.95, 4.2, (0, 0, 0), mat("bun", hexc("#e8b878"), 0.7), 20, bev=0.3, parent=root, rot=(0, 90, 0))
    cyl("hd_dog", 0.7, 4.8, (0, -0.28, 0.2), mat("sausage", hexc("#c8452e"), 0.5), 16, bev=0.3, parent=root, rot=(0, 90, 0))
    for i in range(10):
        box(f"hd_m{i}", (0.34, 0.3, 0.12), (-1.8 + i * 0.4, -0.95, 0.25 + (0.12 if i % 2 else -0.12)), mat("mustard", hexc("#f2c14e"), 0.4), 0.03, parent=root, rot=(0, 0, 30 if i % 2 else -30))
    T.pose(t0 + 0.2, armL=(85, -35), armR=(85, -35))
    cam = Cam()
    cam.orbit(t0, t1, (0, -0.5, 4.2), 8.0, -40, 35, pitch=10, lens=30, fstop=3)
    cam.handheld(0.9)
    sfx(t0 + 0.2, "aww", 0.6)
    sfx(w(120), "pop", 0.7)


@S(26, 121, 129, "Mom brought soup and wouldn't look at me")
def s26(t0, t1):
    fort_in(t0, t1)
    M = mom(t0, t1, "smile")
    M.pose(t0, loc=(0, -2.5, 0), rot=0, armL=(80, -30), armR=(80, -30))
    M.face(t0, eyes="side_l", mouth="smile")
    cyl("soup", 0.9, 0.7, (0, -4.2, 3.3), mat("bowl", hexc("#f4f4f4"), 0.3), 24, bev=0.05, r2=0.65)
    cyl("soup_s", 0.8, 0.1, (0, -4.2, 3.62), mat("soupm", hexc("#e8a33a"), 0.3), 24)
    for i in range(4):
        puff(f"steam{i}", (0.2 * (i % 2), -4.2, 4.2 + i * 0.5), t0 + 0.3 + i * 0.4, 0.35)
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0.4, 0.5, 0), rot=0)
    E.act(t0 + 0.4, "slump", expr="worried")
    M.face(w(125), eyes="side_r", mouth="frown")
    cam = Cam()
    cam.key(t0, (-4.5, -9.5, 5.6), (0, -3, 4.6), lens=30, focus=9.0, fstop=3)
    cam.key(t1, (-2.5, -8.0, 5.2), (0.3, -3, 4.6), lens=44, focus=6.0, fstop=2.8, ease="EASE_IN_OUT")
    cam.handheld(0.8)
    sfx(t0 + 0.1, "clink", 0.6)
    sfx(w(127), "crickets", 0.4)


@S(27, 129, 137, "Dad painted the garage, humming way too happily")
def s27(t0, t1):
    town_scene()
    box("garage", (14, 9, 8), (-18, -26, 4), mat("garage_wall", hexc("#cfd2d8"), 0.8), 0.2)
    box("garage_door", (8, 0.3, 6), (-18, -30.6, 3), mat("garage_door", hexc("#ffffff"), 0.5), 0.05)
    box("fresh_paint", (11, 0.2, 6.6), (-18, -30.45, 3.4), mat("paint_blue", hexc("#4aa5e8"), 0.3), 0.05)
    D_ = dadc(t0, t1, "grin")
    D_.pose(t0, loc=(-18, -33, 0), rot=180)
    D_.pose(t0, armR=(110, -10), armL=(30, 8))
    for i in range(6):
        t = t0 + i * 0.35
        D_.pose(t, armR=(105 + (25 if i % 2 else -10), -10))
    D_.face(t0, eyes="wide", mouth="grin")
    D_.talk(t0, t1, open_m="grin", wide_m="open_smile", rest="grin")
    D_.pose(t0, torso=(0, 2, 0))
    noise(D_.hip, "rotation_euler", 2, 0.08, 6)
    cyl("roller", 0.5, 1.6, (0, -0.4, -1.6), mat("roller", hexc("#4aa5e8"), 0.9), 12, parent=D_.shR, rot=(0, 90, 0))
    cam = Cam()
    cam.push(t0, t1, (-18, -31.5, 4.4), 16.0, 10.0, yaw=95, pitch=8, lens=26, yaw1=70, fstop=3.5)
    cam.handheld(1.0)
    sfx(t0, "whoosh", 0.5)
    sfx(w(133), "boing", 0.5)
    sfx(w(135), "ding", 0.5)


@S(28, 137, 142, "Neighbors kept dropping off cookies: stacks of plates")
def s28(t0, t1):
    fort_out(t0, t1)
    for i in range(4):
        n_ = townie(70 + i, t0, t1, "happy")
        x = -7.5 + i * 5
        n_.pose(t0, loc=(x, -35, 0), rot=facing((x, -35), (0, -22)) + 180 * 0)
        n_.act(t0 + 0.1 + i * 0.25, "hold", expr="grin")
        for j in range(3 + i % 2):
            cyl(f"plate{i}{j}", 0.9, 0.12, (0, -1.4, -1.2 + j * 0.22), mat("plate", hexc("#f4f4f4"), 0.3), 16, parent=n_.shL if False else n_.hip)
        ts = t0 + 0.25 * i
        sfx(ts + 0.15, "ding", 0.5)
    cam = Cam()
    cam.key(t0, (-12, -44, 5.0), (-6, -35, 4.2), lens=26, focus=12.0, fstop=3.5)
    cam.key(t1, (12, -44, 5.0), (6, -35, 4.2), lens=26, focus=12.0, fstop=3.5)
    cam.handheld(1.0)
    sfx(t0 + 0.05, "whoosh", 0.5)
    sfx(w(140), "pop", 0.5)


@S(29, 142, 144, "DAY 3 title card")
def s29(t0, t1):
    day_card("DAY 3", t0, t1, (0.35, 0.1, 0.1))
    sfx(t0 + 0.02, "whoosh", 0.7)
    sfx(t0 + 0.1, "thud", 0.8)


@S(30, 144, 147, "one hour left: Eddie sweating at his timer")
def s30(t0, t1):
    fort_in(t0, t1)
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0, 1.5, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    timer(E, [(t0, "1:00:00", RED)])
    cam = Cam()
    wrist_push(cam, E, t0, t1, 11.0, 5.5, yaw=-8, pitch=36, lens=34, yaw1=10)
    cam.crash(w(145), 34, 52, 0.1)
    cam.handheld(1.2)
    sfx(t0, "rise", 0.7)
    sfx(w(145), "thud", 0.9)


@S(31, 147, 153, "People gathered outside our bunker, whispering")
def s31(t0, t1):
    pcs = fort_out(t0, t1)
    ring = crowd_ring("wh", t0, t1, 16, (0, -22), 12, 18, mode="whisper", seed=3)
    for i, k in enumerate(ring):
        k.pose(t0, head=(0, 8, 8 if i % 2 else -8))
        k.act(t0 + 0.1 + 0.05 * i, "lean")
    cam = Cam()
    cam.key(t0, (0, -58, 30), (0, -22, 3), lens=24, focus=40.0, fstop=8)
    cam.key(t1, (6, -40, 6), (0, -22, 4.5), lens=26, focus=18.0, fstop=5, ease="EASE_IN_OUT")
    cam.handheld(0.9)
    sfx(t0, "whoosh", 0.6)
    sfx(t0 + 0.3, "chat", 0.7)
    sfx(t0 + 2.2, "chat", 0.5)


@S(32, 153, 155, "Ten minutes: timer closeup")
def s32(t0, t1):
    fort_in(t0, t1)
    E = eddie(t0, t1, "terror")
    E.pose(t0, loc=(0, 1.5, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    timer(E, [(t0, "10:00", RED)])
    cam = Cam()
    wrist_push(cam, E, t0, t1, 6.5, 4.6, yaw=14, pitch=38, lens=34, yaw1=-8)
    cam.handheld(1.4)
    sfx(t0, "alarm", 0.5)
    sfx(t0 + 0.05, "thud", 0.8)


@S(33, 155, 158, "Tarasic hugged me")
def s33(t0, t1):
    fort_in(t0, t1)
    E = eddie(t0, t1, "shock")
    T = tarasic(t0, t1, "cry")
    E.pose(t0, loc=(-0.9, 1.5, 0), rot=15)
    T.pose(t0, loc=(1.0, 1.0, 0), rot=-155)
    T.pose(t0 + 0.2, armL=(80, -40), armR=(80, -40))
    E.act(t0 + 0.3, "recoil", expr="shock")
    cam = Cam()
    cam.push(t0, t1, (0, 1.3, 4.6), 9.0, 5.0, yaw=-12, pitch=6, lens=30, yaw1=10, fstop=3)
    cam.handheld(1.0)
    sfx(t0 + 0.3, "aww", 0.7)


@S(34, 158, 163, "If I become a pigeon: Tarasic tearful close-up")
def s34(t0, t1):
    fort_in(t0, t1)
    T = tarasic(t0, t1, "cry")
    T.pose(t0, loc=(0, 1.5, 0), rot=0)
    T.act(t0 + 0.1, "hands_face", expr="cry")
    lips(T, t0, t1)
    cam = Cam()
    cam.push(t0, t1, (0, 1.5, 5.0), 7.0, 3.6, yaw=-8, pitch=4, lens=36, yaw1=8, fstop=2.8)
    cam.handheld(1.3)
    sfx(t0 + 0.4, "pigeon", 0.4)


@S(35, 163, 167, "please don't eat me: pleading, Eddie freaks out")
def s35(t0, t1):
    fort_in(t0, t1)
    T = tarasic(t0, t1, "cry")
    E = eddie(t0, t1, "gasp")
    T.pose(t0, loc=(-1.0, 0.5, 0), rot=0)
    E.pose(t0, loc=(2.0, 2.5, 0), rot=-10)
    T.act(t0 + 0.1, "hold", expr="cry")
    lips(T, t0, t1)
    E.act(w(165), "recoil", expr="gasp")
    cam = Cam()
    cam.push(t0, t1, (0.6, 1.5, 4.8), 8.0, 5.2, yaw=14, pitch=5, lens=30, yaw1=-10, fstop=3)
    cam.crash(w(165), 30, 42, 0.1)
    cam.handheld(1.2)
    sfx(w(165), "gasp", 0.8)
    sfx(w(166), "snort", 0.5)


def count_shot(t0, t1, text, ang=0):
    fort_in(t0, t1)
    E = eddie(t0, t1, "terror")
    T = tarasic(t0, t1, "terror")
    E.pose(t0, loc=(-1.5, 1.5, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    T.pose(t0, loc=(1.7, 1.5, 0), rot=0, armR=(86, 10), torso=(0, 6, 0))
    timer(E, [(t0, text, RED)])
    timer(T, [(t0, text, RED)], side="R")
    cam = Cam()
    mid = ((wpos(E.tband, t0)[0] + wpos(T.tband, t0)[0]) / 2, wpos(E.tband, t0)[1], wpos(E.tband, t0)[2])
    cam.push(t0, t1, mid, 9.5, 6.0, yaw=ang, pitch=36, lens=32, yaw1=-ang, fstop=3)
    cam.handheld(1.8)
    sfx(t0, "click", 0.9)
    sfx(t0 + 0.02, "thud", 0.8)
    return cam


@S(36, 167, 169, "One minute")
def s36(t0, t1):
    count_shot(t0, t1, "1:00", 14)


@S(37, 169, 171, "Thirty seconds")
def s37(t0, t1):
    count_shot(t0, t1, "0:30", -14)


@S(38, 171, 172, "Ten")
def s38(t0, t1):
    c = count_shot(t0, t1, "0:10", 10)
    c.crash(t0, 34, 46, 0.1)


@S(39, 172, 173, "Zero")
def s39(t0, t1):
    c = count_shot(t0, t1, "0:00", -6)
    c.crash(t0, 34, 70, 0.08)
    sfx(t0, "boom", 0.8)


@S(40, 173, 175, "Nothing happened: dead calm, frozen faces")
def s40(t0, t1):
    fort_in(t0, t1)
    E = eddie(t0, t1, "sus")
    T = tarasic(t0, t1, "sus")
    E.pose(t0, loc=(-1.8, 1.5, 0), rot=0, armL=(5, 6), armR=(5, 6))
    T.pose(t0, loc=(1.8, 1.5, 0), rot=0, armL=(5, 6), armR=(5, 6))
    timer(E, [(t0, "0:00", RED)])
    E.face(t0 + 0.6, "side_r")
    T.face(t0 + 0.7, "side_l")
    cam = Cam()
    cam.push(t0, t1, (0, 1.5, 4.6), 5.5, 9.0, yaw=0, pitch=3, lens=30, fstop=3)
    cam.handheld(0.5)
    sfx(t0, "crickets", 0.9)


@S(41, 175, 176, "Silence: extreme close-up on Eddie's eyes")
def s41(t0, t1):
    fort_in(t0, t1, 0.3)
    E = eddie(t0, t1, "sus")
    E.pose(t0, loc=(0, 1.5, 0), rot=0)
    cam = Cam()
    cam.push(t0, t1, (0, 1.5, 5.0), 6.0, 4.6, yaw=0, pitch=2, lens=50, fstop=2.0)
    cam.handheld(0.4)


@S(42, 176, 181, "Then the couches flew apart: the fort explodes outward")
def s42(t0, t1):
    pcs = fort_out(t0, t1)
    E = eddie(t0, t1, "shock")
    T = tarasic(t0, t1, "shock")
    E.pose(t0, loc=(-1.5, -20.5, 0), rot=0)
    T.pose(t0, loc=(1.5, -20.5, 0), rot=0)
    for ch in (E, T):
        ch.act(w(178), "recoil", expr="gasp")
    tb = w(178) + 0.05
    blast(pcs, tb, (0, -20.5), 30.0, 1.7)
    confetti("cfb", (0, -22, 6), (10, 8, 6), tb + 0.1, 2.0, n=90, seed=8)
    cam = Cam()
    cam.key(t0, (0, -35, 5.5), (0, -21, 4.5), lens=26, focus=14.0, fstop=4)
    cam.key(tb, (0, -33, 5.2), (0, -21, 4.5), lens=26, focus=12.0, fstop=4)
    cam.key(t1, (1.0, -29.5, 5.6), (0, -21, 5.5), lens=22, focus=9.0, fstop=4, ease="EASE_OUT")
    cam.crash(tb, 26, 18, 0.1)
    cam.handheld(1.4)
    sfx(tb, "boom", 1.0)
    sfx(tb + 0.05, "whoosh", 0.9)
    sfx(tb + 0.3, "confetti", 0.8)


@S(43, 181, 186, "...the whole town screamed: crowd, low angle")
def s43(t0, t1):
    town_scene()
    src = crowd_src("PCR", t0, t1, [210, 211, 212, 213], mode="cheer", spread=2.5, seed=4)
    crowd(src, t0, t1, 18, ((-16, 16), (-30, -12)), z0=(0, 0), z1=(0, 0), seed=6)
    for i, x in enumerate((-4, 0, 4)):
        k = townie(80 + i, t0, t1, "scream")
        k.pose(t0, loc=(x, -34, 0), rot=facing((x, -34), (0, -42)) + 180)
        k.act(t0 + 0.1, "cheer", expr="scream")
        k.jump(t0 + 0.2 * i, 1.5, 0.45)
    cam = Cam()
    cam.key(t0, (0, -48, 1.2), (0, -34, 5.0), lens=22, focus=14.0, fstop=4)
    cam.key(t1, (2.0, -43, 2.4), (0, -34, 6.0), lens=24, focus=10.0, fstop=4, ease="EASE_OUT")
    cam.crash(w(185), 24, 34, 0.1)
    cam.handheld(1.4)
    sfx(t0, "crowd", 0.8)
    sfx(w(185), "gasp", 0.8)


@S(44, 186, 187, "Surprise!")
def s44(t0, t1):
    town_scene()
    banner_text("SURPRISE!", (0, -16, 9), 9.5, 3.0, bg="#e8574a")
    crowd_ring("sp", t0, t1, 12, (0, -26), 6, 11, mode="cheer", seed=9, kid0=320)
    for i in range(10):
        pass
    confetti("cfs", (0, -26, 12), (12, 8, 4), t0, 1.6, n=110, seed=2)
    cam = Cam()
    cam.key(t0, (0, -42, 7), (0, -16, 8), lens=22, focus=26.0, fstop=6)
    cam.key(t1, (0, -35, 8), (0, -16, 8.5), lens=36, focus=19.0, fstop=6, ease="EASE_OUT")
    cam.crash(t0, 20, 34, 0.1)
    cam.handheld(1.2)
    sfx(t0, "cheer", 1.0)
    sfx(t0 + 0.05, "confetti", 1.0)
    sfx(t0 + 0.1, "pop", 0.8)


@S(45, 187, 189, "Confetti, balloons")
def s45(t0, t1):
    town_scene()
    cols = ["#e8574a", "#4aa5e8", "#f2c14e", "#63c06a", "#f09ac2", "#9b6ad6"]
    for i in range(18):
        balloon(f"bal{i}", (random.uniform(-14, 14), -26 + random.uniform(-8, 8), 1.5 + random.uniform(0, 2)), cols[i % 6], t0, t1 + 0.6, 24 + random.uniform(0, 8))
    confetti("cfc", (0, -26, 14), (14, 10, 4), t0, 1.8, n=110, seed=4)
    cam = Cam()
    cam.key(t0, (0, -40, 1.6), (0, -26, 6), lens=22, focus=18.0, fstop=4)
    cam.key(t1, (0, -38, 2.6), (0, -26, 24), lens=24, focus=18.0, fstop=4, ease="EASE_IN_OUT")
    cam.handheld(1.0)
    sfx(t0, "pop", 0.8)
    sfx(t0 + 0.3, "sparkle", 0.8)
    sfx(t0 + 0.5, "confetti", 0.7)


@S(46, 189, 196, "a cake the size of a car")
def s46(t0, t1):
    town_scene()
    cake("bigcake", (0, -24, 0), 1.5)
    c = W.car("redcar", (11, -27, 0), "#d9453a", rot=70)
    for i in range(5):
        k = townie(90 + i, t0, t1, "gasp")
        x = -9 + i * 2.2
        k.pose(t0, loc=(x, -37, 0), rot=facing((x, -37), (0, -24)) + 180)
        k.act(t0 + 0.1 + i * 0.05, "shock", expr="gasp")
    cam = Cam()
    cam.key(t0, (-6, -44, 2.2), (0, -24, 4.0), lens=24, focus=22.0, fstop=5)
    cam.key(t1, (12, -41, 14), (4, -25, 6.5), lens=24, focus=20.0, fstop=5, ease="EASE_IN_OUT")
    cam.handheld(1.0)
    sfx(t0, "whoosh", 0.6)
    sfx(w(193), "boing", 0.7)
    sfx(w(194), "ding", 0.6)


@S(47, 196, 201, "Tarasic cried into the frosting")
def s47(t0, t1):
    town_scene()
    T = tarasic(t0, t1, "cry")
    T.pose(t0, loc=(0, -24, 0), rot=0, head=(0, 14, 0))
    T.act(t0 + 0.2, "hands_face", expr="cry")
    for i in range(7):
        sphere(f"fr{i}", 0.9, (random.uniform(-1.5, 1.5), -25 + random.uniform(-0.5, 0.5), 5.5 + random.uniform(0, 1.5)),
               mat("frost2", hexc("#ffffff"), 0.4), (1, 1, 0.7), seg=12)
    cam = Cam()
    cam.push(t0, t1, (0, -24.5, 5.0), 7.5, 3.4, yaw=-12, pitch=4, lens=34, yaw1=8, fstop=2.8)
    cam.handheld(1.2)
    sfx(t0 + 0.2, "aww", 0.7)
    sfx(w(198), "splat", 0.6)


@S(48, 201, 204, "The mayor boomed: low angle on stage")
def s48(t0, t1):
    town_scene()
    box("stage", (14, 8, 2.2), (0, -22, 1.1), mat("stage_wood", hexc("#8a5a34"), 0.6), 0.1)
    M = mayor(t0, t1, "shout")
    M.pose(t0, loc=(0, -22, 2.2), rot=0)
    M.act(t0 + 0.1, "point", expr="shout")
    lips(M, t0, t1, "shout")
    cyl("mega", 0.6, 1.8, (0, -0.9, -1.4), mat("mega", hexc("#e8574a"), 0.4), 16, parent=M.shR, rot=(90, 0, 0), r2=0.2)
    cam = Cam()
    cam.key(t0, (-3, -32, 2.6), (0, -22, 6.4), lens=24, focus=10.0, fstop=3.5)
    cam.key(t1, (1.5, -29, 3.4), (0, -22, 7.0), lens=34, focus=7.0, fstop=3, ease="EASE_IN_OUT")
    cam.crash(w(203), 28, 42, 0.1)
    cam.handheld(1.1)
    sfx(t0, "whoosh", 0.5)
    sfx(w(203), "boom", 0.6)


@S(49, 204, 211, "every child gets a party at zero: mayor + cheering crowd")
def s49(t0, t1):
    town_scene()
    box("stage", (14, 8, 2.2), (0, -22, 1.1), mat("stage_wood", hexc("#8a5a34"), 0.6), 0.1)
    M = mayor(t0, t1, "joy")
    M.pose(t0, loc=(0, -22, 2.2), rot=0)
    M.act(t0 + 0.1, "cheer", expr="joy")
    lips(M, t0, t1, "shout")
    ring = crowd_ring("cw", t0, t1, 14, (0, -34), 3, 9, mode="cheer", seed=12, kid0=340)
    for i, k in enumerate(ring):
        k.pose(t0, loc=(k.root.location[0], k.root.location[1] - 3, 0), rot=0)
        k.act(t0 + 0.2 + 0.05 * i, "cheer", expr="joy")
        k.jump(t0 + 0.3 + 0.12 * (i % 5), 1.2, 0.4)
    confetti("cfm", (0, -26, 12), (12, 6, 4), t0 + 0.5, 1.8, n=100, seed=6)
    cam = Cam()
    cam.key(t0, (-9, -42, 6.0), (0, -22, 7.0), lens=24, focus=22.0, fstop=5)
    cam.key(t1, (8, -42, 8.0), (0, -22, 7.0), lens=24, focus=22.0, fstop=5)
    cam.handheld(1.0)
    sfx(t0 + 0.3, "cheer", 0.9)
    sfx(w(208), "confetti", 0.8)


@S(50, 211, 214, "Then why does: Eddie asks, brow furrowed")
def s50(t0, t1):
    town_scene()
    E = eddie(t0, t1, "sus")
    E.pose(t0, loc=(0, -24, 0), rot=-12)
    E.act(t0 + 0.1, "point", expr="sus")
    lips(E, t0, t1)
    cam = Cam()
    cam.push(t0, t1, (0.4, -24.4, 5.0), 7.0, 4.2, yaw=22, pitch=2, lens=32, yaw1=2, fstop=3)
    cam.handheld(1.0)
    sfx(t0 + 0.05, "whoosh", 0.4)


@S(51, 214, 221, "Mr. Pickles still show zero? Pickles close-up, deadpan, no party hat")
def s51(t0, t1):
    town_scene()
    P = pickle(t0, t1, "bored")
    P.pose(t0, loc=(0, -24, 0), rot=0, armR=(84, 6), armL=(6, 6), torso=(0, 4, 0))
    timer(P, [(t0, "0:00", RED)], side="R")
    P.face(w(217), eyes="side_l", mouth="flat")
    cam = Cam()
    cam.push(t0, t1, (0.1, -24.5, 5.0), 8.0, 3.4, yaw=-10, pitch=8, lens=34, yaw1=12, fstop=2.8)
    cam.crash(w(218), 34, 50, 0.1)
    cam.handheld(1.0)
    sfx(w(218), "thud", 0.8)
    sfx(w(219), "crickets", 0.4)


@S(52, 221, 223, "Everybody laughed: crowd cracks up")
def s52(t0, t1):
    town_scene()
    for i in range(8):
        k = townie(100 + i, t0, t1, "joy")
        x = -9 + i * 2.6
        y = -30 - (i % 3) * 2
        k.pose(t0, loc=(x, y, 0), rot=facing((x, y), (0, -46)) + 180 * 0)
        laugh(k, t0, t1, flail=i % 2 == 0, rate=5 + i % 3)
    cam = Cam()
    cam.whip(t0, t0 + 0.2, (-12, -42, 4), (-8, -30, 4.5), (10, -42, 5.0), (6, -30, 4.5))
    cam.key(t1, (6, -41, 5.0), (3, -30, 4.5), lens=26, focus=12.0, fstop=3.5)
    cam.handheld(1.2)
    sfx(t0, "kids_laugh", 1.0)
    sfx(t0 + 0.1, "snort", 0.6)


@S(53, 223, 227, "Then I looked down: POV over Eddie's shoulder to the wrist")
def s53(t0, t1):
    town_scene()
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0, -24, 0), rot=0, armL=(60, 14))
    E.pose(t0 + 0.6, armL=(86, 10), head=(0, 24, 0))
    timer(E, [(t0, "0:04", RED)])
    cam = Cam()
    tgt = wpos(E.tband, t0 + 0.8)
    cam.key(t0, (3.0, -15, 9.5), (0, -24, 5.0), lens=34, focus=11.0, fstop=3)
    cam.key(t1, (2.2, -20.5, 8.2), tgt, lens=38, focus=5.0, fstop=2.8, ease="EASE_IN_OUT")
    cam.handheld(1.2)
    sfx(t0, "wind", 0.4)
    sfx(t0 + 0.7, "thud", 0.7)


@S(54, 227, 231, "Tarasic's timer was blank")
def s54(t0, t1):
    town_scene()
    T = tarasic(t0, t1, "happy")
    T.pose(t0, loc=(0, -24, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    timer(T, [(t0, "", DARK)])
    cam = Cam()
    wrist_push(cam, T, t0, t1, 11.0, 6.0, yaw=-14, pitch=40, lens=34, yaw1=10)
    cam.handheld(1.0)
    sfx(t0, "buzzer", 0.5)
    sfx(w(230), "glitch", 0.6)


@S(55, 231, 235, "Mine was still ticking")
def s55(t0, t1):
    town_scene()
    E = eddie(t0, t1, "terror")
    E.pose(t0, loc=(0, -24, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    timer(E, [(t0, "0:05", RED), (w(233), "0:04", RED)])
    cam = Cam()
    wrist_push(cam, E, t0, t1, 10.0, 5.5, yaw=10, pitch=40, lens=34, yaw1=-12)
    cam.crash(w(233), 34, 52, 0.1)
    cam.handheld(1.4)
    sfx(t0, "thud", 0.8)
    sfx(w(233), "click", 0.9)


@S(56, 235, 236, "Three.")
def s56(t0, t1):
    town_scene()
    E = eddie(t0, t1, "terror")
    E.pose(t0, loc=(0, -24, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    timer(E, [(t0, "0:03", RED)])
    cam = Cam()
    wrist_push(cam, E, t0, t1, 6.5, 4.6, yaw=0, pitch=42, lens=36)
    cam.handheld(1.6)
    sfx(t0, "click", 1.0)
    sfx(t0 + 0.02, "thud", 1.0)


@S(57, 236, 237, "Two.")
def s57(t0, t1):
    town_scene()
    E = eddie(t0, t1, "terror")
    E.pose(t0, loc=(0, -24, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    timer(E, [(t0, "0:02", RED)])
    cam = Cam()
    wrist_push(cam, E, t0, t1, 5.2, 3.6, yaw=-8, pitch=44, lens=36)
    cam.handheld(1.8)
    sfx(t0, "click", 1.0)
    sfx(t0 + 0.02, "boom", 0.7)


@S(58, 237, 240, "The laughter stopped: crowd frozen, faces drop")
def s58(t0, t1):
    town_scene()
    for i in range(8):
        k = townie(100 + i, t0, t1, "joy")
        x = -9 + i * 2.6
        y = -30 - (i % 3) * 2
        k.pose(t0, loc=(x, y, 0), rot=facing((x, y), (0, -46)))
        tl = t0 + 0.05 + 0.04 * i
        k.face(tl, "neutral")
        k.face(tl + 0.5, "worried")
        k.pose(tl, armL=(0, 4), armR=(0, 4))
    cam = Cam()
    cam.key(t0, (0, -42, 4.0), (0, -30, 4.6), lens=24, focus=12.0, fstop=3.5)
    cam.key(t1, (0, -47, 4.4), (0, -30, 4.6), lens=24, focus=17.0, fstop=3.5, ease="EASE_OUT")
    cam.handheld(0.5)
    sfx(t0, "crickets", 0.8)
    sfx(t0 + 0.02, "glitch", 0.6)


@S(59, 240, 246, "Mom's smile slid off her face")
def s59(t0, t1):
    town_scene()
    M = mom(t0, t1, "joy")
    M.pose(t0, loc=(0, -24, 0), rot=0)
    M.act(t0 + 0.05, "hold", expr="joy")
    M.face(w(242), "smile")
    M.face(w(244), "neutral")
    M.face(w(245), "worried")
    cam = Cam()
    cam.push(t0, t1, (0, -24.5, 5.0), 8.0, 3.6, yaw=10, pitch=4, lens=36, yaw1=-6, fstop=2.8)
    cam.handheld(0.8)
    sfx(w(242), "aww", 0.4)
    sfx(w(244), "buzzer", 0.4)


@S(60, 246, 252, "Dad put down the cake knife")
def s60(t0, t1):
    town_scene()
    cake("bigcake", (0, -28, 0), 0.7)
    D_ = dadc(t0, t1, "joy")
    D_.pose(t0, loc=(0, -33, 0), rot=0, armR=(70, 8))
    kn = box("knife", (0.18, 0.9, 1.6), (0, -0.6, -1.4), mat("knife", hexc("#cfd5dc"), 0.2, metal=0.9), 0.02, parent=D_.shR)
    D_.face(w(248), "neutral")
    D_.pose(w(248), armR=(70, 8))
    D_.pose(w(250), armR=(35, 8))
    D_.face(w(250), "worried")
    cam = Cam()
    cam.key(t0, (-4, -38, 6.0), (0, -31, 4.6), lens=30, focus=9.0, fstop=3)
    cam.key(t1, (3.5, -37, 4.0), (0, -30, 4.0), lens=44, focus=7.0, fstop=2.8, ease="EASE_IN_OUT")
    cam.handheld(1.0)
    sfx(w(249), "clink", 1.0)
    sfx(w(250), "thud", 0.6)


@S(61, 252, 257, "Oh no, whispered the mayor")
def s61(t0, t1):
    town_scene()
    M = mayor(t0, t1, "worried")
    M.pose(t0, loc=(0, -24, 0), rot=0)
    M.act(t0 + 0.1, "hands_face", expr="worried")
    lips(M, w(254), t1)
    cam = Cam()
    cam.push(t0, t1, (0, -24.5, 5.4), 8.0, 3.2, yaw=-14, pitch=-2, lens=36, yaw1=8, fstop=2.8)
    cam.handheld(0.8)
    sfx(t0, "gasp", 0.8)
    sfx(w(254), "wind", 0.5)


@S(62, 257, 260, "His was never: Mr. Pickles, alone")
def s62(t0, t1):
    world((0.12, 0.12, 0.2), 0.3)
    box("floor", (80, 80, 0.4), (0, 0, -0.2), mat("dark_floor", hexc("#2a2c3a"), 0.8), 0)
    P = pickle(t0, t1, "bored")
    P.pose(t0, loc=(0, 0, 0), rot=0, armR=(84, 6), torso=(0, 4, 0))
    timer(P, [(t0, "0:00", RED)], side="R")
    P.face(w(259), eyes="down", mouth="frown")
    light("spot", "SPOT", (0, -8, 14), 9000, (1, 0.95, 0.85), 1.0, target=(0, 0, 4), spot=34)
    cam = Cam()
    cam.push(t0, t1, (0.1, 0, 4.8), 10.0, 5.4, yaw=-8, pitch=6, lens=30, yaw1=8, fstop=2.8)
    cam.handheld(0.6)
    sfx(t0, "rise", 0.6)
    sfx(w(259), "thud", 0.8)


@S(63, 260, None, "a party. Eddie's timer: 0:01")
def s63(t0, t1):
    world((0.04, 0.04, 0.08), 0.2)
    box("floor", (80, 80, 0.4), (0, 0, -0.2), mat("dark_floor", hexc("#2a2c3a"), 0.8), 0)
    E = eddie(t0, t1, "terror")
    E.pose(t0, loc=(0, 0, 0), rot=0, armL=(86, 10), torso=(0, 6, 0))
    timer(E, [(t0, "0:02", RED), (t0 + 0.55, "0:01", RED), (t1 - 0.5, "0:01", RED)])
    light("spot2", "SPOT", (0, -8, 14), 7000, (1, 0.5, 0.45), 1.0, target=(0, 0, 4), spot=34)
    cam = Cam()
    wrist_push(cam, E, t0, t1, 10.0, 4.4, yaw=0, pitch=44, lens=32, lens1=48, fstop=2.4)
    cam.handheld(1.0)
    sfx(t0 + 0.0, "boom", 0.9)
    sfx(t0 + 0.55, "click", 1.0)
    sfx(t0 + 0.6, "thud", 1.0)
