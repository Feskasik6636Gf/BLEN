"""story2: "In this town, every kid gets an egg on their tenth birthday." shots keyed to script word indices."""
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




# ------------------------------------------------------------------ story2 props
def egg_mat(col, glow=0.0, rough=0.6):
    return mat("egg" + col + str(glow), hexc(col), rough, emit=(hexc(col) if glow else None), estr=glow)


def egg(name, loc, col="#8a8d93", s=1.0, glow=0.0, parent=None, rough=0.7):
    return sphere(name, 0.8 * s, loc, egg_mat(col, glow, rough), (1, 1, 1.3), parent=parent, seg=24)


def sparkles(name, center, t0, t1, n=10, r=1.4):
    for i in range(n):
        a = i / n * math.tau
        p = (center[0] + math.cos(a) * r * random.uniform(0.6, 1.2), center[1] - 0.4, center[2] + math.sin(a) * r * random.uniform(0.6, 1.2))
        sphere(f"{name}{i}", 0.07, p, mat("spark", (1, 1, 0.9), 0.3, emit=(1, 0.95, 0.8), estr=8.0), seg=6)


def egg_hold(ch, col="#8a8d93", glow=0.0, s=0.62, name="held"):
    e = egg(ch.name + name, (0, -1.25, 1.1), col, s, glow, parent=ch.hip)
    return e


def egg_face(name, loc, s=1.0, col="#8a8d93", t_open=None):
    root = empty(name, loc)
    egg(name + "_e", (0, 0, 0), col, s, 0.0, parent=root)
    Mw = mat("eye_w", (1, 1, 1), 0.3)
    Mb = mat("eye_b", (0.02, 0.02, 0.03), 0.3)
    for sx in (-1, 1):
        sphere(f"{name}_ew{sx}", 0.2 * s, (sx * 0.28 * s, -0.7 * s, 0.35 * s), Mw, parent=root, seg=10)
        sphere(f"{name}_eb{sx}", 0.1 * s, (sx * 0.28 * s, -0.88 * s, 0.35 * s), Mb, parent=root, seg=8)
    m = box(name + "_m", (0.3 * s, 0.06, 0.12 * s), (0, -0.78 * s, -0.1 * s), Mb, 0.02, parent=root)
    return root


def dragon(name, loc, s=1.0, col="#3a8fe8", rot=0):
    root = empty(name, loc, rot=(0, 0, rot))
    M = mat("drg" + col, hexc(col), 0.4)
    Mw = mat("drg_w", hexc("#9fd0ff"), 0.5)
    sphere(name + "_b", 0.8 * s, (0, 0, 0), M, (0.9, 1.2, 0.9), parent=root, seg=16)
    sphere(name + "_h", 0.55 * s, (0, -1.1 * s, 0.55 * s), M, parent=root, seg=14)
    box(name + "_sn", (0.45 * s, 0.5 * s, 0.35 * s), (0, -1.55 * s, 0.45 * s), M, 0.1, parent=root)
    for sx in (-1, 1):
        sphere(f"{name}_ey{sx}", 0.12 * s, (sx * 0.3 * s, -1.38 * s, 0.85 * s), mat("eye_w", (1, 1, 1), 0.3), parent=root, seg=8)
        sphere(f"{name}_ep{sx}", 0.06 * s, (sx * 0.3 * s, -1.47 * s, 0.85 * s), mat("eye_b", (0.02, 0.02, 0.03), 0.3), parent=root, seg=6)
        cyl(f"{name}_hn{sx}", 0.09 * s, 0.4 * s, (sx * 0.25 * s, -1.0 * s, 1.15 * s), Mw, 8, parent=root, r2=0.01)
        w = box(f"{name}_w{sx}", (1.3 * s, 0.1, 0.9 * s), (sx * 1.1 * s, 0.2 * s, 0.5 * s), Mw, 0.03, parent=root)
        noise(w, "rotation_euler", 1, 0.7, 2.5)
    cyl(name + "_t", 0.35 * s, 1.3 * s, (0, 1.2 * s, -0.1 * s), M, 10, parent=root, rot=(80, 0, 0), r2=0.04)
    return root


def dolphin(name, loc, s=1.0, col="#6fb3e0", rot=0):
    root = empty(name, loc, rot=(0, 0, rot))
    M = mat("dol" + col, hexc(col), 0.3, coat=0.3)
    sphere(name + "_b", 0.8 * s, (0, 0, 0), M, (0.8, 2.2, 0.8), parent=root, seg=18)
    cyl(name + "_sn", 0.2 * s, 0.9 * s, (0, -2.0 * s, -0.05 * s), M, 10, parent=root, rot=(90, 0, 0), r2=0.1 * s)
    box(name + "_fin", (0.12, 0.8 * s, 0.9 * s), (0, 0.2 * s, 0.9 * s), M, 0.05, parent=root)
    fl = box(name + "_fl", (1.5 * s, 0.5 * s, 0.1), (0, 2.1 * s, 0), M, 0.04, parent=root)
    noise(fl, "rotation_euler", 0, 0.5, 3)
    sphere(name + "_ey", 0.1 * s, (0.5 * s, -1.4 * s, 0.25 * s), mat("eye_b", (0.02, 0.02, 0.03), 0.3), parent=root, seg=6)
    noise(root, "rotation_euler", 0, 0.12, 8)
    return root


def home(t0, t1, dim=0.55):
    world((0.9, 0.85, 0.8), dim)
    L = locs.living_room()
    # a shelf on the back wall
    Ms = mat("shelf_wood", hexc("#7a5030"), 0.5)
    box("shelf", (6, 1.4, 0.35), (7.5, 8.9, 6.2), Ms, 0.05)
    box("shelf2", (6, 1.4, 0.35), (7.5, 8.9, 8.7), Ms, 0.05)
    for i, c in enumerate(("#e8574a", "#4aa5e8", "#f2c14e")):
        box(f"trophy{i}", (0.7, 0.7, 1.0 + 0.4 * i), (5.6 + i * 1.3, 8.9, 7.0 + 0.2 * i), mat("tr" + c, hexc(c), 0.4, metal=0.6), 0.05)
    return L


def bedroom_night():
    world((0.04, 0.05, 0.16), 0.3)
    c = collection("BEDN")
    box("bn_floor", (40, 40, 0.4), (0, 0, -0.2), mat("bn_floor", hexc("#8a6a4a"), 0.6), 0, coll=c)
    box("bn_back", (40, 0.5, 16), (0, 10, 8), mat("bn_wall", hexc("#3a4a8a"), 0.85), 0, coll=c)
    box("bn_bed", (9, 12, 1.8), (0, 4, 1.0), mat("bn_bedm", hexc("#e8e4f0"), 0.9), 0.15, coll=c)
    box("bn_blank", (9.1, 8, 0.7), (0, 1.5, 2.1), mat("bn_blanket", hexc("#5a7ad6"), 0.9), 0.2, coll=c)
    box("bn_pillow", (4.2, 2.4, 1.0), (0, 8.5, 2.3), mat("bn_pillow", hexc("#ffffff"), 0.9), 0.3, coll=c)
    sphere("bn_moon", 1.6, (-6, 9.7, 11), mat("moon_glow", (1, 1, 0.9), 0.5, emit=(1, 1, 0.85), estr=5.0), seg=20, coll=c)
    light("bn_key", "AREA", (-6, 3, 12), 6000, (0.55, 0.65, 1.0), 8, coll=c, target=(0, 5, 2))
    light("bn_fill", "AREA", (6, -6, 8), 2500, (0.7, 0.75, 1.0), 8, coll=c, target=(0, 5, 3))
    return c


