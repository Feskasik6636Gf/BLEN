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




# ------------------------------------------------------------------ story3 props
D13 = L_DESK
D12 = E_DESK


def numbers(extra=True):
    """Desk plaques on the desk FRONT edge (readable from the board side); desk 13 also gets one on the back."""
    n = 1
    for r in range(3):
        for k in range(4):
            x, y = -7.5 + k * 5.0, 7.0 - r * 5.5
            if (x, y) == D12:
                sign("dn12", "12", 1.1, 1.1, (x, y + 1.15, 4.4), "+Y", fg="#ffffff", bg="#2a3f9a", emit=0.3)
            elif (x, y) == D13:
                sign("dn13", "13", 1.1, 1.1, (x, y + 1.15, 4.4), "+Y", fg="#ffffff", bg="#b8312a", emit=0.9)
                sign("dn13b", "13", 1.2, 1.2, (x, y - 1.15, 4.6), "-Y", fg="#ffffff", bg="#b8312a", emit=0.9)
            else:
                sign(f"dn{n}", str(n), 0.9, 0.9, (x, y + 1.15, 4.3), "+Y", fg="#ffffff", bg="#2a3f9a", emit=0.3)
                n += 1


def front(cam, t0, t1, tgt, d0, d1, yaw=0, pitch=5, lens=30, yaw1=None, fstop=3):
    cam.push(t0, t1, tgt, d0, d1, yaw=180 + yaw, pitch=pitch, lens=lens, yaw1=None if yaw1 is None else 180 + yaw1, fstop=fstop)


def cls(t0, t1, kids=8, board="chalk_zero.png", cold=True):
    R, ks = class_scene(t0, t1, kids=kids, board=board)
    numbers()
    if cold:
        light("d13", "POINT", (D13[0], D13[1] - 1.0, 6.5), 500, (0.5, 0.65, 1.0), 2.0)
    return R, ks


def note(name, text, loc, t0, t1, w=3.0, h=2.0, bg="#f4ecd0", fg="#2a2a2a", emit=0.35, rot=0, face="-Y"):
    c = sign(name, text, w, h, loc, face, fg=fg, bg=bg, emit=emit, rot_extra=rot)
    sets.set_obj_visible(c, t0 - 0.1, False)
    sets.set_obj_visible(c, t0, True)
    noise(c, "location", 2, 0.12, 8)
    return c


def flicker_arms(ch, t0, t1, n=7):
    parts = [o for o in list(ch.shL.children) + list(ch.shR.children)]
    for i in range(n):
        tt = t0 + (t1 - t0) * i / n
        for o in parts:
            sets.set_obj_visible(o, tt, i % 2 == 0)
    for o in parts:
        sets.set_obj_visible(o, t1, False)


def ghost_boy(t0, t1, expr="grin"):
    c = chars.Char("NewBoy", skin="#e3ecff", shirt="#cfd9ff", pants="#b9c4ee", hair="short", hair_color="#e8eeff", face="kid")
    return story._live(c, t0, t1, expr)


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


def eddie_seat(t0, t1, expr="worried"):
    E = eddie(t0, t1, expr)
    W.sit(E, t0, D12)
    return E


