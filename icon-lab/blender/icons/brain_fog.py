"""Icon #39 brain fog, final (brief 54): sketch G1 of icons/brain_fog_sketches.py. The brain is built by that
code unchanged (traced from refs/symptoms/ref-trouble-focusing.png). The fog is new: a soft, low relief card
in front of the brain whose mask (incl. the thin streaks), colour, brightness and alpha come straight from
the reference crop; very matte, semi-transparent, blurred edges.
  python3 icons/brain_fog.py trace     -> icons/brain_fog_trace/fog2.npz   (system python: numpy, scipy, PIL)
  python3 icons/brain_fog.py compare   -> out/fog-vs-ref.png               (reference left, ours right)
  ./render.sh brain_fog
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)
REF = os.path.join(HERE, "..", "..", "refs", "symptoms", "ref-trouble-focusing.png")
TR = os.path.join(HERE, "brain_fog_trace")
FS = 3                                # fog fields at 3x reference resolution
CROP = (68, 112, 322, 232)            # cloud crop in the reference (x0, y0, x1, y1)
ALPHA_CORE, ALPHA_EDGE = 0.90, 0.84   # opacity in the body / at thin streaks and edges
H_PX, LOBE_PX = 7.0, 3.0              # relief of the card in reference px
FOG_Y = -0.245                        # card plane in front of the brain (camera = -Y)
SAT, VAL, WARM = 1.12, 1.02, (1.0, 1.0, 0.99)
STREAKS = ((262, 311, 160.0, 5.2), (262, 311, 188.5, 8.5), (256, 301, 213.0, 5.0),      # right: top, middle, bottom
           (83, 135, 178.0, 5.2), (101, 140, 201.0, 4.5))                                # left: top, bottom
EMIT = 0.65                           # share of the reference colour shown unlit (keeps its brightness)


def trace():
    from scipy import ndimage as ndi
    import trace_kit as tk
    a = tk.load_rgb(REF)
    h, w = a.shape[:2]
    r, g = a[..., 0], a[..., 1]
    L = a.mean(axis=2)
    box = np.zeros((h, w), bool)
    box[CROP[1]:CROP[3], CROP[0]:CROP[2]] = True
    white = ndi.binary_dilation(a.min(axis=2) >= 246, iterations=2)
    raw = (((r - g <= 30) & (a.min(axis=2) < 244)) | ((r - g <= 48) & ~white)) & box   # incl. the pink-tinted, see-through
    # streaks over the brain, but not the brain's own antialiased outline against the white tile
    raw = ndi.binary_closing(raw, structure=np.ones((1, 9), bool)) | raw   # bridge streaks along their direction
    lab, n = ndi.label(ndi.binary_dilation(raw, iterations=2))        # keep the cloud and the streaks near it
    big = lab == (1 + np.argmax(ndi.sum(raw, lab, range(1, n + 1))))
    fog = raw & big
    fog = ndi.binary_closing(fog, iterations=1) | fog
    # streaks: the traced ones are ragged (see-through in the reference), so the thin parts are dropped and
    # each streak is redrawn as a clean rounded wisp measured on the reference (x0, x1, y, radius in ref px)
    Y, X = np.mgrid[0:h, 0:w]
    disc = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.2
    fog = ndi.binary_fill_holes(ndi.binary_opening(fog, structure=disc))
    wisp = np.zeros((h, w), bool)
    for x0, x1, y, rad in STREAKS:
        wisp |= np.hypot(X - np.clip(X, x0 + rad, x1 - rad), Y - y) <= rad
    fog[:, 284:] = False                                             # right of the body: only the three clean streaks
    fog = ndi.gaussian_filter((fog | wisp).astype(float), 2.2) > 0.5   # fillets where the streaks leave the body
    fog |= ndi.binary_erosion(wisp)
    fog = ndi.binary_fill_holes(fog)
    d = ndi.distance_transform_edt(fog)
    core = np.clip(d / 7.0, 0, 1)
    thin = ndi.gaussian_filter(np.clip((66 - (r - g)) / 40.0, 0.5, 1.0), 2.0)   # the pinker the reference pixel, the thinner the fog
    thin = np.maximum(thin, ndi.gaussian_filter(wisp.astype(float), 1.5))  # the redrawn streaks stay visible
    alpha = ndi.gaussian_filter(fog * thin, 0.9) * (ALPHA_EDGE + (ALPHA_CORE - ALPHA_EDGE) * core)
    inner = ndi.binary_erosion(fog, iterations=1) & (r - g <= 20) & (a.min(axis=2) < 231)   # colour: pure fog pixels only, spread outward
    idx = ndi.distance_transform_edt(~inner, return_distances=False, return_indices=True)
    rgb = np.stack([ndi.gaussian_filter(a[..., c][idx[0], idx[1]].astype(float), 1.0) for c in range(3)], -1) / 255.0
    grey = rgb.mean(axis=2, keepdims=True)
    rgb = np.clip((grey + (rgb - grey) * SAT) * VAL * np.array(WARM), 0, 1)           # the lit render washes the tint out a little
    m = fog.astype(float)
    hp = L - ndi.gaussian_filter(L * m, 12.0) / np.maximum(ndi.gaussian_filter(m, 12.0), 1e-3)
    hp = ndi.gaussian_filter(np.where(fog, hp, 0), 2.5)
    lobes = np.clip(hp / np.percentile(np.abs(hp[fog]), 92), -1, 1) * np.clip(d / 6.0, 0, 1)
    t = np.clip(ndi.gaussian_filter(m, 3.0) * 1.15, 0, 1)
    height = H_PX * np.sqrt(t * (2 - t)) * np.clip(d / 3.0, 0.35, 1) + LOBE_PX * lobes
    up = lambda F: np.clip(ndi.zoom(F.astype(float), FS, order=3), F.min(), F.max()).astype(np.float32)
    np.savez_compressed(os.path.join(TR, "fog2.npz"), alpha=up(alpha), height=up(ndi.gaussian_filter(height, 1.0)),
                        rgb=np.stack([up(rgb[..., c]) for c in range(3)], -1))
    ys, xs = np.nonzero(fog)
    print("fog px", int(fog.sum()), "bbox", xs.min(), ys.min(), xs.max(), ys.max())


def compare():
    """out/fog-vs-ref.png: cloud crop of the reference (left) next to the same crop of our tile (right)."""
    from PIL import Image, ImageDraw, ImageFont
    Z = 5
    ref = Image.open(REF).convert("RGB")
    ours = Image.open(os.path.join(ROOT, "out", "brain-fog", "brain-fog.png")).convert("RGBA")
    bb = ours.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    ours = ours.crop(bb)
    # our render shows brain + fog: place it on the same union box (traced masks) in reference px
    F, G = np.load(os.path.join(TR, "fields.npz")), np.load(os.path.join(TR, "fog2.npz"))
    m = F["brain"] > 0
    m[np.nonzero(G["alpha"] > 0.03)[0] // FS, np.nonzero(G["alpha"] > 0.03)[1] // FS] = True
    ys, xs = np.nonzero(m)
    ux0, uy0, ux1, uy1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    f = (ux1 - ux0) / ours.width
    o = Image.new("RGBA", ref.size, (255, 255, 255, 255))
    small = ours.resize((int(round(ours.width * f)), int(round(ours.height * f))), Image.LANCZOS)
    o.alpha_composite(small, (ux0, uy0 + ((uy1 - uy0) - small.height) // 2))
    cw, ch = (CROP[2] - CROP[0]) * Z, (CROP[3] - CROP[1]) * Z
    im = Image.new("RGB", (2 * cw + 60, ch + 80), "#F3F2EF")
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 30)
    for i, (src, name) in enumerate(((ref, "reference"), (o.convert("RGB"), "ours"))):
        im.paste(src.crop(CROP).resize((cw, ch), Image.LANCZOS), (20 + i * (cw + 20), 60))
        d.text((20 + i * (cw + 20), 16), name, font=font, fill="#222222")
    im.save(os.path.join(ROOT, "out", "fog-vs-ref.png"))
    print("compare", os.path.join(ROOT, "out", "fog-vs-ref.png"))


if len(sys.argv) > 1 and sys.argv[-1] in ("trace", "compare") and "--" not in sys.argv:
    trace() if sys.argv[-1] == "trace" else compare()
    sys.exit(0)

import bpy  # noqa: E402
import brain_fog_sketches as s  # noqa: E402  (brain code, unchanged)
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402


def fog_card(F):
    al, hg, rgb = F["alpha"], F["height"], F["rgb"]
    ys, xs = np.nonzero(al > 0.004)
    y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3
    al, hg, rgb = al[y0:y1, x0:x1], hg[y0:y1, x0:x1], rgb[y0:y1, x0:x1]
    H, W = al.shape
    Y, X = np.mgrid[0:H, 0:W]
    px, py = (X + x0 + 0.5) / FS, (Y + y0 + 0.5) / FS
    co = np.stack([(px - s.ORIGIN[0]) * s.SCALE, FOG_Y - hg * s.SCALE, (s.ORIGIN[1] - py) * s.SCALE], -1).reshape(-1, 3)
    i = (Y[:-1, :-1] * W + X[:-1, :-1]).ravel()
    faces = np.stack([i, i + W, i + W + 1, i + 1], 1)
    keep = (al.ravel()[faces] > 0.004).any(axis=1)
    faces = faces[keep]
    used = np.unique(faces)
    remap = -np.ones(H * W, int)
    remap[used] = np.arange(len(used))
    me = bpy.data.meshes.new("Fog")
    me.from_pydata(co[used].tolist(), [], remap[faces].tolist())
    me.update()
    me.shade_smooth()
    col = np.ones((len(used), 4), dtype=np.float32)
    c = rgb.reshape(-1, 3)[used]
    col[:, :3] = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    col[:, 3] = np.clip(al.ravel()[used], 0, 1)
    me.color_attributes.new("fog", "FLOAT_COLOR", "POINT").data.foreach_set("color", col.ravel())
    obj = bpy.data.objects.new("Fog", me)
    bpy.context.scene.collection.objects.link(obj)
    mat = bpy.data.materials.new("FogMatte")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    out, attr = N("ShaderNodeOutputMaterial"), N("ShaderNodeAttribute")
    attr.attribute_name = "fog"
    dif, em, tr = N("ShaderNodeBsdfDiffuse"), N("ShaderNodeEmission"), N("ShaderNodeBsdfTransparent")
    L(attr.outputs["Color"], dif.inputs["Color"])
    L(attr.outputs["Color"], em.inputs["Color"])
    body, mix = N("ShaderNodeMixShader"), N("ShaderNodeMixShader")
    body.inputs["Fac"].default_value = EMIT
    L(dif.outputs["BSDF"], body.inputs[1])
    L(em.outputs["Emission"], body.inputs[2])
    L(attr.outputs["Alpha"], mix.inputs["Fac"])
    L(tr.outputs["BSDF"], mix.inputs[1])
    L(body.outputs["Shader"], mix.inputs[2])
    L(mix.outputs["Shader"], out.inputs["Surface"])
    obj.data.materials.append(mat)
    return obj


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(ROOT, "out", "brain-fog")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    brain = s.build("G0")[0]                                 # the G1 brain, exactly as in the sketch
    fog = fog_card(np.load(os.path.join(TR, "fog2.npz")))
    objs = [brain, fog]
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    sk.pain_lights()                                         # scene as in brain_fog_sketches.main
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    sk.finish(objs, out_dir, "brain-fog", {"Brain": (1, 0, 0), "Fog": (0, 0, 1)})


main()