def kids_with_eggs(t0, t1, n=5, area=((-10, 10), (-30, -18)), cols=None, walk=False, glow=False):
    cols = cols or ["#8a8d93", "#a05fd6", "#e8574a", "#4aa5e8", "#f2c14e", "#63c06a"]
    out = []
    for i in range(n):
        k = townie(120 + i, t0, t1, "happy")
        x = area[0][0] + (area[0][1] - area[0][0]) * i / max(1, n - 1)
        y = random.uniform(*area[1])
        k.pose(t0, loc=(x, y, 0), rot=random.uniform(-25, 25))
        k.act(t0 + 0.1 + 0.05 * i, "hold")
        egg_hold(k, cols[i % len(cols)], 0.5 if i % 2 == 0 else 0.0)
        out.append(k)
    return out


def maya(t0, t1, expr="happy"):
    return story._live(chars.girl("Maya"), t0, t1, expr)


def adult_row(t0, t1, n=5, y=-28, grin=True):
    out = []
    for i in range(n):
        a = mom(t0, t1, "grin") if i % 2 == 0 else dadc(t0, t1, "grin")
        out.append(a)
    return out


# ================================================================== SHOTS
@S(1, 0, 3, "HOOK: kids across town carrying glowing eggs")
def s01(t0, t1):
    yard(t0, t1)
    kids_with_eggs(t0, t1, 6, ((-14, 14), (-26, -16)))
    E = eddie(t0, t1, "happy")
    E.pose(t0, loc=(0, -21, 0), rot=0)
    E.act(t0, "hold")
    egg_hold(E, "#8a8d93")
    cam = Cam()
    cam.key(t0, (6, -44, 14), (0, -21, 4.0), lens=22, focus=24.0, fstop=4)
    cam.key(t0 + 1.0, (2.5, -34, 7.5), (0, -21, 4.0), lens=28, focus=14.0, fstop=3.5, ease="EASE_OUT")
    cam.key(t1, (0.6, -29.5, 5.8), (0, -21.2, 3.8), lens=38, focus=8.0, fstop=3)
    cam.handheld(1.2)
    sfx(t0 + 0.05, "whoosh", 0.7)
    sfx(t0 + 1.2, "ding", 0.6)


@S(2, 3, 8, "every kid gets an egg: teacher hands out eggs in a line")
def s02(t0, t1):
    yard(t0, t1)
    T = teach(t0, t1, "happy")
    T.pose(t0, loc=(0, -26, 0), rot=180)
    for i in range(4):
        k = townie(130 + i, t0, t1, "joy")
        x = -6 + i * 4
        k.pose(t0, loc=(x, -34, 0), rot=0)
        k.act(t0 + 0.2 + 0.3 * i, "cheer", expr="joy")
        e = egg_hold(k, ["#a05fd6", "#4aa5e8", "#f2c14e", "#8a8d93"][i], 0.4)
        sets.set_obj_visible(e, t0 + 0.1 + 0.3 * i, False)
        sets.set_obj_visible(e, t0 + 0.2 + 0.3 * i, True)
        sfx(t0 + 0.2 + 0.3 * i, "pop", 0.5)
    cam = Cam()
    cam.key(t0, (-12, -42, 4.5), (-3, -33, 4.5), lens=26, focus=12.0, fstop=4)
    cam.key(t1, (12, -42, 5.0), (3, -33, 4.5), lens=26, focus=12.0, fstop=4)
    cam.handheld(1.0)
    sfx(t0, "whoosh", 0.5)


@S(3, 8, 12, "on their tenth birthday: Eddie with a cake and a 10")
def s03(t0, t1):
    home(t0, t1)
    cake("bcake", (0, 0, 2.3), 0.35)
    sign("ten", "10", 1.6, 1.6, (0, 0.2, 8.0), "-Y", fg="#ffffff", bg="#e8574a", emit=0.5)
    E = eddie(t0, t1, "joy")
    E.pose(t0, loc=(0, 1.2, 0), rot=0, armL=(40, 20), armR=(40, 20))
    E.act(t0 + 0.2, "cheer", expr="joy")
    cam = Cam()
    cam.push(t0, t1, (0, 1.2, 4.6), 13.0, 8.5, yaw=-14, pitch=8, lens=28, yaw1=10, fstop=3.5)
    cam.handheld(1.0)
    confetti("bd", (0, 1, 10), (6, 4, 3), t0 + 0.2, 1.4, n=60, seed=3)
    sfx(t0, "cheer", 0.6)
    sfx(t0 + 0.3, "confetti", 0.8)


@S(4, 12, 18, "and nobody knows what will hatch: kids stare at wobbling eggs")
def s04(t0, t1):
    home(t0, t1, 0.4)
    E = eddie(t0, t1, "sus")
    E.pose(t0, loc=(0, 0.5, 0), rot=0, armL=(80, 8), armR=(80, 8))
    e = egg_hold(E, "#8a8d93", 0.0, 1.0)
    for i in range(6):
        e.keyframe_insert("rotation_euler", frame=F(t0 + 0.4 + i * 0.3))
        e.rotation_euler[1] = math.radians(14 if i % 2 else -14)
    sign("q", "?", 1.8, 2.2, (2.0, -1.0, 8.4), "-Y", fg="#ffffff", bg="#7a4ad6", emit=0.6)
    cam = Cam()
    cam.push(t0, t1, (0, 0.5, 4.6), 11.0, 5.5, yaw=-8, pitch=6, lens=32, yaw1=10, fstop=3)
    cam.crash(w(16), 32, 46, 0.1)
    cam.handheld(1.2)
    sfx(t0 + 0.3, "click", 0.7)
    sfx(w(16), "rise", 0.7)


@S(5, 18, 23, "You must carry it everywhere: Eddie walks with an egg")
def s05(t0, t1):
    yard(t0, t1)
    E = eddie(t0, t1, "happy")
    E.walk(t0, t1, (-6, -22, 0), (6, -22, 0), rate=2.4)
    egg_hold(E, "#8a8d93")
    for i in range(3):
        k = townie(140 + i, t0, t1, "happy")
        k.walk(t0, t1, (-9 + i * 3, -27 - i, 0), (3 + i * 3, -27 - i, 0), rate=2.2)
        egg_hold(k, ["#a05fd6", "#4aa5e8", "#e8574a"][i], 0.3)
    cam = Cam()
    cam.key(t0, (-10, -40, 5.5), (-5, -22, 4.0), lens=26, focus=20.0, fstop=4)
    cam.key(t1, (6, -40, 5.0), (4, -22, 4.0), lens=26, focus=20.0, fstop=4)
    cam.handheld(1.0)
    sfx(t0, "footsteps", 0.6)
    sfx(t0 + 0.2, "whoosh", 0.5)