# ================================================================== SHOTS
@S(1, 0, 3, "HOOK: push toward the empty desk")
def s01(t0, t1):
    R, ks = cls(t0, t1, 9)
    cam = Cam()
    cam.key(t0, (-2, -9.5, 7.5), (2, 8, 4.0), lens=22, focus=18.0, fstop=4)
    cam.key(t1, (5.5, -1.0, 7.5), (7.5, 7.0, 3.6), lens=26, focus=10.0, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(1.2)
    sfx(t0 + 0.05, "whoosh", 0.7)
    sfx(t0 + 1.4, "rise", 0.6)


@S(2, 3, 9, "every kid has a seat number: whip over the number plaques")
def s02(t0, t1):
    R, ks = cls(t0, t1, 8)
    cam = Cam()
    cam.key(t0, (-11, -8, 5.5), (-6, 10, 4.5), lens=26, focus=18.0, fstop=4)
    cam.key(t1, (11, -8, 5.5), (6, 10, 4.5), lens=26, focus=18.0, fstop=4)
    cam.handheld(1.0)
    for i in range(4):
        sfx(t0 + 0.4 + i * 0.5, "click", 0.5)
    sfx(t0, "whoosh", 0.5)


@S(3, 9, 15, "And seat thirteen is always empty")
def s03(t0, t1):
    R, ks = cls(t0, t1, 8)
    cam = Cam()
    cam.push(t0, t1, (7.5, 5.0, 4.2), 13.0, 8.0, yaw=-12, pitch=16, lens=28, yaw1=8, fstop=3)
    cam.crash(w(13), 28, 40, 0.1)
    cam.handheld(1.0)
    sfx(t0, "rise", 0.6)
    sfx(w(13), "thud", 0.9)


@S(4, 15, 18, "Nobody sits there: kids side-eye the empty desk")
def s04(t0, t1):
    R, ks = cls(t0, t1, 6)
    for k in ks:
        k.face(t0 + 0.2, "side_r")
    cam = Cam()
    front(cam, t0, t1, (5.5, 5.0, 4.8), 8.0, 5.5, yaw=15, pitch=4, lens=30, yaw1=-12)
    cam.handheld(1.0)
    sfx(t0, "crickets", 0.5)
    sfx(t0 + 0.5, "chat", 0.3)


@S(5, 18, 25, "Not even when the classroom is overflowing: crammed kids, still an empty chair")
def s05(t0, t1):
    R, ks = cls(t0, t1, 8)
    for i in range(7):
        k = townie(170 + i, t0, t1, "worried")
        x = -10 + i * 3.4
        k.pose(t0, loc=(x, 12.2, 0), rot=180 + random.uniform(-10, 10))
    cam = Cam()
    cam.key(t0, (-8, -9, 9.0), (4, 8, 3.5), lens=22, focus=20.0, fstop=4)
    cam.key(t1, (8, -9, 9.0), (-2, 8, 3.5), lens=22, focus=20.0, fstop=4)
    cam.handheld(1.0)
    sfx(t0, "crowd", 0.6)
    sfx(t0 + 1.5, "chat", 0.4)


@S(6, 25, 32, "Every morning, the teacher calls the roll")
def s06(t0, t1):
    R, ks = cls(t0, t1, 8)
    T = teach(t0, t1, "neutral")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.act(t0 + 0.2, "hold")
    box("rollbook", (1.4, 0.2, 1.8), (0, -1.0, -1.3), mat("rollbk", hexc("#8a2a2a"), 0.5), 0.05, parent=T.shR, rot=(0, 0, 0))
    lips(T, t0, t1)
    cam = Cam()
    cam.push(t0, t1, (-3, 11.0, 5.0), 17.0, 12.0, yaw=-6, pitch=16, lens=26, yaw1=10, fstop=3.5)
    cam.handheld(1.0)
    sfx(t0 + 0.3, "paper", 0.6)
    sfx(w(30), "click", 0.7)


@S(7, 32, 34, "Seat thirteen? teacher close-up")
def s07(t0, t1):
    R, ks = cls(t0, t1, 8)
    T = teach(t0, t1, "angry")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.act(t0 + 0.1, "point", expr="shout")
    lips(T, t0, t1, "shout")
    cam = Cam()
    cam.push(t0, t1, (-3, 11.0, 5.2), 6.0, 3.4, yaw=-6, pitch=2, lens=36, yaw1=6, fstop=2.6)
    cam.crash(t0 + 0.2, 36, 48, 0.1)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "thud", 0.8)


@S(8, 34, 39, "The whole class whispers, present")
def s08(t0, t1):
    R, ks = cls(t0, t1, 9)
    for k in ks:
        k.face(t0, "sus")
        k.talk(t0 + 0.8, t1, open_m="o", wide_m="talk", rest="flat", syll=0.2)
        k.pose(t0, head=(0, 6, 4))
    cam = Cam()
    cam.push(t0, t1, (0, 5.0, 4.5), 15.0, 10.0, yaw=0, pitch=14, lens=26, yaw1=0, fstop=4)
    cam.handheld(0.9)
    sfx(t0 + 0.8, "chat", 0.8)
    sfx(w(38), "wind", 0.5)


@S(9, 39, 42, "Nobody knows why: Eddie, new kid, shrugs")
def s09(t0, t1):
    R, ks = cls(t0, t1, 8)
    E = eddie_seat(t0, t1, "confused")
    E.act(t0 + 0.2, "shrug", expr="confused")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.0, 4.8), 8.0, 5.0, yaw=-20, pitch=4, lens=30, yaw1=15)
    cam.handheld(1.0)
    sfx(t0 + 0.2, "snort", 0.4)


