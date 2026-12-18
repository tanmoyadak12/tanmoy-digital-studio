"""Generates the 3D (GLB), audio and OG image assets with numpy/PIL. No Blender required.
Run: python3 tools/make_assets.py"""
import json, struct, wave, os
import numpy as np
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets')

def grid_idx(n, m):
    i, j = np.meshgrid(np.arange(n), np.arange(m), indexing='ij')
    a = i * (m + 1) + j; b = (i + 1) * (m + 1) + j
    return np.stack([a, b, a + 1, b, b + 1, a + 1], -1).reshape(-1).astype(np.uint32)

def stack(x, y, z):
    return np.stack(np.broadcast_arrays(x, y, z), -1).reshape(-1, 3).astype(np.float32)

def torus(R, r, n=96, m=20):
    u = np.linspace(0, 2 * np.pi, n + 1)[:, None]; v = np.linspace(0, 2 * np.pi, m + 1)[None, :]
    cu, su, cv, sv = np.cos(u), np.sin(u), np.cos(v), np.sin(v)
    return stack((R + r * cv) * cu, (R + r * cv) * su, r * sv), stack(cv * cu, cv * su, sv), grid_idx(n, m)

def sphere(r, n=48, m=32, sz=1.0):
    u = np.linspace(0, 2 * np.pi, n + 1)[:, None]; v = np.linspace(0, np.pi, m + 1)[None, :]
    x, y, z = np.sin(v) * np.cos(u), np.cos(v) + 0 * u, np.sin(v) * np.sin(u)
    return stack(r * x, r * y, r * z * sz), stack(x, y, z), grid_idx(n, m)

def box(c, s):
    P, N, I = [], [], []
    for ax in range(3):
        for sg in (-1, 1):
            nrm = np.zeros(3); nrm[ax] = sg; a1, a2 = (ax + 1) % 3, (ax + 2) % 3
            base = len(P)
            for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                v = np.zeros(3); v[ax] = sg; v[a1] = p; v[a2] = q
                P.append(np.array(c) + v * np.array(s) / 2); N.append(nrm)
            I += [base, base + 1, base + 2, base, base + 2, base + 3]
    return np.array(P, np.float32), np.array(N, np.float32), np.array(I, np.uint32)

def merge(parts):
    P, N, I, off = [], [], [], 0
    for p, n, i in parts: P.append(p); N.append(n); I.append(i + off); off += len(p)
    return np.concatenate(P), np.concatenate(N), np.concatenate(I)

def tilt(g, deg):
    t = np.radians(deg); R = np.array([[1, 0, 0], [0, np.cos(t), -np.sin(t)], [0, np.sin(t), np.cos(t)]], np.float32)
    return g[0] @ R.T, g[1] @ R.T, g[2]

def mat(color, emissive=(0, 0, 0), metal=0.0, rough=0.5, alpha=1.0):
    m = {"pbrMetallicRoughness": {"baseColorFactor": [*color, alpha], "metallicFactor": metal, "roughnessFactor": rough},
         "emissiveFactor": list(emissive), "doubleSided": True}
    if alpha < 1: m["alphaMode"] = "BLEND"
    return m