@S(6, 23, 26, "for thirty days: 30 DAYS card")
def s06(t0, t1):
    day_card("30 DAYS", t0, t1, (0.1, 0.35, 0.3))
    sfx(t0 + 0.02, "whoosh", 0.7)
    sfx(t0 + 0.12, "thud", 0.8)


@S(7, 26, 29, "Keep it warm: egg tucked into a hoodie, warm light")
def s07(t0, t1):
    home(t0, t1, 0.3)
    light("warm", "POINT", (0, -3, 6), 1200, (1.0, 0.6, 0.3), 2.0)
    E = eddie(t0, t1, "smile")
    E.pose(t0, loc=(0, 1.2, 0), rot=0, armL=(80, -35), armR=(80, -35))
    egg_hold(E, "#8a8d93")
    cam = Cam()
    cam.push(t0, t1, (0, 1.2, 4.2), 9.0, 5.0, yaw=12, pitch=4, lens=32, yaw1=-8, fstop=3)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "aww", 0.7)


@S(8, 29, 34, "Tarasic's egg is sparkly purple")
def s08(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "joy")
    T.pose(t0, loc=(0, -22, 0), rot=0)
    T.act(t0 + 0.1, "hold", expr="joy")
    egg_hold(T, "#a05fd6", 1.2)
    sparkles("sp", (0, -23.5, 4.2), t0, t1, 14, 1.6)
    cam = Cam()
    cam.push(t0, t1, (0, -23.4, 4.4), 10.0, 5.0, yaw=-16, pitch=4, lens=30, yaw1=14, fstop=3)
    cam.crash(w(32), 30, 42, 0.1)
    cam.handheld(1.2)
    sfx(t0 + 0.2, "sparkle", 0.9)
    sfx(w(33), "ding", 0.7)


@S(9, 34, 38, "He named it Nugget: name sign pops up")
def s09(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "grin")
    T.pose(t0, loc=(0, -22, 0), rot=0)
    T.act(t0 + 0.1, "hold", expr="grin")
    egg_hold(T, "#a05fd6", 1.2)
    sg = sign("nug", "NUGGET", 4.0, 1.4, (0, -22.6, 8.4), "-Y", fg="#ffffff", bg="#a05fd6", emit=0.8)
    sets.set_obj_visible(sg, t0, False)
    sets.set_obj_visible(sg, w(37) - 0.05, True)
    cam = Cam()
    cam.push(t0, t1, (0, -22.4, 5.4), 12.0, 7.5, yaw=10, pitch=2, lens=28, yaw1=-8, fstop=3)
    cam.crash(w(37), 28, 40, 0.1)
    cam.handheld(1.0)
    sfx(w(37), "pop", 0.9)
    sfx(w(37), "sparkle", 0.7)


@S(10, 38, 45, "and sleeps with it in his hoodie: Tarasic asleep in bed")
def s10(t0, t1):
    bedroom_night()
    T = tarasic(t0, t1, "sleepy")
    T.pose(t0, loc=(0, 5.5, 2.6), rot=0, torso=(0, 0, 0), legL=(80, 3), legR=(80, -3), armL=(80, -35), armR=(80, -35))
    egg_hold(T, "#a05fd6", 1.0)
    sparkles("sp", (0, 4.0, 5.8), t0, t1, 10, 1.3)
    cam = Cam()
    cam.key(t0, (-9, -6, 8.5), (0, 5.5, 4.2), lens=28, focus=16.0, fstop=3)
    cam.key(t1, (-4, -1.5, 7.0), (0, 5.5, 4.4), lens=34, focus=9.0, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(0.6)
    sfx(t0, "aww", 0.5)
    sfx(t0 + 1.0, "sparkle", 0.4)


@S(11, 45, 50, "Mine is plain gray: Eddie holds a dull gray egg")
def s11(t0, t1):
    home(t0, t1, 0.4)
    E = eddie(t0, t1, "bored")
    E.pose(t0, loc=(0, 0.5, 0), rot=0, armL=(80, -20), armR=(80, -20))
    egg_hold(E, "#6a6d73", 0.0, 1.0)
    cam = Cam()
    cam.push(t0, t1, (0, 0.5, 4.4), 10.0, 5.2, yaw=-12, pitch=4, lens=30, yaw1=8, fstop=3)
    cam.handheld(0.9)
    sfx(t0 + 0.3, "thud", 0.6)
    sfx(t0 + 0.8, "crickets", 0.4)


@S(12, 50, 57, "and Dad says it looks like a rock: Dad examines egg, then a real rock")
def s12(t0, t1):
    home(t0, t1, 0.5)
    D_ = dadc(t0, t1, "sus")
    D_.pose(t0, loc=(0, 1.0, 0), rot=0, armR=(95, -10), armL=(30, 8))
    E = egg("rockegg", (0, -0.8, 4.0), "#6a6d73", 1.0)
    rk = sphere("realrock", 0.9, (3.0, -1.0, 4.0), mat("rock", hexc("#6f7075"), 0.9), (1.1, 0.9, 0.8), seg=10)
    D_.act(w(53), "point", expr="sus")
    cam = Cam()
    cam.push(t0, t1, (1.4, 0.5, 4.6), 12.0, 7.0, yaw=-10, pitch=4, lens=28, yaw1=12, fstop=3.5)
    cam.handheld(1.0)
    sfx(w(55), "thud", 0.7)
    sfx(w(56), "rimshot", 0.7)


@S(13, 57, 63, "Every night I whisper to it: bedtime whisper")
def s13(t0, t1):
    bedroom_night()
    E = eddie(t0, t1, "smile")
    E.pose(t0, loc=(0, 5.5, 2.6), rot=0, legL=(80, 3), legR=(80, -3), armL=(80, -30), armR=(80, -30))
    egg_hold(E, "#6a6d73", 0.0)
    lips(E, w(59), w(63))
    cam = Cam()
    cam.key(t0, (6, -6, 9.0), (0, 5.5, 6.5), lens=28, focus=14.0, fstop=3)
    cam.key(t1, (3.0, -2.5, 8.0), (0, 5.5, 6.6), lens=36, focus=9.0, fstop=2.8, ease="EASE_IN_OUT")
    cam.handheld(0.6)
    sfx(t0 + 0.2, "wind", 0.3)
    sfx(w(60), "chat", 0.2)


@S(14, 63, 67, "Please be something cool: wish, sparkle")
def s14(t0, t1):
    bedroom_night()
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0, 5.5, 2.6), rot=0, legL=(80, 3), legR=(80, -3), armL=(80, -30), armR=(80, -30))
    egg_hold(E, "#6a6d73", 0.0)
    sparkles("wish", (0, 4.0, 7.0), t0, t1, 12, 1.4)
    cam = Cam()
    cam.push(t0, t1, (0, 5.5, 7.0), 9.0, 5.2, yaw=-6, pitch=3, lens=38, yaw1=6, fstop=2.4)
    cam.handheld(0.8)
    sfx(t0 + 0.3, "sparkle", 0.8)
    sfx(t0 + 0.4, "rise", 0.6)