@S(10, 42, 47, "I just moved here: Eddie walks in with a backpack")
def s10(t0, t1):
    R, ks = cls(t0, t1, 8)
    E = eddie(t0, t1, "happy", extras=("backpack:NEW",))
    E.walk(t0, t1, (-9, -6, 0), (2.5, 3.0, 0), rate=2.4)
    cam = Cam()
    cam.key(t0, (-11, -9.5, 8.5), (-6, -3, 4.5), lens=26, focus=8.0, fstop=3.5)
    cam.key(t1, (6, -9, 8.5), (1.5, 2.0, 4.5), lens=26, focus=12.0, fstop=3.5, ease="EASE_IN_OUT")
    cam.handheld(1.1)
    sfx(t0, "footsteps", 0.6)
    sfx(t0 + 0.8, "door", 0.4)


@S(11, 47, 51, "so I got seat twelve: sits at desk 12")
def s11(t0, t1):
    R, ks = cls(t0, t1, 8)
    E = eddie_seat(t0, t1, "happy")
    E.act(t0 + 0.3, "cheer", expr="happy")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.0, 5.0), 8.0, 5.0, yaw=-26, pitch=5, lens=30, yaw1=-8)
    cam.crash(w(50), 30, 42, 0.1)
    cam.handheld(1.0)
    sfx(t0 + 0.3, "place", 0.7)
    sfx(w(50), "ding", 0.6)


@S(12, 51, 54, "The first day: Eddie takes notes")
def s12(t0, t1):
    R, ks = cls(t0, t1, 8)
    E = eddie_seat(t0, t1, "happy")
    E.act(t0 + 0.1, "think", expr="smile")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.0, 4.8), 8.0, 5.5, yaw=20, pitch=5, lens=28, yaw1=0)
    cam.handheld(1.0)
    sfx(t0 + 0.2, "click", 0.5)