def write_glb(name, prims):
    buf = bytearray(); views, accs, meshes, nodes, mats = [], [], [], [], []
    def add(arr, target, ctype, typ, mm=False):
        buf.extend(b'\0' * ((-len(buf)) % 4)); off = len(buf); raw = arr.tobytes(); buf.extend(raw)
        views.append({"buffer": 0, "byteOffset": off, "byteLength": len(raw), "target": target})
        a = {"bufferView": len(views) - 1, "componentType": ctype, "count": int(arr.shape[0]), "type": typ}
        if mm: a["min"] = arr.min(0).tolist(); a["max"] = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1
    for nm, (p, n, i), m in prims:
        pa = add(p, 34962, 5126, "VEC3", True); na = add(n, 34962, 5126, "VEC3"); ia = add(i, 34963, 5125, "SCALAR")
        mats.append(m)
        meshes.append({"name": nm, "primitives": [{"attributes": {"POSITION": pa, "NORMAL": na}, "indices": ia, "material": len(mats) - 1}]})
        nodes.append({"name": nm, "mesh": len(meshes) - 1})
    js = {"asset": {"version": "2.0", "generator": "tanmoy-digital-studio make_assets.py"}, "scene": 0,
          "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes, "materials": mats,
          "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
    j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * ((-len(j)) % 4); buf.extend(b'\0' * ((-len(buf)) % 4))
    data = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + 8 + len(buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)
    path = os.path.join(OUT, '3d', name); open(path, 'wb').write(data); print(name, len(data) // 1024, 'KB')

# Portal: two counter-rotating energy rings + translucent event-horizon surface
write_glb('portal.glb', [
    ('OuterRing', torus(6, .25), mat((.02, .1, .2), (0, .8, 1), .8, .2)),
    ('InnerRing', torus(4.7, .12, 80, 16), mat((.02, .05, .3), (.15, .45, 1), .8, .2)),
    ('Surface', sphere(4.5, 48, 24, .01), mat((0, .3, .6), (0, .25, .5), 0, .3, .22))])
# Planet: planet, atmosphere shell, tilted orbit ring, moon
write_glb('planet.glb', [
    ('Planet', sphere(3, 64, 40), mat((.04, .18, .55), (0, .04, .14), .2, .65)),
    ('Atmosphere', sphere(3.18, 48, 32), mat((0, .6, 1), (0, .5, .9), 0, .4, .16)),
    ('OrbitRing', tilt(torus(5.2, .02, 120, 6), 70), mat((0, .6, 1), (0, .8, 1))),
    ('Moon', (lambda g: (g[0] + np.array([5.2, 0, 0], np.float32), g[1], g[2]))(sphere(.4, 24, 16)), mat((.6, .7, .9), (.02, .05, .1), 0, .8))])
# Floating city: tower grid on a slab with a central spire and glowing energy ring
rng = np.random.default_rng(7); towers = []
for gx in range(-4, 5):
    for gz in range(-4, 5):
        if rng.random() < .22: continue
        d = np.hypot(gx, gz); h = max(.5, rng.uniform(.6, 2.6) + (4 - d) * .35)
        towers.append(box((gx * .85, h / 2, gz * .85), (.55, h, .55)))
towers.append(box((0, 3.4, 0), (.35, 6.8, .35)))
write_glb('city.glb', [
    ('Towers', merge(towers), mat((.04, .08, .2), (0, .1, .28), .9, .25)),
    ('Base', box((0, -.15, 0), (8.2, .3, 8.2)), mat((.02, .04, .1), (0, .02, .06), .8, .4)),
    ('EnergyRing', tilt(torus(5.4, .06, 96, 8), 90), mat((0, .6, 1), (0, .9, 1)))])

# Ambient drone: integer-cycle frequencies over 12 s so the loop is seamless
sr, T = 22050, 12; t = np.arange(sr * T) / sr
s = sum(a * np.sin(2 * np.pi * f * t + p) * (0.6 + 0.4 * np.sin(2 * np.pi * k / T * t)) for a, f, p, k in
        [(.5, 55, 0, 1), (.35, 82.5, 1, 2), (.25, 110, 2, 1), (.15, 164.5, 3, 3), (.08, 329, 4, 2)])
w = wave.open(os.path.join(OUT, 'audio', 'ambient.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((s / np.abs(s).max() * 9000).astype('<i2').tobytes()); w.close(); print('ambient.wav')

# Social preview image
from PIL import Image, ImageDraw, ImageFont
W, H = 1200, 630; y = np.linspace(0, 1, H)[:, None, None]; x = np.linspace(0, 1, W)[None, :, None]
img = (np.array([2, 4, 12]) * (1 - x * .3) + np.array([6, 60, 140]) * np.exp(-((x - .75) ** 2 + (y - .45) ** 2) * 9)).astype(np.uint8)
im = Image.fromarray(np.broadcast_to(img, (H, W, 3)).copy()); d = ImageDraw.Draw(im)
for rr, c in ((250, (34, 211, 238)), (215, (31, 107, 255))): d.ellipse((900 - rr, 300 - rr, 900 + rr, 300 + rr), outline=c, width=8)
def F(sz):
    try: return ImageFont.load_default(size=sz)
    except TypeError: return ImageFont.load_default()
d.text((70, 210), 'TANMOY', font=F(110), fill=(255, 255, 255)); d.text((70, 330), 'DIGITAL STUDIO', font=F(64), fill=(124, 176, 255))
d.text((70, 430), 'Creating Beyond Imagination.', font=F(36), fill=(34, 211, 238)); im.save(os.path.join(OUT, 'images', 'og.png'), optimize=True); print('og.png')