@S(15, 67, 70, "DAY 10 card")
def s15(t0, t1):
    day_card("DAY 10", t0, t1, (0.35, 0.15, 0.45))
    sfx(t0 + 0.02, "whoosh", 0.7)
    sfx(t0 + 0.1, "thud", 0.8)


@S(16, 70, 77, "Tarasic's egg hatched into a blue dragon: crack, dragon appears")
def s16(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "gasp")
    T.pose(t0, loc=(0, -22, 0), rot=0)
    T.act(t0 + 0.1, "hold", expr="gasp")
    e = egg_hold(T, "#a05fd6", 1.2)
    tb = w(73) + 0.1
    hide_tree(e, tb, False)
    dg = dragon("nugget", (0, -23.5, 4.1), 0.7)
    for ob in [dg] + list(dg.children_recursive):
        sets.set_obj_visible(ob, tb - 0.1, False)
        sets.set_obj_visible(ob, tb, True)
    sparkles("hb", (0, -23.5, 4.2), tb, t1, 16, 2.0)
    T.act(tb + 0.1, "cheer", expr="joy")
    cam = Cam()
    cam.push(t0, t1, (0, -23.0, 4.4), 10.0, 5.5, yaw=-14, pitch=4, lens=28, yaw1=14, fstop=3)
    cam.crash(tb, 28, 42, 0.1)
    cam.handheld(1.3)
    sfx(tb - 0.3, "click", 0.8)
    sfx(tb, "pop", 1.0)
    sfx(tb + 0.05, "sparkle", 0.9)


@S(17, 77, 84, "the size of a loaf of bread: dragon beside a loaf")
def s17(t0, t1):
    yard(t0, t1)
    box("bread", (2.4, 1.2, 1.0), (1.3, -22.4, 0.5), mat("bread", hexc("#d9a24a"), 0.7), 0.4)
    dg = dragon("nugget", (-1.0, -22.4, 0.9), 0.7)
    dg.rotation_euler[2] = math.radians(-20)
    cam = Cam()
    cam.key(t0, (0, -31.0, 3.4), (0.1, -22.4, 0.9), lens=28, focus=8.6, fstop=2.6)
    cam.key(t1, (3.0, -29.0, 2.2), (0.1, -22.4, 0.9), lens=28, focus=7.2, fstop=2.6, ease="EASE_IN_OUT")
    cam.handheld(0.9)
    sfx(t0 + 0.1, "boing", 0.6)
    sfx(w(81), "ding", 0.6)


@S(18, 84, 90, "Then Maya's hatched into a dolphin")
def s18(t0, t1):
    yard(t0, t1)
    M_ = maya(t0, t1, "gasp")
    M_.pose(t0, loc=(0, -22, 0), rot=0)
    M_.act(t0 + 0.1, "hold", expr="gasp")
    e = egg_hold(M_, "#f09ac2", 0.8)
    tb = w(89) - 0.05
    hide_tree(e, tb, False)
    dl = dolphin("dol", (0, -24.0, 4.6), 0.5)
    for ob in [dl] + list(dl.children_recursive):
        sets.set_obj_visible(ob, tb - 0.1, False)
        sets.set_obj_visible(ob, tb, True)
    sparkles("hm", (0, -24.0, 4.6), tb, t1, 14, 2.0)
    cam = Cam()
    cam.push(t0, t1, (0, -23.0, 4.6), 10.0, 5.5, yaw=14, pitch=4, lens=28, yaw1=-12, fstop=3)
    cam.crash(tb, 28, 40, 0.1)
    cam.handheld(1.2)
    sfx(tb, "pop", 1.0)
    sfx(tb, "sparkle", 0.9)


@S(19, 90, 95, "that swam through the air: dolphin loops over the kids")
def s19(t0, t1):
    yard(t0, t1)
    kids_with_eggs(t0, t1, 4, ((-8, 8), (-28, -24)), cols=["#e8574a", "#4aa5e8", "#f2c14e", "#63c06a"])
    dl = dolphin("dol", (-8, -24, 6), 1.3)
    dl.keyframe_insert("location", frame=F(t0))
    dl.location = (0, -22, 9.5)
    dl.keyframe_insert("location", frame=F((t0 + t1) / 2))
    dl.location = (8, -24, 6.5)
    dl.keyframe_insert("location", frame=F(t1))
    dl.rotation_euler[2] = math.radians(-90)
    cam = Cam()
    cam.orbit(t0, t1, (0, -24, 6.5), 22.0, -25, 25, pitch=8, lens=24, fstop=4)
    cam.handheld(0.9)
    sfx(t0, "whoosh", 0.7)
    sfx(t0 + 0.6, "sparkle", 0.6)


@S(20, 95, 98, "By day twenty-five: DAY 25 card")
def s20(t0, t1):
    day_card("DAY 25", t0, t1, (0.45, 0.2, 0.1))
    sfx(t0 + 0.02, "whoosh", 0.7)
    sfx(t0 + 0.1, "thud", 0.8)


@S(21, 98, 103, "every kid had a creature: kids with dragons, dolphins, cats")
def s21(t0, t1):
    yard(t0, t1)
    cols = ["#3a8fe8", "#e8574a", "#63c06a", "#f2c14e", "#9b6ad6"]
    for i in range(5):
        k = townie(150 + i, t0, t1, "joy")
        x = -9 + i * 4.5
        k.pose(t0, loc=(x, -24, 0), rot=random.uniform(-15, 15))
        k.act(t0 + 0.1 * i, "cheer", expr="joy")
        if i % 2 == 0:
            dragon(f"dr{i}", (x + 1.6, -25.4, 1.8), 0.45, cols[i], rot=random.uniform(-30, 30))
        else:
            dolphin(f"dl{i}", (x, -25.0, 6.8), 0.35, ["#6fb3e0", "#f09ac2"][i % 2], rot=random.uniform(-40, 40))
    cam = Cam()
    cam.key(t0, (-14, -44, 5.0), (-4, -24, 3.6), lens=24, focus=22.0, fstop=4)
    cam.key(t1, (14, -44, 5.5), (4, -24, 3.6), lens=24, focus=22.0, fstop=4)
    cam.handheld(1.0)
    sfx(t0, "cheer", 0.7)
    sfx(t0 + 0.4, "sparkle", 0.6)
    sfx(t0 + 1.0, "pigeon", 0.4)