@S(13, 54, 58, "my chair kept sliding: Eddie slides toward desk 13")
def s13(t0, t1):
    R, ks = cls(t0, t1, 8)
    E = eddie_seat(t0, t1, "worried")
    sx, sy, sz = W.seat_pos(D12)
    E.pose(t0, loc=(sx, sy, sz), rot=180)
    E.pose(t0 + 1.0, loc=(sx + 2.5, sy, sz))
    E.pose(t1, loc=(sx + 4.0, sy, sz))
    E.act(t0 + 0.3, "recoil", expr="worried")
    cam = Cam()
    cam.key(t0, (3.5, 12.5, 6.4), (4.0, 5.0, 4.4), lens=26, focus=8.0, fstop=3)
    cam.key(t1, (6.5, 12.5, 6.4), (6.0, 5.0, 4.4), lens=26, focus=8.0, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(1.3)
    sfx(t0, "whoosh", 0.5)
    sfx(t0 + 0.3, "stomp", 0.4)


@S(14, 58, 62, "toward the empty desk: desk 13 glowing, POV")
def s14(t0, t1):
    R, ks = cls(t0, t1, 8)
    cam = Cam()
    cam.key(t0, (5.0, 2.0, 5.2), (7.5, 7.0, 3.8), lens=30, focus=6.0, fstop=2.6)
    cam.key(t1, (6.5, 4.0, 4.6), (7.5, 7.0, 3.8), lens=38, focus=3.2, fstop=2.4, ease="EASE_IN")
    cam.handheld(1.0)
    sfx(t0, "rise", 0.7)
    sfx(t0 + 0.6, "glitch", 0.5)


@S(15, 62, 68, "Tarasic whispered, don't look at it")
def s15(t0, t1):
    R, ks = cls(t0, t1, 6)
    E = eddie_seat(t0, t1, "worried")
    T = tarasic(t0, t1, "scared")
    T.pose(t0, loc=(-0.2, 5.0, 0.25), rot=180 - 20, legL=(85, 3), legR=(85, -3))
    T.act(t0 + 0.2, "lean", expr="scared")
    lips(T, w(63), w(67))
    cam = Cam()
    front(cam, t0, t1, (1.4, 5.0, 4.8), 8.0, 5.5, yaw=-16, pitch=5, lens=30, yaw1=14)
    cam.crash(w(65), 30, 42, 0.1)
    cam.handheld(1.1)
    sfx(t0 + 0.3, "chat", 0.6)
    sfx(w(65), "thud", 0.6)


@S(16, 68, 71, "It looks back: empty chair turns, red glow")
def s16(t0, t1):
    R, ks = cls(t0, t1, 6)
    light("red13", "POINT", (D13[0], D13[1] - 1.0, 5.5), 1200, (1.0, 0.25, 0.2), 2.0)
    cam = Cam()
    front(cam, t0, t1, (7.5, 6.0, 4.4), 7.0, 4.4, yaw=0, pitch=4, lens=34, fstop=2.4)
    cam.crash(t0 + 0.1, 34, 52, 0.1)
    cam.handheld(1.4)
    sfx(t0, "rise", 0.8)
    sfx(t0 + 0.1, "glitch", 0.8)
    sfx(t0 + 0.5, "thud", 0.8)


@S(17, 71, 74, "At lunch: empty classroom, Eddie sneaks in")
def s17(t0, t1):
    world((0.9, 0.9, 1.0), 0.5)
    R = W.classroom_day(board="chalk_zero.png")
    numbers()
    E = eddie(t0, t1, "sus")
    E.walk(t0, t1, (-6, -6, 0), (4.5, 3.5, 0), rate=2.2)
    cam = Cam()
    cam.key(t0, (-10, -9, 6.0), (-4, -2, 4.0), lens=24, focus=10.0, fstop=4)
    cam.key(t1, (9, -8, 6.0), (5, 3, 4.0), lens=24, focus=12.0, fstop=4, ease="EASE_IN_OUT")
    cam.handheld(1.0)
    sfx(t0, "footsteps", 0.5)
    sfx(t0 + 0.5, "crickets", 0.5)


@S(18, 74, 80, "I found a note on desk thirteen")
def s18(t0, t1):
    R, ks = cls(t0, t1, 0)
    note("n1", "?", (7.5, 5.4, 5.6), w(76), t1, 1.4, 1.6)
    E = eddie(t0, t1, "gasp")
    E.pose(t0, loc=(5.0, 3.0, 0), rot=facing((5.0, 3.0), (7.5, 5.5)) + 180 * 0)
    E.act(t0 + 0.3, "point", expr="gasp")
    cam = Cam()
    cam.push(t0, t1, (7.0, 5.6, 4.6), 9.0, 5.5, yaw=-18, pitch=6, lens=28, yaw1=12, fstop=2.8)
    cam.crash(w(76), 28, 40, 0.1)
    cam.handheld(1.0)
    sfx(w(76), "paper", 0.9)
    sfx(w(76), "pop", 0.6)


@S(19, 80, 84, "Your shoelace is untied: note close-up")
def s19(t0, t1):
    R, ks = cls(t0, t1, 0)
    note("n2", "YOUR SHOELACE\nIS UNTIED", (7.5, 5.6, 5.4), t0, t1, 3.2, 2.0)
    cam = Cam()
    cam.push(t0, t1, (7.5, 5.6, 5.4), 8.0, 4.2, yaw=0, pitch=2, lens=34, fstop=2.6)
    cam.handheld(0.9)
    sfx(t0, "ding", 0.6)
    sfx(t0 + 0.4, "sparkle", 0.5)


@S(20, 84, 86, "It was: Eddie looks down at his shoe, gasps")
def s20(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "gasp")
    E.pose(t0 + 0.2, head=(0, 28, 0))
    E.act(t0 + 0.1, "recoil", expr="gasp")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.0, 4.4), 6.5, 4.5, yaw=10, pitch=10, lens=36, yaw1=-8, fstop=2.4)
    cam.crash(t0 + 0.1, 36, 50, 0.1)
    cam.handheld(1.2)
    sfx(t0, "gasp", 0.7)
    sfx(t0 + 0.2, "thud", 0.7)


@S(21, 86, 92, "I wrote back, who are you?")
def s21(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "worried")
    E.act(t0 + 0.1, "think", expr="worried")
    note("n3", "WHO ARE\nYOU?", (2.5, 5.0, 7.4), w(89), t1, 2.4, 1.6, face="+Y")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.5, 5.8), 8.0, 5.5, yaw=-18, pitch=5, lens=30, yaw1=14)
    cam.handheld(1.0)
    sfx(t0 + 0.3, "click", 0.6)
    sfx(w(89), "pop", 0.6)


