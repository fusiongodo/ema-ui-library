"""Trace kit (plain python: numpy, PIL, scipy; no bpy): masks from a reference tile and their
signed distance fields. Used by icons/<id>_trace.py; Blender then inflates the fields with
symptom_kit.inflate_outline. Brief 48.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def load_rgb(png):
    return np.asarray(Image.open(png).convert("RGB")).astype(int)


def _largest(m):
    lab, n = ndi.label(m)
    if n == 0:
        return m
    return lab == (1 + np.argmax(ndi.sum(m, lab, range(1, n + 1))))


def trace_mask(png, rule, seed=None, box=None):
    """Bool mask (h, w) from a reference png.
    rule 'lilac': lilac pixels (b - g > 25 and b > 150).
    rule 'body': everything that is not the near-white tile (flood fill of the background from
        `seed` (x, y), default the four tile corners inset 12 %) and not lilac; holes filled.
    rule 'dark': dark grey pixels (min channel < 192) that are not lilac, inside `box`
        (x0, y0, x1, y1), largest part.
    A callable rule gets the (h, w, 3) int array and returns a bool mask."""
    a = load_rgb(png)
    h, w = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lilac = (b - g > 25) & (b > 150)
    if callable(rule):
        return rule(a)
    if rule == "lilac":
        return _largest(ndi.binary_opening(lilac, iterations=1))
    if rule == "body":
        white = a.min(axis=2) >= 247
        lab, _ = ndi.label(white)
        seeds = [seed] if seed else [(int(w * fx), int(h * fy)) for fx in (0.12, 0.88) for fy in (0.12, 0.88)]
        bg = np.isin(lab, [lab[y, x] for x, y in seeds if lab[y, x]])
        m = ~bg & ~ndi.binary_dilation(lilac, iterations=2)
        m = _largest(ndi.binary_opening(m, iterations=2))
        return ndi.binary_fill_holes(m)
    if rule == "dark":
        m = (a.min(axis=2) < 192) & ~ndi.binary_dilation(lilac, iterations=2)
        if box:
            k = np.zeros_like(m)
            k[box[1]:box[3], box[0]:box[2]] = True
            m &= k
        return ndi.binary_fill_holes(_largest(ndi.binary_opening(m, iterations=1)))
    raise ValueError(rule)


def signed_distance(mask, smooth=1.2):
    """Distance field in px, positive inside, lightly smoothed (rounds the pixel stairs)."""
    d = ndi.distance_transform_edt(mask) - ndi.distance_transform_edt(~mask)
    d = np.where(d > 0, d - 0.5, d + 0.5)
    return ndi.gaussian_filter(d, smooth).astype(np.float32)


def pillow_h2(mask, height=0.8, smooth=1.0):
    """Squared height field (px^2) of a smooth inflation: Poisson solve lap(u) = -1 inside the
    mask, u = 0 on the outline; h^2 = H^2 u / max(u), H = height x largest inside distance.
    No creases along the medial axis (unlike the plain distance field). Outside: negative, falling
    linearly with the distance, so the zero level is the outline."""
    from scipy.sparse import lil_matrix
    from scipy.sparse.linalg import spsolve
    idx = -np.ones(mask.shape, int)
    ys, xs = np.nonzero(mask)
    idx[ys, xs] = np.arange(len(ys))
    A = lil_matrix((len(ys), len(ys)))
    A.setdiag(4.0)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        j = idx[np.clip(ys + dy, 0, mask.shape[0] - 1), np.clip(xs + dx, 0, mask.shape[1] - 1)]
        ok = j >= 0
        A[np.nonzero(ok)[0], j[ok]] = -1.0
    u = np.zeros(mask.shape)
    u[ys, xs] = spsolve(A.tocsr(), np.ones(len(ys)))
    H = height * ndi.distance_transform_edt(mask).max()
    h2 = H * H * u / u.max()
    edge = mask & ~ndi.binary_erosion(mask)
    g0 = np.median(h2[edge])                       # h^2 one px inside the outline ~ slope per px
    out = ndi.distance_transform_edt(~mask)
    h2 = np.where(mask, h2 - 0.5 * g0, -g0 * (out - 0.5))
    return ndi.gaussian_filter(h2, smooth).astype(np.float32)


def save_mask(mask, path):
    Image.fromarray((mask * 255).astype(np.uint8)).save(path)


def iou(a, b):
    return float((a & b).sum()) / float((a | b).sum())


def ear_relief(shape, outline, height=4.5, rim=6.0, open_x=(160.0, 177.0), bowl=None, ss=4, smooth=1.0):
    """Height field (ref px, at ss x resolution) of a low relief ear traced from the reference:
    `outline` = closed list of (x, y) ref px around the raised pad (rounded by corner cutting).
    The pad rises from the outline with a quarter-circle rim of width `rim` to `height` and runs
    out flush towards the face between open_x[0] (full height) and open_x[1] (zero).
    bowl = (cx, cy, rx, ry, depth): shallow dip inside. Returns (field, ss)."""
    from PIL import ImageDraw
    p = np.asarray(outline, dtype=float)
    for _ in range(4):                                   # Chaikin: smooth closed curve
        q = np.roll(p, -1, axis=0)
        p = np.stack([0.75 * p + 0.25 * q, 0.25 * p + 0.75 * q], axis=1).reshape(-1, 2)
    h, w = shape
    im = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(im).polygon([(x * ss, y * ss) for x, y in p], fill=255)
    m = np.asarray(im) > 0
    d = ndi.distance_transform_edt(m) / ss
    t = np.clip(d / rim, 0, 1)
    e = height * np.sqrt(t * (2 - t))
    X, Y = np.meshgrid((np.arange(w * ss) + 0.5) / ss, (np.arange(h * ss) + 0.5) / ss)
    u = np.clip((open_x[1] - X) / (open_x[1] - open_x[0]), 0, 1)
    e = e * u * u * (3 - 2 * u)
    if bowl:
        cx, cy, rx, ry, depth = bowl
        e = e - depth * np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2)) * (e > 0)
    return ndi.gaussian_filter(np.maximum(e, 0), smooth * ss).astype(np.float32), ss


def ear_tint(relief, ss, light=(0.6, 0.8), shadow=(-2.0, 3.0), bowl=None):
    """Tint weights (0..1, same grid as the relief) that paint the reference's light onto the ear:
    `light` = rim slopes facing the upper left (image vector pointing away from the light),
    `dark` = lower rim slopes + a soft cast shadow of the pad offset by `shadow` px + the bowl
    (cx, cy, rx, ry, weight). Returns (light, dark)."""
    gy, gx = np.gradient(relief.astype(float))
    s = (gx * light[0] + gy * light[1]) * ss
    lit = ndi.gaussian_filter(np.clip(s / 1.2, 0, 1), 0.7 * ss)
    m = (relief > 0.12 * relief.max()).astype(float)
    cast = ndi.shift(m, (shadow[1] * ss, shadow[0] * ss), order=1)
    cast = ndi.gaussian_filter(cast, 1.6 * ss) * (1 - ndi.gaussian_filter(m, 0.8 * ss))
    dark = np.maximum(np.clip(-gy * ss / 1.5, 0, 1) * 0.7,   # only the lower rim, not the run-out
                      np.clip(cast * 1.6, 0, 1))
    if bowl:
        h, w = relief.shape
        X, Y = np.meshgrid((np.arange(w) + 0.5) / ss, (np.arange(h) + 0.5) / ss)
        cx, cy, rx, ry, wt = bowl
        dark = np.maximum(dark, wt * np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2)))
    return lit.astype(np.float32), ndi.gaussian_filter(dark, 0.6 * ss).astype(np.float32)