@S(22, 103, 107, "Mine stayed a rock: Eddie alone, others walk away")
def s22(t0, t1):
    yard(t0, t1)
    E = eddie(t0, t1, "bored")
    E.pose(t0, loc=(0, -22, 0), rot=0, armL=(80, -20), armR=(80, -20))
    egg_hold(E, "#6a6d73")
    for i in range(3):
        k = townie(160 + i, t0, t1, "joy")
        k.walk(t0, t1, (-3 + i * 3, -26, 0), (-14 + i * 14, -40, 0), rate=2.4)
    cam = Cam()
    cam.push(t0, t1, (0, -22.4, 4.4), 8.0, 11.0, yaw=0, pitch=4, lens=30, fstop=3)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "thud", 0.7)
    sfx(t0 + 0.8, "crickets", 0.6)


@S(23, 107, 112, "Then I noticed something strange: sus close-up")
def s23(t0, t1):
    yard(t0, t1)
    E = eddie(t0, t1, "sus")
    E.pose(t0, loc=(0, -22, 0), rot=-8)
    E.act(t0 + 0.1, "think", expr="sus")
    cam = Cam()
    cam.push(t0, t1, (0, -22.4, 4.8), 8.0, 3.8, yaw=18, pitch=4, lens=34, yaw1=-6, fstop=2.8)
    cam.crash(w(110), 34, 48, 0.1)
    cam.handheld(1.0)
    sfx(t0, "rise", 0.7)
    sfx(w(110), "thud", 0.8)


@S(24, 112, 117, "The creatures copied their kids: mirrored poses")
def s24(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "smug")
    T.pose(t0, loc=(-1.7, -22, 0), rot=10)
    nug = dragon("nugget", (1.9, -22.4, 3.3), 1.2, rot=-10)
    for i in range(4):
        tt = t0 + 0.2 + i * 0.35
        T.act(tt, ["cross", "point", "cheer", "shrug"][i])
        nug.rotation_euler[2] = math.radians(-10 + (14 if i % 2 else -14))
        nug.keyframe_insert("rotation_euler", index=2, frame=F(tt))
    cam = Cam()
    cam.push(t0, t1, (0, -22.2, 4.0), 15.0, 11.0, yaw=0, pitch=5, lens=28, fstop=4)
    cam.handheld(1.0)
    for i in range(4):
        sfx(t0 + 0.2 + i * 0.35, "click", 0.6)


@S(25, 117, 122, "Nugget bragged exactly like Tarasic")
def s25(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "smug")
    T.pose(t0, loc=(-1.7, -22, 0), rot=10)
    T.act(t0 + 0.1, "cross", expr="smug")
    lips(T, t0, t1)
    nug = dragon("nugget", (1.9, -22.4, 3.3), 1.2, rot=-10)
    noise(nug, "rotation_euler", 2, 0.12, 6)
    cam = Cam()
    cam.push(t0, t1, (0, -22.2, 4.0), 15.0, 10.0, yaw=-6, pitch=4, lens=28, yaw1=8, fstop=3.5)
    cam.crash(w(120), 28, 36, 0.1)
    cam.handheld(1.1)
    sfx(t0 + 0.2, "snort", 0.7)
    sfx(w(121), "ding", 0.6)


@S(26, 122, 128, "Maya's dolphin giggled in her laugh")
def s26(t0, t1):
    yard(t0, t1)
    M_ = maya(t0, t1, "joy")
    M_.pose(t0, loc=(-1.7, -22, 0), rot=10)
    laugh(M_, t0, t1, belly=True)
    dl = dolphin("dol", (1.9, -22.4, 5.0), 0.7, rot=-30)
    dl.keyframe_insert("location", frame=F(t0))
    dl.location = (1.9, -22.4, 5.7)
    dl.keyframe_insert("location", frame=F((t0 + t1) / 2))
    dl.location = (1.9, -22.4, 5.0)
    dl.keyframe_insert("location", frame=F(t1))
    cam = Cam()
    cam.push(t0, t1, (0, -22.2, 4.6), 14.0, 10.0, yaw=-6, pitch=4, lens=28, yaw1=8, fstop=3.5)
    cam.handheld(1.2)
    sfx(t0, "kids_laugh", 0.8)
    sfx(t0 + 0.6, "snort", 0.5)


@S(27, 128, 131, "And the kids? Eddie looks around")
def s27(t0, t1):
    yard(t0, t1)
    E = eddie(t0, t1, "sus")
    E.pose(t0, loc=(0, -22, 0), rot=0)
    E.pose(t0 + 0.1, head=(25, 0, 0))
    E.pose(t0 + 0.6, head=(-25, 0, 0))
    cam = Cam()
    cam.whip(t0, t0 + 0.25, (-5, -29, 5.0), (0, -22, 4.6), (4, -28, 5.0), (0.5, -22, 4.6))
    cam.push(t0 + 0.25, t1, (0.5, -22.4, 4.6), 6.5, 4.6, yaw=10, pitch=3, lens=34, fstop=2.8)
    cam.handheld(1.0)
    sfx(t0, "whoosh", 0.6)
    sfx(w(130), "rise", 0.5)


@S(28, 131, 134, "Maya stopped laughing: Maya flat, dolphin laughs alone")
def s28(t0, t1):
    yard(t0, t1)
    M_ = maya(t0, t1, "joy")
    M_.pose(t0, loc=(-1.7, -22, 0), rot=10)
    M_.face(t0 + 0.4, eyes="down", mouth="flat")
    dl = dolphin("dol", (1.9, -22.4, 5.2), 0.7, rot=-30)
    noise(dl, "location", 2, 0.4, 5)
    cam = Cam()
    cam.push(t0, t1, (0, -22.2, 4.6), 12.0, 8.0, yaw=-8, pitch=3, lens=30, yaw1=8, fstop=3)
    cam.handheld(0.9)
    sfx(t0, "kids_laugh", 0.6)
    sfx(t0 + 0.5, "crickets", 0.6)


@S(29, 134, 137, "Tarasic stopped talking: blank face")
def s29(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "happy")
    T.pose(t0, loc=(0, -22, 0), rot=0)
    T.face(t0 + 0.4, eyes="normal", mouth="flat")
    cam = Cam()
    cam.push(t0, t1, (0, -22.4, 4.8), 8.0, 3.6, yaw=-10, pitch=3, lens=36, yaw1=6, fstop=2.6)
    cam.handheld(0.7)
    sfx(t0 + 0.4, "glitch", 0.6)


@S(30, 137, 141, "Nugget talked for him: dragon speaks, boy mute")
def s30(t0, t1):
    yard(t0, t1)
    T = tarasic(t0, t1, "neutral")
    T.pose(t0, loc=(-1.7, -22, 0), rot=10)
    T.face(t0, eyes="normal", mouth="flat")
    nug = dragon("nugget", (1.9, -22.4, 3.4), 1.2, rot=-10)
    for i in range(6):
        nug.rotation_euler[0] = math.radians(10 if i % 2 else -6)
        nug.keyframe_insert("rotation_euler", index=0, frame=F(t0 + 0.15 + i * 0.18))
    cam = Cam()
    cam.push(t0, t1, (0, -22.2, 4.2), 14.0, 8.5, yaw=0, pitch=3, lens=28, fstop=3)
    cam.handheld(0.8)
    sfx(t0 + 0.1, "snort", 0.5)
    sfx(t0 + 0.4, "glitch", 0.5)