@S(22, 92, 98, "By morning, there was an answer: desk 13 glow, note appears")
def s22(t0, t1):
    R, ks = cls(t0, t1, 4)
    note("n4", "...", (7.5, 5.6, 5.6), w(96), t1, 1.4, 1.2)
    cam = Cam()
    cam.key(t0, (4.0, -3.0, 6.5), (7.5, 6.0, 4.0), lens=26, focus=10.0, fstop=3)
    cam.key(t1, (6.5, 0.5, 5.4), (7.5, 6.0, 4.4), lens=34, focus=6.0, fstop=2.6, ease="EASE_IN_OUT")
    cam.handheld(1.1)
    sfx(t0, "rise", 0.6)
    sfx(w(96), "paper", 0.8)
    sfx(w(96), "glitch", 0.6)


@S(23, 98, 104, "I used to be seat twelve: note close-up, Eddie shocked")
def s23(t0, t1):
    R, ks = cls(t0, t1, 0)
    note("n5", "I USED TO BE\nSEAT 12", (7.5, 5.6, 5.4), t0, t1, 3.4, 2.2, bg="#e8f0ff", fg="#2a3a8a", emit=0.6)
    cam = Cam()
    cam.push(t0, t1, (7.5, 5.6, 5.4), 9.0, 4.2, yaw=0, pitch=2, lens=34, fstop=2.6)
    cam.crash(w(100), 34, 50, 0.1)
    cam.handheld(1.0)
    sfx(t0 + 0.2, "ding", 0.7)
    sfx(w(102), "boom", 0.9)
    sfx(w(102), "rise", 0.7)


@S(24, 104, 109, "Every day, we traded notes: notes fly between the desks")
def s24(t0, t1):
    R, ks = cls(t0, t1, 6)
    E = eddie_seat(t0, t1, "happy")
    for i in range(6):
        c = plane(f"fly{i}", 0.9, 1.1, (7.5, 5.4, 5.0), mat("flynote", hexc("#f4ecd0"), 0.5, emit=hexc("#f4ecd0"), estr=0.3), rot=(90, 0, random.uniform(-30, 30)))
        a, b = (7.5, 5.4, 5.0), (2.5, 5.4, 5.0)
        if i % 2:
            a, b = b, a
        ts = t0 + i * 0.7
        sets.set_obj_visible(c, ts - 0.05, False)
        sets.set_obj_visible(c, ts, True)
        c.location = a
        c.keyframe_insert("location", frame=F(ts))
        c.location = (b[0], b[1], b[2] + 1.5)
        c.keyframe_insert("location", frame=F(ts + 0.35))
        c.location = b
        c.keyframe_insert("location", frame=F(ts + 0.65))
        sets.set_obj_visible(c, ts + 0.66, False)
        sfx(ts, "whoosh", 0.4)
    cam = Cam()
    cam.key(t0, (5.0, -7.0, 8.0), (5, 5.4, 5.0), lens=26, focus=13.0, fstop=4)
    cam.key(t1, (5.0, -5.0, 6.5), (5, 5.4, 5.0), lens=26, focus=11.0, fstop=4, ease="EASE_IN_OUT")
    cam.handheld(1.0)


@S(25, 109, 119, "He told me nobody had talked to him in years")
def s25(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "worried")
    note("n6", "NOBODY TALKED\nTO ME IN YEARS", (2.5, 5.0, 7.3), t0 + 0.2, t1, 3.0, 1.8, bg="#e8f0ff", fg="#2a3a8a", emit=0.5, face="+Y")
    E.act(t0 + 0.5, "slump", expr="worried")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.5, 6.0), 8.0, 6.0, yaw=-20, pitch=5, lens=28, yaw1=18)
    cam.handheld(0.8)
    sfx(t0 + 0.2, "paper", 0.6)
    sfx(t0 + 1.5, "crickets", 0.6)


@S(26, 119, 123, "He told me jokes: Eddie laughs")
def s26(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "joy")
    laugh(E, t0, t1, belly=True)
    note("n7", "KNOCK KNOCK", (2.5, 5.0, 7.2), t0, t1, 2.6, 1.1, face="+Y")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.2, 5.5), 8.0, 5.0, yaw=-12, pitch=5, lens=30, yaw1=12)
    cam.handheld(1.2)
    sfx(t0, "kids_laugh", 0.7)
    sfx(t0 + 0.3, "rimshot", 0.6)


