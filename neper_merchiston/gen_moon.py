"""Procedural, fairly realistic Moon (waxing gibbous) as seen in a small telescope."""
import numpy as np
from PIL import Image, ImageFilter

S = 640
rng = np.random.default_rng(3)
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
x = (xx - S / 2 + 0.5) / (S / 2 - 6)
y = (yy - S / 2 + 0.5) / (S / 2 - 6)
r2 = x * x + y * y
inside = r2 < 1
z = np.sqrt(np.clip(1 - r2, 0, 1))


def fractal(octaves=6, base=4):
    out = np.zeros((S, S), np.float32)
    amp = 1.0
    for o in range(octaves):
        n = base * 2 ** o
        g = rng.standard_normal((n + 1, n + 1)).astype(np.float32)
        im = Image.fromarray(g).resize((S, S), Image.BICUBIC)
        out += amp * np.asarray(im)
        amp *= 0.55
    return out / np.abs(out).max()


noise = fractal()
noise2 = fractal(5, 6)

# --- maria (dark basaltic plains), approximate near-side layout, north up
maria = [(-0.25, -0.40, 0.30, 0.25), (0.20, -0.38, 0.17, 0.17), (0.33, -0.08, 0.22, 0.17), (0.70, -0.30, 0.12, 0.10),
         (0.55, 0.15, 0.12, 0.20), (0.33, 0.30, 0.08, 0.08), (-0.15, 0.35, 0.18, 0.14), (-0.58, -0.05, 0.24, 0.45),
         (-0.45, 0.40, 0.09, 0.09), (0.0, -0.70, 0.42, 0.06), (0.05, -0.18, 0.08, 0.06), (-0.28, 0.15, 0.10, 0.08),
         (-0.32, -0.05, 0.13, 0.10), (-0.70, 0.30, 0.10, 0.15)]
mask = np.zeros((S, S), np.float32)
edge = fractal(5, 10)
maria[9] = (0.0, -0.70, 0.12, 0.05)
maria += [(-0.30, -0.72, 0.12, 0.05), (0.28, -0.70, 0.10, 0.05), (-0.52, -0.62, 0.10, 0.06)]
for cx, cy, rx, ry in maria:
    for k in range(7):
        jx, jy = cx + rng.normal(0, rx * 0.45), cy + rng.normal(0, ry * 0.45)
        sx, sy = rx * rng.uniform(0.45, 0.85), ry * rng.uniform(0.45, 0.85)
        d = np.sqrt(((x - jx) / sx) ** 2 + ((y - jy) / sy) ** 2) + 0.45 * edge + 0.25 * noise2
        mask = np.maximum(mask, np.clip(1.25 - d, 0, 1))
mask = np.clip(mask * 2.2, 0, 1)
mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))) / 255.0

fine = fractal(4, 40)
albedo = 0.80 + 0.06 * noise + 0.05 * fine - mask * (0.34 + 0.07 * noise2)

# --- craters: height field, so they cast shadows near the terminator
h = np.zeros((S, S), np.float32)


def crater(cx, cy, rad, depth=1.0):
    global h
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / rad
    m = d < 2.2
    dd = d[m]
    prof = np.where(dd < 1, -(1 - dd ** 2) * depth, 0) + 0.35 * depth * np.exp(-((dd - 1.0) / 0.18) ** 2)
    h[m] += prof * rad * 0.9


bright = np.zeros((S, S), np.float32)
for _ in range(900):
    rad = 0.004 * (1 / (1 - rng.random() * 0.9)) ** 1.3
    rad = min(rad, 0.045)
    cx, cy = rng.uniform(-1, 1, 2)
    if cx * cx + cy * cy > 0.97:
        continue
    # fewer craters on the maria
    mi = mask[int((cy + 1) / 2 * (S - 1)), int((cx + 1) / 2 * (S - 1))]
    if mi > 0.4 and rng.random() < 0.8:
        continue
    crater(cx, cy, rad, 0.8 + 0.4 * rng.random())
    if rng.random() < 0.25:
        bright += 0.12 * np.exp(-(((x - cx) ** 2 + (y - cy) ** 2) / (1.3 * rad) ** 2))

named = [(-0.12, 0.62, 0.040), (-0.25, -0.18, 0.042), (-0.48, -0.12, 0.022), (0.30, 0.55, 0.035),
         (-0.05, 0.82, 0.045), (0.12, 0.72, 0.03), (0.45, 0.45, 0.03), (-0.62, 0.55, 0.03)]
for cx, cy, rad in named:
    crater(cx, cy, rad, 1.2)

# bright ray systems (Tycho, Copernicus, Kepler)
for cx, cy, n, L, a in [(-0.12, 0.62, 14, 1.0, 0.12), (-0.25, -0.18, 12, 0.35, 0.10), (-0.48, -0.12, 9, 0.25, 0.08)]:
    ang = np.arctan2(y - cy, x - cx)
    dist = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    rays = np.zeros_like(x)
    for k in range(n):
        th = rng.uniform(-np.pi, np.pi)
        w = rng.uniform(0.04, 0.10)
        dth = np.angle(np.exp(1j * (ang - th)))
        rays = np.maximum(rays, np.exp(-(dth / w) ** 2) * np.exp(-dist / (L * rng.uniform(0.5, 1))))
    albedo += a * rays * (dist > 0.03)
    albedo += 0.12 * np.exp(-(dist / 0.05) ** 2)

albedo = np.clip(albedo + bright, 0.15, 1.1)

# --- shading: sphere normal tilted by the height-field gradient
gy, gx = np.gradient(h * (S / 2))
mu_s = np.clip(x * 0.42 / 1.0 - y * 0.06 + z * 0.90, 0, 1)
krel = 0.25 * np.clip(1.3 - 1.6 * mu_s, 0.08, 1)
nx, ny, nz = x - gx * krel, y - gy * krel, z + 0.0
nl = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
nx, ny, nz = nx / nl, ny / nl, nz / nl
sun = np.array([0.42, -0.06, 0.90]); sun /= np.linalg.norm(sun)
mu0 = np.clip(nx * sun[0] + ny * sun[1] + nz * sun[2], 0, 1)
mu = np.clip(z, 0.05, 1)
# Lommel-Seeliger / Lambert mix (the Moon looks quite flat when lit)
light = 0.65 * (2 * mu0 / (mu0 + mu + 1e-6)) * 0.5 + 0.35 * mu0
# soft terminator
light *= np.clip(mu0 * 10, 0, 1) ** 0.8
light += 0.025  # earthshine
val = albedo * light * 1.15

tint = np.array([1.0, 0.975, 0.92])
rgb = np.clip(val[..., None] * tint * 255, 0, 255)
alpha = np.clip((1 - np.sqrt(r2)) * (S / 2 - 6) + 0.5, 0, 1) * 255
img = np.dstack([rgb, alpha]).astype(np.uint8)
Image.fromarray(img, "RGBA").save("moon_tex.png")
print("ok")