@S(31, 141, 145, "The adults just smiled: row of grinning adults")
def s31(t0, t1):
    yard(t0, t1)
    for i in range(5):
        a = mom(t0, t1, "grin") if i % 2 == 0 else dadc(t0, t1, "grin")
        a.pose(t0, loc=(-9 + i * 4.5, -26, 0), rot=0)
        a.face(t0, eyes="wide", mouth="grin")
    cam = Cam()
    cam.push(t0, t1, (0, -26, 4.6), 18.0, 11.0, yaw=0, pitch=3, lens=26, fstop=4)
    cam.handheld(0.6)
    sfx(t0, "crickets", 0.5)
    sfx(t0 + 0.4, "rise", 0.5)


@S(32, 145, 150, "They grow up so fast: Mom close-up smile")
def s32(t0, t1):
    yard(t0, t1)
    M_ = mom(t0, t1, "grin")
    M_.pose(t0, loc=(0, -22, 0), rot=0)
    M_.face(t0, eyes="wide", mouth="grin")
    cam = Cam()
    cam.push(t0, t1, (0, -22.4, 4.8), 9.0, 3.4, yaw=8, pitch=3, lens=36, yaw1=-6, fstop=2.6)
    cam.handheld(0.7)
    sfx(t0 + 0.2, "aww", 0.7)
    sfx(w(148), "glitch", 0.5)


@S(33, 150, 152, "Day thirty: DAY 30 card")
def s33(t0, t1):
    day_card("DAY 30", t0, t1, (0.35, 0.1, 0.1))
    sfx(t0 + 0.02, "whoosh", 0.7)
    sfx(t0 + 0.1, "thud", 0.9)


@S(34, 152, 159, "I sat alone, holding my gray egg: dim room, slow crane")
def s34(t0, t1):
    home(t0, t1, 0.2)
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0, 3.5, 0.0), rot=0, armL=(80, -25), armR=(80, -25))
    egg_hold(E, "#6a6d73")
    cam = Cam()
    cam.key(t0, (7, -6, 4.0), (0, 3.5, 4.0), lens=26, focus=12.0, fstop=3)
    cam.key(t1, (3.0, -1.5, 7.5), (0, 3.2, 3.6), lens=30, focus=6.0, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(0.7)
    sfx(t0, "crickets", 0.6)
    sfx(t0 + 1.0, "wind", 0.3)


@S(35, 159, 164, "A tear dropped on it: macro tear on the egg")
def s35(t0, t1):
    home(t0, t1, 0.2)
    e = egg("e", (0, 0, 3.0), "#6a6d73", 1.4)
    tr = sphere("tear", 0.1, (0.0, -0.6, 5.6), mat("tear", (0.6, 0.8, 1.0), 0.05, emit=(0.5, 0.7, 1.0), estr=1.5), (1, 1, 1.4), seg=10)
    tr.keyframe_insert("location", frame=F(w(160)))
    tr.location = (0.0, -0.6, 4.4)
    tr.keyframe_insert("location", frame=F(w(162) + 0.2))
    sets.set_obj_visible(tr, w(162) + 0.3, False)
    sets.set_obj_visible(tr, w(160) - 0.1, False)
    sets.set_obj_visible(tr, w(160), True)
    cam = Cam()
    cam.push(t0, t1, (0, -0.6, 4.6), 7.0, 3.2, yaw=14, pitch=10, lens=44, yaw1=-8, fstop=2.2)
    cam.handheld(0.5)
    sfx(w(162), "click", 0.8)
    sfx(w(162), "clink", 0.5)


@S(36, 164, 165, "Crack!")
def s36(t0, t1):
    home(t0, t1, 0.2)
    e = egg("e", (0, 0, 3.0), "#6a6d73", 1.6)
    for i in range(6):
        c = box(f"crk{i}", (0.08, 0.04, 0.7 + 0.2 * (i % 3)), (0.3 * (i - 3) * 0.5, -1.05, 3.3 + 0.2 * (i % 2)), mat("crack", (0.02, 0.02, 0.02), 0.5), 0.01, rot=(0, 0, 25 * (i - 3)))
    light("flash", "POINT", (0, -4.0, 4.5), 200, (1, 0.95, 0.8), 1.0)
    cam = Cam()
    cam.push(t0, t1, (0, -1.0, 3.3), 9.0, 7.0, yaw=0, pitch=2, lens=40, fstop=2.0)
    cam.crash(t0, 40, 60, 0.08)
    cam.handheld(2.0)
    sfx(t0, "thud", 1.0)
    sfx(t0 + 0.02, "boom", 0.8)
    sfx(t0 + 0.03, "glitch", 0.6)


@S(37, 165, 172, "A tiny hand pushed through the shell")
def s37(t0, t1):
    home(t0, t1, 0.2)
    e = egg("e", (0, 0, 3.0), "#6a6d73", 1.6)
    hand = box("hand", (0.32, 0.32, 0.9), (0.2, -1.3, 3.6), mat("clone_skin", hexc("#f1dfc6"), 0.5), 0.07)
    hand.keyframe_insert("location", frame=F(t0 + 0.2))
    sets.set_obj_visible(hand, t0, False)
    sets.set_obj_visible(hand, t0 + 0.8, True)
    hand.location = (0.2, -2.2, 3.6)
    hand.keyframe_insert("location", frame=F(t1 - 0.2))
    for i in range(4):
        sh = box(f"shard{i}", (0.5, 0.15, 0.4), (-0.5 + i * 0.4, -1.2, 3.6 + (i % 2) * 0.4), mat("shard", hexc("#6a6d73"), 0.7), 0.03, rot=(0, 0, 20 * i))
        sets.set_obj_visible(sh, t0, False)
        sets.set_obj_visible(sh, t0 + 0.8, True)
    cam = Cam()
    cam.push(t0, t1, (0, -1.4, 3.5), 6.0, 3.2, yaw=-18, pitch=6, lens=40, yaw1=14, fstop=2.4)
    cam.handheld(0.8)
    sfx(t0 + 0.5, "paper", 0.8)
    sfx(t0 + 0.8, "pop", 0.8)
    sfx(t0 + 1.2, "rise", 0.6)


@S(38, 172, 179, "Out stepped a boy with my freckles: clone steps out")
def s38(t0, t1):
    home(t0, t1, 0.4)
    box("tbl", (7, 4, 0.5), (0, 0, 2.2), sets.wood("wood_tbl", "#8a5a34", "#b07a52", 2.0), 0.05)
    C = eddie(t0, t1, "grin")
    C.root.scale = (0.45, 0.45, 0.45)
    C.pose(t0, loc=(0, 0, 2.45), rot=0)
    C.pose(t0 + 0.5, loc=(0, -0.6, 2.45))
    C.act(t0 + 0.3, "cheer", expr="grin")
    e = egg("shell", (0.8, 0.8, 3.3), "#6a6d73", 1.3)
    cam = Cam()
    cam.push(t0, t1, (0, -0.3, 4.2), 8.0, 4.8, yaw=-14, pitch=6, lens=32, yaw1=12, fstop=2.8)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "pop", 0.8)
    sfx(t0 + 0.7, "footsteps", 0.4)