@S(27, 123, 130, "He told me what the teacher hated: teacher fumes behind")
def s27(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "smile")
    T = teach(t0, t1, "angry")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.act(t0 + 0.2, "cross", expr="furious")
    note("n8", "SHE HATES\nCHALK DUST", (2.5, 5.0, 6.2), t0 + 0.3, t1, 3.0, 1.8)
    cam = Cam()
    cam.key(t0, (6, -4, 6.5), (0, 8.5, 4.0), lens=24, focus=14.0, fstop=3.5)
    cam.key(t1, (3, -2, 5.5), (-1, 9.5, 4.4), lens=28, focus=12.0, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(1.0)
    sfx(t0 + 0.2, "snort", 0.5)
    sfx(w(129), "thud", 0.6)


@S(28, 130, 134, "Then, one note changed: note turns red, lights flicker")
def s28(t0, t1):
    R, ks = cls(t0, t1, 0)
    light("red13", "POINT", (2.5, 4.0, 6.5), 1800, (1.0, 0.2, 0.15), 2.0)
    note("n9", "!!!", (2.5, 5.0, 5.6), t0, t1, 2.4, 2.0, bg="#7a1a1a", fg="#ffffff", emit=1.2)
    cam = Cam()
    cam.push(t0, t1, (2.5, 5.0, 5.2), 8.0, 4.4, yaw=-10, pitch=4, lens=32, yaw1=10, fstop=2.6)
    cam.handheld(1.4)
    sfx(t0, "rise", 0.8)
    sfx(t0 + 0.3, "glitch", 0.8)


@S(29, 134, 138, "Tomorrow, don't say present: note close-up")
def s29(t0, t1):
    R, ks = cls(t0, t1, 0)
    light("red13", "POINT", (2.5, 3.0, 6.5), 1800, (1.0, 0.2, 0.15), 2.0)
    note("n10", "TOMORROW,\nDON'T SAY\nPRESENT", (2.5, 5.0, 5.8), t0, t1, 3.6, 2.8, bg="#7a1a1a", fg="#ffffff", emit=1.2)
    cam = Cam()
    cam.push(t0, t1, (2.5, 5.0, 5.8), 9.0, 4.6, yaw=0, pitch=2, lens=32, fstop=2.6)
    cam.crash(t0 + 0.1, 32, 48, 0.1)
    cam.handheld(1.3)
    sfx(t0, "boom", 0.9)
    sfx(t0 + 0.1, "glitch", 0.7)


@S(30, 138, 140, "I laughed: nervous laugh")
def s30(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "grin")
    E.face(t0 + 0.4, "worried")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.0, 4.8), 7.0, 4.2, yaw=-12, pitch=4, lens=36, yaw1=8, fstop=2.6)
    cam.handheld(1.0)
    sfx(t0 + 0.1, "snort", 0.6)


@S(31, 140, 145, "That night, I couldn't sleep: bedroom")
def s31(t0, t1):
    bedroom_night()
    E = eddie(t0, t1, "worried")
    E.pose(t0, loc=(0, 5.5, 2.6), rot=0, legL=(80, 3), legR=(80, -3), armL=(70, -20), armR=(70, -20))
    cam = Cam()
    cam.key(t0, (7, -6, 9.0), (0, 5.5, 6.5), lens=28, focus=14.0, fstop=3)
    cam.key(t1, (3.0, -2.5, 8.0), (0, 5.5, 6.6), lens=36, focus=9.0, fstop=2.8, ease="EASE_IN_OUT")
    cam.handheld(0.7)
    sfx(t0, "crickets", 0.6)
    sfx(w(143), "wind", 0.4)


@S(32, 145, 153, "In the morning, the teacher called the roll")
def s32(t0, t1):
    R, ks = cls(t0, t1, 8)
    T = teach(t0, t1, "neutral")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.act(t0 + 0.2, "hold")
    box("rollbook", (1.4, 0.2, 1.8), (0, -1.0, -1.3), mat("rollbk", hexc("#8a2a2a"), 0.5), 0.05, parent=T.shR)
    lips(T, w(149), t1)
    cam = Cam()
    cam.push(t0, t1, (-3, 11.0, 5.0), 14.0, 9.0, yaw=-10, pitch=6, lens=28, yaw1=8, fstop=3.5)
    cam.handheld(1.0)
    sfx(t0, "whoosh", 0.5)
    sfx(w(150), "paper", 0.6)


