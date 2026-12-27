"""Axial cross-sections of the reference brain and skull for the stroke atlas teaching images.

Writes src/data/strokeAtlas/slices.json: run-length encoded tissue labels per level. Column 0 is the
patient's RIGHT and row 0 is anterior (radiological convention). Derivative of the CC BY-SA meshes.

Run from the project root: python3 scripts/atlas3d/slice_brain.py
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, os.path.dirname(__file__))
from build_geometry import load  # noqa: E402

RES, X0, X1, Z0, Z1 = 0.0007, -0.084, 0.084, -0.112, 0.098
W, H = int(round((X1 - X0) / RES)), int(round((Z1 - Z0) / RES))
LEVELS = [('posterior-fossa', 'Pons and cerebellum', 1.578), ('ganglionic', 'Basal ganglia and thalamus', 1.629),
          ('supraganglionic', 'Bodies of the lateral ventricles', 1.6455), ('vertex', 'Centrum semiovale', 1.668)]
# labels
AIR, BONE, CSF, WM, GM, CAUDATE, PUTAMEN, PALLIDUM, THALAMUS, VENTRICLE, INSULA, CEREBELLUM, BRAINSTEM = range(13)
DEEP = [('Caudate nucleus', CAUDATE), ('Putamen', PUTAMEN), ('Globus pallidus', PALLIDUM), ('Thalamus', THALAMUS), ('Hypothalamus', THALAMUS)]
CEREBELLAR = ('lobule', 'vermis', 'flocculus', 'Central lobule', 'wing of central')
STEM = ('Pons', 'Midbrain', 'Medulla', 'colliculus', 'peduncle')
SKIP = ('tract', 'Stria', 'Fornix', 'commissure', 'nerve', 'Nerve', 'plexus', 'ganglion', 'Dura')


def cross_section(v, f, y):
    """Filled mask of one closed mesh cut by the plane y."""
    tri = v[f]
    d = tri[:, :, 1] - y
    hit = (d.min(1) < 0) & (d.max(1) >= 0)
    if not hit.any():
        return None
    img = Image.new('1', (W, H), 0)
    draw = ImageDraw.Draw(img)
    for t, dd in zip(tri[hit], d[hit]):
        pts = []
        for i, j in ((0, 1), (1, 2), (2, 0)):
            if (dd[i] < 0) != (dd[j] < 0):
                p = t[i] + dd[i] / (dd[i] - dd[j]) * (t[j] - t[i])
                pts.append(((p[0] - X0) / RES, (Z1 - p[2]) / RES))
        if len(pts) == 2:
            draw.line(pts, fill=1)
    return ndimage.binary_fill_holes(np.array(img, bool))


def disk(r):
    a = np.arange(-r, r + 1)
    return (a[:, None] ** 2 + a[None, :] ** 2) <= r * r


def main():
    nervous, skeletal = load('nervous'), load('skeletal')
    brain = {n: m for n, m in nervous.items() if m[0][:, 1].min() > 1.49 and not any(s in n for s in SKIP)}
    skull = [m for m in skeletal.values() if m[0][:, 1].max() > 1.57 and m[0][:, 1].min() > 1.40]
    out = {'res': RES, 'width': W, 'height': H, 'x0': X0, 'z1': Z1, 'levels': []}
    for key, name, y in LEVELS:
        cortex, insula, cereb, stem, vent = (np.zeros((H, W), bool) for _ in range(5))
        deep = []
        for n, (v, f) in brain.items():
            mask = cross_section(v, f, y)
            if mask is None:
                continue
            label = next((lab for k, lab in DEEP if n.startswith(k)), None)
            if label is not None:
                deep.append((label, mask))
            elif 'ventricle' in n or 'aqueduct' in n:
                vent |= mask
            elif any(s in n for s in CEREBELLAR):
                cereb |= mask
            elif any(s in n for s in STEM):
                stem |= mask
            elif 'nsula' in n:
                insula |= mask
            elif 'gyr' in n.lower() or 'lobule' in n or 'cuneus' in n.lower() or 'pole' in n or 'Corpus callosum' in n:
                cortex |= mask
        union = cortex | insula | cereb | stem | vent
        for _, mask in deep:
            union |= mask
        solid = ndimage.binary_fill_holes(ndimage.binary_closing(union, disk(1)))
        padded = np.pad(solid, 24)
        envelope = ndimage.binary_fill_holes(ndimage.binary_closing(padded, disk(18)))[24:-24, 24:-24]
        if key == 'posterior-fossa':
            envelope = solid
        # large unlabelled areas inside the envelope are white matter; thin gaps are sulci (CSF)
        core = ndimage.binary_erosion(envelope, disk(8))
        white = ndimage.binary_opening(envelope & ~solid, disk(3)) & core
        white |= core & ndimage.binary_closing(solid, disk(2)) & ~solid
        tissue = solid | white
        inner = ndimage.binary_dilation(ndimage.binary_fill_holes(envelope | tissue), disk(4))
        bone = np.zeros((H, W), bool)
        for v, f in skull:
            mask = cross_section(v, f, y)
            if mask is not None:
                bone |= mask
        ring = ndimage.binary_dilation(inner, disk(7)) & ~inner
        labels = np.full((H, W), AIR, np.uint8)
        labels[ring | (bone & ~tissue)] = BONE
        labels[inner] = CSF
        labels[tissue] = WM
        midline = np.zeros((H, W), bool)
        mid_col = int(round(-X0 / RES))
        midline[:, mid_col - 1:mid_col + 1] = True
        depth = ndimage.distance_transform_edt(tissue) * RES
        labels[cortex & tissue & (depth <= 0.0034)] = GM
        labels[cereb & (depth <= 0.0075)] = CEREBELLUM
        labels[cereb & (depth > 0.0075)] = WM
        labels[stem] = BRAINSTEM
        labels[insula & tissue] = INSULA
        for lab, mask in deep:
            labels[mask] = lab
        labels[midline & (labels == WM) & (depth <= 0.02)] = CSF
        labels[vent] = VENTRICLE
        flat = labels.ravel()
        cuts = np.flatnonzero(np.diff(flat)) + 1
        starts = np.concatenate([[0], cuts])
        counts = np.diff(np.concatenate([starts, [flat.size]]))
        out['levels'].append({'id': key, 'name': name, 'y': y, 'rle': ' '.join(f'{flat[s]}:{c}' for s, c in zip(starts, counts))})
        shade = np.array([0, 235, 40, 130, 175, 185, 190, 200, 165, 55, 160, 150, 140], np.uint8)
        Image.fromarray(shade[labels]).save(f'/tmp/slice/{key}.png')
    os.makedirs('src/data/strokeAtlas', exist_ok=True)
    json.dump(out, open('src/data/strokeAtlas/slices.json', 'w'), separators=(',', ':'))
    print('bytes', os.path.getsize('src/data/strokeAtlas/slices.json'), W, H)


if __name__ == '__main__':
    main()