@S(39, 179, 183, "my crooked tooth: clone grin, tooth")
def s39(t0, t1):
    home(t0, t1, 0.4)
    C = eddie(t0, t1, "grin")
    C.pose(t0, loc=(0, 0, 0), rot=0)
    box("tooth", (0.14, 0.05, 0.22), (0.1, -0.62, 3.95), mat("tooth", (1, 1, 0.95), 0.3), 0.02, rot=(0, 0, 18), parent=C.head)
    cam = Cam()
    cam.push(t0, t1, (0, 0, 4.7), 5.0, 2.6, yaw=0, pitch=0, lens=48, fstop=2.0)
    cam.handheld(0.7)
    sfx(t0, "ding", 0.6)
    sfx(t0 + 0.2, "rise", 0.5)


@S(40, 183, 186, "and my yellow socks: yellow socks")
def s40(t0, t1):
    home(t0, t1, 0.5)
    C = eddie(t0, t1, "grin")
    C.pose(t0, loc=(0, 0, 0), rot=0, legL=(10, 4), legR=(-10, -4))
    My = mat("yellow_sock", hexc("#f2c14e"), 0.6)
    for piv, nm in ((C.hpL, "L"), (C.hpR, "R")):
        box("sock" + nm, (1.0, 1.02, 0.8), (0, 0, -1.6), My, 0.05, parent=piv)
    cam = Cam()
    cam.key(t0, (0.5, -5.5, 1.0), (0, 0, 1.0), lens=36, focus=5.5, fstop=2.2)
    cam.key(t1, (-0.8, -4.0, 1.4), (0, 0, 1.2), lens=36, focus=4.0, fstop=2.2, ease="EASE_OUT")
    cam.handheld(0.9)
    sfx(t0 + 0.1, "boing", 0.7)
    sfx(t0 + 0.2, "pop", 0.5)


@S(41, 186, 190, "He smiled at me: creepy smile")
def s41(t0, t1):
    home(t0, t1, 0.35)
    C = eddie(t0, t1, "grin")
    C.pose(t0, loc=(0, 0, 0), rot=0)
    C.face(t0, eyes="wide", mouth="grin")
    cam = Cam()
    cam.push(t0, t1, (0, 0, 4.7), 6.0, 3.0, yaw=0, pitch=0, lens=44, fstop=2.0)
    cam.handheld(0.5)
    sfx(t0, "rise", 0.6)
    sfx(t0 + 0.5, "crickets", 0.5)


@S(42, 190, 195, "Thanks for keeping me warm: clone talks")
def s42(t0, t1):
    home(t0, t1, 0.35)
    C = eddie(t0, t1, "grin")
    C.pose(t0, loc=(0, 0, 0), rot=0)
    lips(C, t0, t1)
    cam = Cam()
    cam.push(t0, t1, (0, 0, 4.7), 7.5, 4.2, yaw=-12, pitch=2, lens=38, yaw1=10, fstop=2.4)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "aww", 0.5)
    sfx(t0 + 0.8, "glitch", 0.4)


@S(43, 195, 200, "he said in my voice: Eddie reacts in horror")
def s43(t0, t1):
    home(t0, t1, 0.35)
    E = eddie(t0, t1, "gasp")
    E.pose(t0, loc=(0, 0, 0), rot=0)
    E.act(t0 + 0.1, "recoil", expr="terror")
    cam = Cam()
    cam.push(t0, t1, (0, 0, 4.7), 8.0, 3.8, yaw=14, pitch=2, lens=36, yaw1=-10, fstop=2.4)
    cam.crash(w(198), 36, 52, 0.1)
    cam.handheld(1.3)
    sfx(t0, "gasp", 0.8)
    sfx(w(198), "thud", 0.9)


@S(44, 200, 203, "He ran downstairs: clone runs down steps")
def s44(t0, t1):
    home(t0, t1, 0.55)
    for i in range(6):
        box(f"stair{i}", (6, 1.6, 0.6), (-3, 1.0 - i * 1.6, 5.4 - i * 0.9), mat("stair", hexc("#b07a52"), 0.6), 0.04)
    C = eddie(t0, t1, "joy")
    C.walk(t0, t1, (-3, 1.8, 5.8), (-3, -7.5, 0.4), rate=4.0, swing=45, arm=40)
    cam = Cam()
    cam.key(t0, (6, -6, 8.0), (-3, 0.5, 4.0), lens=26, focus=10.0, fstop=4)
    cam.key(t1, (4, -12, 3.0), (-3, -5, 2.0), lens=26, focus=10.0, fstop=4, ease="EASE_IN_OUT")
    cam.handheld(1.4)
    sfx(t0, "footsteps", 0.8)
    sfx(t0 + 0.2, "stomp", 0.5)