@S(33, 153, 155, "Seat twelve? teacher stares")
def s33(t0, t1):
    R, ks = cls(t0, t1, 8)
    T = teach(t0, t1, "angry")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.face(t0, eyes="wide", mouth="grin")
    cam = Cam()
    cam.push(t0, t1, (-3, 11.0, 5.2), 6.0, 3.4, yaw=-6, pitch=2, lens=36, yaw1=6, fstop=2.6)
    cam.crash(t0 + 0.1, 36, 50, 0.1)
    cam.handheld(1.0)
    sfx(t0, "thud", 0.8)


@S(34, 155, 159, "Everyone looked at me: all heads turn")
def s34(t0, t1):
    R, ks = cls(t0, t1, 9)
    for k in ks:
        k.pose(t0 + 0.2, head=(-50 if k.root.location[0] > 2.5 else 50, 0, 0))
        k.face(t0 + 0.2, "sus")
    E = eddie_seat(t0, t1, "scared")
    cam = Cam()
    cam.key(t0, (-1.0, 13.0, 7.5), (2.5, 2.0, 4.3), lens=26, focus=12.0, fstop=3)
    cam.key(t1, (2.5, 12.5, 6.5), (2.5, 2.0, 4.3), lens=26, focus=11.0, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(1.1)
    sfx(t0 + 0.1, "whoosh", 0.5)
    sfx(t0 + 0.2, "rise", 0.6)


@S(35, 159, 162, "I stayed silent: sweating Eddie")
def s35(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "scared")
    E.face(t0, eyes="terror", mouth="flat")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.0, 4.8), 7.0, 4.2, yaw=-10, pitch=3, lens=38, yaw1=8, fstop=2.4)
    cam.handheld(1.4)
    sfx(t0, "crickets", 0.7)


@S(36, 162, 164, "Seat twelve? again")
def s36(t0, t1):
    R, ks = cls(t0, t1, 0)
    T = teach(t0, t1, "angry")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.face(t0, eyes="wide", mouth="grin")
    cam = Cam()
    cam.push(t0, t1, (-3, 11.0, 5.2), 6.0, 3.4, yaw=-6, pitch=2, lens=38, yaw1=6, fstop=2.4)
    cam.handheld(1.2)
    sfx(t0, "thud", 0.9)
    sfx(t0 + 0.1, "glitch", 0.6)


@S(37, 164, 169, "She repeated, her smile stretching: grin grows")
def s37(t0, t1):
    R, ks = cls(t0, t1, 0)
    T = teach(t0, t1, "grin")
    T.pose(t0, loc=(-3, 11.5, 0), rot=0)
    T.face(t0, eyes="wide", mouth="grin")
    hd = T.head
    hd.keyframe_insert("scale", frame=F(t0))
    hd.scale = (1.5, 1.0, 1.0)
    hd.keyframe_insert("scale", frame=F(t1))
    cam = Cam()
    cam.push(t0, t1, (-3, 11.0, 5.0), 7.0, 3.0, yaw=0, pitch=2, lens=40, fstop=2.4)
    cam.handheld(1.0)
    sfx(t0, "rise", 0.8)
    sfx(t0 + 1.0, "glitch", 0.6)


@S(38, 169, 173, "My chair slid backward")
def s38(t0, t1):
    R, ks = cls(t0, t1, 6)
    E = eddie_seat(t0, t1, "terror")
    sx, sy, sz = W.seat_pos(D12)
    E.pose(t0, loc=(sx, sy, sz), rot=180)
    E.pose(t1, loc=(sx, sy - 5.0, sz))
    E.act(t0 + 0.2, "brace", expr="terror")
    cam = Cam()
    cam.key(t0, (4.5, 12.5, 6.8), (2.5, 4.0, 4.2), lens=26, focus=9.0, fstop=3.5)
    cam.key(t1, (3.5, 12.5, 6.8), (2.5, 0.5, 4.2), lens=26, focus=12.0, fstop=3.5, ease="EASE_IN")
    cam.handheld(1.6)
    sfx(t0, "whoosh", 0.7)
    sfx(t0 + 0.1, "stomp", 0.6)


@S(39, 173, 181, "The desk thirteen lit up with a note")
def s39(t0, t1):
    R, ks = cls(t0, t1, 0)
    light("glow13", "POINT", (D13[0], D13[1] - 1.0, 6.0), 2200, (0.6, 0.8, 1.0), 2.0)
    note("n11", "...", (7.5, 5.6, 5.4), w(176), t1, 1.6, 1.4, bg="#e8f0ff", emit=0.9)
    cam = Cam()
    cam.key(t0, (3.5, -3.0, 6.0), (7.5, 6.0, 4.4), lens=26, focus=11.0, fstop=3)
    cam.key(t1, (6.5, 0.0, 5.2), (7.5, 6.0, 4.6), lens=34, focus=6.5, fstop=2.6, ease="EASE_IN_OUT")
    cam.handheld(1.1)
    sfx(t0, "rise", 0.7)
    sfx(w(176), "sparkle", 0.9)
    sfx(w(176), "paper", 0.7)


@S(40, 181, 183, "Good luck: note close-up")
def s40(t0, t1):
    R, ks = cls(t0, t1, 0)
    light("glow13", "POINT", (D13[0], D13[1] - 1.0, 6.0), 2200, (0.6, 0.8, 1.0), 2.0)
    note("n12", "GOOD\nLUCK", (7.5, 5.6, 5.4), t0, t1, 3.0, 2.2, bg="#e8f0ff", fg="#2a3a8a", emit=0.9)
    cam = Cam()
    cam.push(t0, t1, (7.5, 5.6, 5.4), 8.0, 4.4, yaw=0, pitch=2, lens=34, fstop=2.6)
    cam.crash(t0 + 0.1, 34, 48, 0.1)
    cam.handheld(1.0)
    sfx(t0, "ding", 0.8)
    sfx(t0 + 0.1, "boom", 0.7)


@S(41, 183, 187, "My hands turned see-through: arms flicker and vanish")
def s41(t0, t1):
    R, ks = cls(t0, t1, 0)
    E = eddie_seat(t0, t1, "terror")
    E.pose(t0, armL=(88, 8), armR=(88, 8))
    flicker_arms(E, t0 + 0.3, t1 - 0.2, 8)
    cam = Cam()
    cam.key(t0, (1.0, 10.5, 5.6), (2.5, 4.0, 3.4), lens=30, focus=7.0, fstop=2.6)
    cam.key(t1, (2.0, 8.5, 4.8), (2.5, 4.0, 3.4), lens=36, focus=4.5, fstop=2.4, ease="EASE_IN")
    cam.handheld(1.3)
    sfx(t0, "glitch", 0.9)
    sfx(t0 + 0.8, "glitch", 0.9)
    sfx(t0 + 1.4, "rise", 0.8)


@S(42, 187, 195, "A new boy appeared in my chair, smiling")
def s42(t0, t1):
    R, ks = cls(t0, t1, 7)
    G = ghost_boy(t0, t1, "grin")
    W.sit(G, t0, D12)
    ta = w(190)
    W2.appear(G, ta, t0)
    W2.poof("pf", (2.5, 4.0, 5.0), ta, 1.0)
    G.face(ta + 0.3, "grin")
    cam = Cam()
    front(cam, t0, t1, (2.5, 5.0, 4.6), 8.0, 5.0, yaw=-12, pitch=4, lens=30, yaw1=10, fstop=2.8)
    cam.crash(ta, 30, 42, 0.1)
    cam.handheld(1.0)
    sfx(ta, "poof", 1.0)
    sfx(ta + 0.1, "sparkle", 0.7)


@S(43, 195, None, "The class whispered, all together in my voice, present: finale")
def s43(t0, t1):
    R, ks = cls(t0, t1, 9)
    G = ghost_boy(t0, t1, "grin")
    W.sit(G, t0, D12)
    for k in ks:
        k.face(t0, "grin")
        k.talk(w(202) - 0.3, t1, open_m="talk", wide_m="talk_wide", rest="grin", syll=0.2)
        k.pose(t0, head=(0, 0, 0))
    light("cold", "POINT", (2.5, 3.0, 7.0), 900, (0.5, 0.7, 1.0), 2.0)
    cam = Cam()
    cam.key(t0, (-4.0, 13.0, 8.0), (2.5, 1.0, 4.2), lens=24, focus=14.0, fstop=3.5)
    cam.key(t1, (2.5, 12.0, 6.0), (2.5, 3.5, 4.4), lens=32, focus=8.5, fstop=3, ease="EASE_IN_OUT")
    cam.handheld(0.9)
    sfx(t0, "wind", 0.5)
    sfx(w(197), "chat", 0.9)
    sfx(w(203), "rise", 0.9)
    sfx(w(203) + 0.4, "boom", 0.9)