@S(45, 203, 207, "Mom! Dad! I'm hungry!: clone calls, parents turn")
def s45(t0, t1):
    home(t0, t1, 0.55)
    M_ = mom(t0, t1, "joy")
    D_ = dadc(t0, t1, "joy")
    M_.pose(t0, loc=(-3, 3, 0), rot=0)
    D_.pose(t0, loc=(3, 3, 0), rot=0)
    for p in (M_, D_):
        p.act(t0 + 0.4, "cheer", expr="joy")
    C = eddie(t0, t1, "joy")
    C.pose(t0, loc=(0, -4, 0), rot=180)
    C.act(t0 + 0.1, "cheer", expr="shout")
    lips(C, t0, t1, "shout")
    cam = Cam()
    cam.key(t0, (9, -12, 7.0), (0, 0, 4.4), lens=24, focus=15.0, fstop=3.5)
    cam.key(t1, (6, -8, 6.0), (0, 0, 4.4), lens=26, focus=10.0, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(1.2)
    sfx(t0, "cheer", 0.6)
    sfx(w(205), "aww", 0.7)


@S(46, 207, 212, "They hugged him so hard: family hug, egg in foreground")
def s46(t0, t1):
    home(t0, t1, 0.55)
    M_ = mom(t0, t1, "joy")
    D_ = dadc(t0, t1, "joy")
    C = eddie(t0, t1, "grin")
    M_.pose(t0, loc=(-1.6, 3, 0), rot=-30, armL=(85, -40), armR=(85, -40))
    D_.pose(t0, loc=(1.6, 3, 0), rot=30, armL=(85, -40), armR=(85, -40))
    C.pose(t0, loc=(0, 2, 0), rot=0)
    egg("watch", (-2.4, -5.8, 2.6), "#6a6d73", 0.5)
    cam = Cam()
    cam.key(t0, (-2.8, -8.5, 3.9), (0, 3, 4.2), lens=34, focus=(0, 3, 4), fstop=2.2)
    cam.key(t1, (-2.7, -7.2, 3.8), (0, 3, 4.2), lens=36, focus=(0, 3, 4), fstop=2.2, ease="EASE_IN_OUT")
    cam.handheld(0.7)
    sfx(t0, "aww", 0.8)
    sfx(t0 + 0.6, "cheer", 0.5)


@S(47, 212, 214, "I screamed: the gray egg has a face and screams")
def s47(t0, t1):
    home(t0, t1, 0.3)
    ef = egg_face("eggboy", (0, 0, 3.4), 1.0)
    D.objects["eggboy_m"].scale = (1.2, 1.0, 5.0)
    cam = Cam()
    cam.push(t0, t1, (0, -0.8, 3.6), 9.0, 6.0, yaw=0, pitch=2, lens=36, fstop=2.2)
    cam.crash(t0 + 0.1, 36, 52, 0.1)
    cam.handheld(1.8)
    sfx(t0, "gasp", 0.8)
    sfx(t0 + 0.2, "alarm", 0.5)


@S(48, 214, 217, "Nothing came out: silence")
def s48(t0, t1):
    home(t0, t1, 0.25)
    ef = egg_face("eggboy", (0, 0, 3.4), 1.0)
    D.objects["eggboy_m"].scale = (1.2, 1.0, 5.0)
    cam = Cam()
    cam.push(t0, t1, (0, -0.8, 3.6), 8.0, 6.0, yaw=-8, pitch=2, lens=36, yaw1=6, fstop=2.2)
    cam.handheld(0.5)
    sfx(t0 + 0.5, "crickets", 0.7)


@S(49, 217, 223, "My body felt smooth, round, cold: orbit the egg")
def s49(t0, t1):
    home(t0, t1, 0.2)
    light("cold", "POINT", (0, -3, 5), 1500, (0.4, 0.6, 1.0), 2.0)
    ef = egg_face("eggboy", (0, 0, 3.4), 1.0)
    D.objects["eggboy_m"].scale = (0.8, 1.0, 0.5)
    cam = Cam()
    cam.orbit(t0, t1, (0, 0, 3.6), 9.0, -50, 40, pitch=6, lens=36, fstop=2.4)
    cam.handheld(0.6)
    sfx(t0, "wind", 0.5)
    sfx(w(221), "thud", 0.6)


@S(50, 223, 229, "Mom picked me up gently: Mom lifts the egg")
def s50(t0, t1):
    home(t0, t1, 0.5)
    M_ = mom(t0, t1, "smile")
    M_.pose(t0, loc=(0, 3, 0), rot=0, armL=(85, -20), armR=(85, -20))
    M_.act(t0 + 0.2, "hold", expr="smile")
    ef = egg_face("eggboy", (0, 0.4, 1.8), 1.0)
    ef.keyframe_insert("location", frame=F(w(224)))
    ef.location = (0, 1.3, 4.0)
    ef.keyframe_insert("location", frame=F(w(227)))
    cam = Cam()
    cam.push(t0, t1, (0, 2.0, 4.0), 9.0, 5.0, yaw=8, pitch=-6, lens=30, yaw1=-8, fstop=2.8)
    cam.handheld(0.8)
    sfx(w(224), "aww", 0.6)
    sfx(w(226), "pop", 0.5)


@S(51, 229, 234, "and set me on the shelf: egg placed on the shelf, crane back")
def s51(t0, t1):
    home(t0, t1, 0.5)
    ef = egg_face("eggboy", (5.5, 8.5, 7.5), 0.8)
    sets.set_obj_visible(ef, t0, True)
    M_ = mom(t0, t1, "smile")
    M_.pose(t0, loc=(4, 5, 0), rot=180, armL=(120, -10), armR=(120, -10))
    cam = Cam()
    cam.key(t0, (4, -2, 6.5), (5.5, 8.5, 7.2), lens=30, focus=11.0, fstop=3)
    cam.key(t1, (0, -10, 7.5), (5.5, 8.5, 7.0), lens=24, focus=19.0, fstop=4, ease="EASE_IN_OUT")
    cam.handheld(0.7)
    sfx(t0 + 0.4, "place", 0.8)
    sfx(t0 + 0.7, "thud", 0.5)


@S(52, 234, 241, "Don't touch the rock, she told him")
def s52(t0, t1):
    home(t0, t1, 0.5)
    ef = egg_face("eggboy", (5.5, 8.5, 7.5), 0.8)
    M_ = mom(t0, t1, "angry")
    M_.pose(t0, loc=(3, 2, 0), rot=10)
    M_.act(t0 + 0.2, "point", expr="angry")
    lips(M_, w(238), t1)
    C = eddie(t0, t1, "grin")
    C.pose(t0, loc=(7, 2, 0), rot=-10)
    cam = Cam()
    cam.push(t0, t1, (5.5, 8.0, 7.2), 12.0, 7.5, yaw=-10, pitch=-6, lens=28, yaw1=10, fstop=3)
    cam.handheld(0.9)
    sfx(w(235), "thud", 0.8)
    sfx(w(237), "rimshot", 0.4)


@S(53, 241, 248, "Next spring, a new kid walked past")
def s53(t0, t1):
    town_scene()
    k = townie(180, t0, t1, "happy")
    k.walk(t0, t1, (-12, -22, 0), (10, -22, 0), rate=2.3)
    egg_hold(k, "#6a6d73")
    for i in range(6):
        sphere(f"bl{i}", 0.5, (-6 + i * 3, -27, 8 + (i % 2)), mat("blossom", hexc("#f9b8d0"), 0.6), seg=8)
    cam = Cam()
    cam.track(k, t0, t1, offset=(-2.5, -11.0, 1.8), look_up=4.0, lens=28, step=0.25, fstop=4.0)
    cam.handheld(0.9)
    sfx(t0, "footsteps", 0.5)
    sfx(t0 + 0.5, "sparkle", 0.4)


@S(54, 248, 253, "holding his own gray egg")
def s54(t0, t1):
    town_scene()
    k = townie(180, t0, t1, "happy")
    k.pose(t0, loc=(0, -22, 0), rot=0, armL=(80, -25), armR=(80, -25))
    egg_hold(k, "#6a6d73")
    cam = Cam()
    cam.push(t0, t1, (0, -23.4, 4.2), 10.0, 5.2, yaw=-14, pitch=4, lens=30, yaw1=12, fstop=3)
    cam.handheld(1.0)
    sfx(t0 + 0.2, "ding", 0.5)
    sfx(t0 + 0.6, "crickets", 0.5)


@S(55, 253, None, "He whispered to it, please be something cool: final close-up")
def s55(t0, t1):
    town_scene()
    k = townie(180, t0, t1, "smile")
    k.pose(t0, loc=(0, -22, 0), rot=0, armL=(80, -25), armR=(80, -25))
    egg_hold(k, "#6a6d73")
    lips(k, w(256), t1)
    cam = Cam()
    cam.push(t0, t1, (0, -23.4, 3.6), 7.5, 2.4, yaw=0, pitch=6, lens=34, lens1=52, fstop=2.2)
    cam.handheld(0.7)
    sfx(t0 + 0.2, "wind", 0.4)
    sfx(w(257), "sparkle", 0.8)
    sfx(w(259), "rise", 0.6)
