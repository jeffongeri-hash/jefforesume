"""Derives atlas geometry from the self-hosted BodyParts3D / Z-Anatomy meshes (CC BY-SA).

Outputs
  src/data/atlas3d/routes.json        centrelines (metres) for vessels, tours and nerves
  public/anatomy-models/atlas-body.bin  smoothed body-surface envelope with region codes

Run from the project root:
  python3 -m pip install DracoPy scikit-image scipy numpy
  bun scripts/atlas3d/export-spec.ts > /tmp/spec.json
  python3 scripts/atlas3d/build_geometry.py /tmp/spec.json

The outputs are derivatives of the source meshes and carry the same licence (see public/anatomy-models/License.txt).
"""
import json, struct, sys
import numpy as np
import DracoPy
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

SYSTEMS = ['cardiovascular', 'nervous', 'skeletal', 'muscular']


def node_matrix(node):
    if 'matrix' in node:
        return np.array(node['matrix'], float).reshape(4, 4).T
    x, y, z, w = node.get('rotation', [0, 0, 0, 1])
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4)
    M[:3, :3] = R * np.array(node.get('scale', [1, 1, 1]))
    M[:3, 3] = node.get('translation', [0, 0, 0])
    return M


def load(system):
    b = open(f'public/anatomy-models/{system}.glb', 'rb').read()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    off = 20 + jl
    bl = struct.unpack('<I', b[off:off + 4])[0]
    blob = b[off + 8:off + 8 + bl]
    nodes = j['nodes']
    parent = {c: i for i, n in enumerate(nodes) for c in n.get('children', [])}
    out = {}
    for i, n in enumerate(nodes):
        if 'mesh' not in n:
            continue
        M, k = node_matrix(n), i
        while k in parent:
            k = parent[k]
            M = node_matrix(nodes[k]) @ M
        vs, fs, base = [], [], 0
        for p in j['meshes'][n['mesh']]['primitives']:
            bv = j['bufferViews'][p['extensions']['KHR_draco_mesh_compression']['bufferView']]
            m = DracoPy.decode(blob[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])
            v = np.asarray(m.points, float).reshape(-1, 3)
            vs.append(v)
            fs.append(np.asarray(m.faces).reshape(-1, 3) + base)
            base += len(v)
        v = np.vstack(vs) @ M[:3, :3].T + M[:3, 3]
        out[n['name']] = (v, np.vstack(fs))
    return out


MESH = {}


def find(name):
    for s in SYSTEMS:
        if name in MESH[s]:
            return MESH[s][name]
    raise KeyError(f'mesh not found: {name}')


_welded = {}


def welded(name):
    """Welded vertex graph of one mesh, with short bridges between its disconnected pieces."""
    if name not in _welded:
        v, f = find(name)
        u, inv = np.unique(np.round(v / 2e-4).astype(np.int64), axis=0, return_inverse=True)
        inv = inv.reshape(-1)
        w = np.zeros((len(u), 3))
        c = np.zeros(len(u))
        np.add.at(w, inv, v)
        np.add.at(c, inv, 1)
        w /= c[:, None]
        f = inv[f]
        e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
        n = len(w)
        k, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False)
        if k > 1:
            # Chain every piece to its nearest already-connected piece.
            done = [int(np.argmax(np.bincount(lab)))]
            todo = [i for i in range(k) if i != done[0]]
            bridges = []
            while todo:
                have = np.where(np.isin(lab, done))[0]
                tree = cKDTree(w[have])
                best = None
                for i in todo:
                    idx = np.where(lab == i)[0]
                    d, at = tree.query(w[idx])
                    m = int(np.argmin(d))
                    if best is None or d[m] < best[0]:
                        best = (d[m], i, idx[m], have[at[m]])
                bridges.append((best[2], best[3]))
                done.append(best[1])
                todo.remove(best[1])
            e = np.vstack([e, np.array(bridges)])
        d = np.linalg.norm(w[e[:, 0]] - w[e[:, 1]], axis=1) + 1e-9
        g = coo_matrix((np.r_[d, d], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
        _welded[name] = (w, g, cKDTree(w))
    return _welded[name]


def nearest_vertex(name, points):
    """Vertex of `name` closest to any of `points`."""
    w, _, tree = welded(name)
    d, i = tree.query(np.atleast_2d(points))
    return int(i[int(np.argmin(d))])


def extremes(name):
    w, g, _ = welded(name)
    a = int(np.argmax(np.linalg.norm(w - w.mean(0), axis=1)))
    d = dijkstra(g, indices=a)
    b = int(np.argmax(np.where(np.isfinite(d), d, -1)))
    d = dijkstra(g, indices=b)
    c = int(np.argmax(np.where(np.isfinite(d), d, -1)))
    return b, c


def resample(p, step):
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    if s[-1] < 1e-6:
        return p[:2]
    n = max(2, int(s[-1] / step) + 1)
    t = np.linspace(0, s[-1], n)
    return np.stack([np.interp(t, s, p[:, k]) for k in range(3)], axis=1)


def centreline(name, start, end, step=0.008):
    """Path through the middle of a tube: geodesic level sets around the shortest surface path."""
    w, g, tree = welded(name)
    dist, pred = dijkstra(g, indices=start, return_predecessors=True)
    if not np.isfinite(dist[end]):
        return np.stack([w[start], w[end]])
    path = [end]
    while path[-1] != start and pred[path[-1]] >= 0:
        path.append(pred[path[-1]])
    path = path[::-1]
    levels = np.linspace(0, dist[end], max(2, int(dist[end] / step) + 1))
    pos = np.interp(levels, dist[path], np.arange(len(path)))
    out = []
    for lv, at in zip(levels, pos):
        q = w[path[int(round(at))]]
        near = np.array(tree.query_ball_point(q, 0.03))
        near = near[np.abs(dist[near] - lv) < step * 0.75]
        if len(near) >= 3:
            out.append(w[near].mean(0))
        else:
            out.append(q)
    out = np.array(out)
    for _ in range(2):
        out[1:-1] = (out[:-2] + 2 * out[1:-1] + out[2:]) / 4
    return resample(out, step)


def rnd(p):
    return [[round(float(c), 4) for c in q] for q in p]


def main():
    spec = json.load(open(sys.argv[1]))
    for s in SYSTEMS:
        MESH[s] = load(s)
    missing = sorted({m for v in spec['vessels'] + spec['nerves'] for m in v['meshes'] if not any(m in MESH[s] for s in SYSTEMS)})
    if missing:
        sys.exit('Unknown mesh names: ' + '; '.join(missing))

    V = {v['id']: v for v in spec['vessels']}
    children = {}
    for v in V.values():
        if v['toward']:
            children.setdefault(v['toward'], []).append(v['id'])

    def primary(i):
        return V[i]['meshes'][0]

    def centroid(i):
        return np.vstack([find(m)[0] for m in V[i]['meshes']]).mean(0)

    def anchor_points(i):
        if V[i]['kind'] == 'chamber':
            return centroid(i)[None]
        return welded(primary(i))[0]

    def chamber_port(i, other):
        c = centroid(i)
        w = welded(primary(other))[0]
        return w[int(np.argmin(np.linalg.norm(w - c, axis=1)))]

    # ── per-vessel centrelines, stored in the direction of blood flow ──
    vessels = {}
    for i, v in V.items():
        if v['kind'] == 'chamber' or i in ('aortic-valve', 'pulmonary-valve'):
            continue
        name = primary(i)
        up = v['toward']
        a, b = extremes(name)
        w = welded(name)[0]
        ref = anchor_points(up)
        ref_tree = cKDTree(ref)
        # proximal end = the end nearer the heart-side neighbour
        if ref_tree.query(w[b])[0] < ref_tree.query(w[a])[0]:
            a, b = b, a
        if up and V[up]['kind'] != 'chamber':
            d, idx = ref_tree.query(w)
            if d.min() < 0.02:
                touching = np.where(d < d.min() + 0.006)[0]
                a2 = int(touching[np.argmin(np.linalg.norm(w[touching] - w[a], axis=1))])
                if np.linalg.norm(w[a2] - w[a]) < 0.05:
                    a = a2
        line = centreline(name, a, b)
        if v['kind'] == 'vein':
            line = line[::-1]
        vessels[i] = rnd(line)

    # ── tour legs: each leg starts at the previous structure and ends at the next ──
    tours = {}
    for tid, legs in spec['tours'].items():
        out = []
        last = None
        for k, leg in enumerate(legs):
            nxt = legs[k + 1] if k + 1 < len(legs) else None
            if leg not in V:
                out.append({'id': leg, 'points': []})
                continue
            if V[leg]['kind'] == 'chamber':
                c = centroid(leg)
                pts = []
                if last is not None:
                    pts.append(last)
                pts.append(c)
                if nxt in V:
                    pts.append(chamber_port(leg, nxt))
                pts = resample(np.array(pts), 0.008) if len(pts) > 1 else np.array([c, c])
            elif leg in ('aortic-valve', 'pulmonary-valve'):
                c = centroid(leg)
                pts = np.array([last if last is not None else c, c])
                pts = resample(pts, 0.008)
            else:
                name = primary(leg)
                w, _, tree = welded(name)
                a, b = extremes(name)
                if last is not None:
                    a = nearest_vertex(name, last)
                elif nxt in V:
                    far = cKDTree(welded(primary(nxt))[0])
                    a = max((a, b), key=lambda i: far.query(w[i])[0])
                if nxt in V and V[nxt]['kind'] != 'chamber' and nxt not in ('aortic-valve', 'pulmonary-valve'):
                    nw = welded(primary(nxt))[0]
                    d, _ = cKDTree(nw).query(w)
                    touching = np.where(d < d.min() + 0.004)[0]
                    b = int(touching[np.argmin(np.linalg.norm(w[touching] - w[a], axis=1))])
                elif nxt in V:
                    b = nearest_vertex(name, centroid(nxt)[None])
                else:
                    da = np.linalg.norm(w[a] - w[nearest_vertex(name, last)]) if last is not None else 0
                    db = np.linalg.norm(w[b] - w[nearest_vertex(name, last)]) if last is not None else 1
                    b = a if da > db else b
                    a = nearest_vertex(name, last) if last is not None else a
                pts = centreline(name, a, b)
            out.append({'id': leg, 'points': rnd(pts)})
            last = pts[-1]
        tours[tid] = out

    # ── nerve centrelines (proximal → distal) for impulse animation and the 2D fallback ──
    N = {n['id']: n for n in spec['nerves']}
    nerves = {}
    for i, n in N.items():
        if n['division'] == 'cns':
            continue
        if not n['meshes']:
            continue
        name = n['meshes'][0]
        refs = []
        for p in n['parents']:
            for m in N.get(p, {}).get('meshes', [])[:1]:
                refs.append(welded(m)[0])
            for path in N.get(p, {}).get('schematic', []):
                refs.append(np.array(path))
        if not refs or any(p in ('cord', 'medulla', 'pons', 'midbrain', 'thalamus', 'cortex') for p in n['parents']):
            refs = [welded('White matter of spinal cord')[0], find('Pons.l')[0], find('Medulla oblongata.l')[0], find('Midbrain.l')[0]]
            if n['id'].startswith(('cn1.', 'cn2.')):
                refs = [find('Thalamus.l')[0], find('Thalamus.r')[0]]
        ref = cKDTree(np.vstack(refs))
        w, g, _ = welded(name)
        d, _ = ref.query(w)
        a = int(np.argmin(d))
        gd = dijkstra(g, indices=a)
        b = int(np.argmax(np.where(np.isfinite(gd), gd, -1)))
        nerves[i] = rnd(centreline(name, a, b, 0.012))

    with open('src/data/atlas3d/routes.json', 'w') as f:
        json.dump({'vessels': vessels, 'tours': tours, 'nerves': nerves}, f, separators=(',', ':'))
    print('vessels', len(vessels), 'tours', len(tours), 'nerves', len(nerves))
    for tid, legs in tours.items():
        gaps = []
        last = None
        lastid = None
        for leg in legs:
            if not leg['points']:
                last = None
                continue
            if last is not None:
                gap = np.linalg.norm(np.array(leg['points'][0]) - last)
                if gap > 0.025:
                    gaps.append((lastid, leg['id'], round(float(gap), 3)))
            last = np.array(leg['points'][-1])
            lastid = leg['id']
        print(tid, 'gaps>2.5cm', gaps)
    body_surface()


# ───────────────────────── body envelope ─────────────────────────
def body_surface(step=0.006):
    pts = []
    for s in ('muscular', 'skeletal'):
        for name, (v, f) in MESH[s].items():
            tri = v[f]
            # sample faces so large flat triangles still fill voxels
            pts.append(v)
            pts.append(tri.mean(1))
    pts = np.vstack(pts)
    lo = pts.min(0) - 0.04
    hi = pts.max(0) + 0.04
    shape = np.ceil((hi - lo) / step).astype(int) + 1
    vol = np.zeros(shape, bool)
    ix = ((pts - lo) / step).astype(int)
    vol[ix[:, 0], ix[:, 1], ix[:, 2]] = True
    vol = ndimage.binary_dilation(vol, iterations=2)
    vol = ndimage.binary_closing(vol, iterations=2)
    for ax in (1,):
        for k in range(vol.shape[ax]):
            vol[:, k, :] = ndimage.binary_fill_holes(vol[:, k, :])
    field = ndimage.gaussian_filter(vol.astype(np.float32), 1.3)
    verts, faces, _, _ = marching_cubes(field, 0.45, step_size=2, allow_degenerate=False)
    verts = verts * step + lo
    codes = region_codes(verts)
    faces = faces.astype(np.uint32)
    # make winding outward
    a, b, c = verts[faces[:, 0]], verts[faces[:, 1]], verts[faces[:, 2]]
    if np.einsum('ij,ij->i', a, np.cross(b, c)).sum() < 0:
        faces = faces[:, ::-1]
    q = np.clip(np.round(verts * 10000), -32767, 32767).astype('<i2')
    with open('public/anatomy-models/atlas-body.bin', 'wb') as f:
        f.write(b'BODY')
        f.write(struct.pack('<II', len(verts), len(faces)))
        f.write(q.tobytes())
        f.write(codes.astype(np.uint8).tobytes())
        pad = (12 + q.nbytes + codes.nbytes) % 4
        if pad:
            f.write(b'\0' * (4 - pad))
        f.write(faces.astype('<u4').tobytes())
    print('body verts', len(verts), 'tris', len(faces))


# segment codes: 0 head, 1 neck, 2 trunk, 3 arm, 4 forearm, 5 hand, 6 thigh, 7 leg, 8 foot
def region_codes(verts):
    bones = MESH['skeletal']
    pts, seg, side, digit = [], [], [], []
    FINGER = {'first': 1, 'second': 2, 'third': 3, 'fourth': 4, 'fifth': 5}
    HAND = ('Scaphoid', 'Lunate', 'Triquetrum', 'Pisiform', 'Trapezium', 'Trapezoid', 'Capitate', 'Hamate', 'metacarpal', 'finger of hand')
    FOOT = ('Calcaneus', 'Talus', 'Navicular', 'Cuboid', 'cuneiform', 'metatarsal', 'finger of foot', 'Sesamoid bones of foot')
    for name, (v, f) in bones.items():
        d = 0
        if any(k in name for k in HAND):
            s = 5
        elif any(k in name for k in FOOT):
            s = 8
        elif name.startswith('Humerus'):
            s = 3
        elif name.startswith(('Radius', 'Ulna')):
            s = 4
        elif name.startswith(('Femur', 'Patella')):
            s = 6
        elif name.startswith(('Tibia', 'Fibula')):
            s = 7
        elif name.startswith(('Vertebra C', 'Atlas', 'Axis', 'Hyoid', 'Thyroid cart', 'Cricoid', 'Aryten', 'Cornic')):
            s = 1
        elif name.startswith(('Frontal', 'Parietal', 'Occipital', 'Temporal', 'Sphenoid', 'Ethmoid', 'Mandible', 'Maxilla', 'Zygomatic', 'Nasal', 'Lacrimal', 'Palatine', 'Vomer', 'Inferior nasal', 'Major alar', 'Lateral process of nasal', 'Sinus', 'Upper', 'Lower', 'Anterior cells', 'Middle cells', 'Posterior cells', 'Malleus', 'Incus', 'Stapes')):
            s = 0
        else:
            s = 2
        if s in (5, 8):
            words = name.lower().split()
            for w_, n_ in FINGER.items():
                if w_ in words and ('metacarpal' in name or 'metatarsal' in name or 'phalanx' in name):
                    d = n_
        p = v[::3]
        pts.append(p)
        seg.append(np.full(len(p), s))
        digit.append(np.full(len(p), d))
    pts = np.vstack(pts)
    seg = np.concatenate(seg)
    digit = np.concatenate(digit)
    _, i = cKDTree(pts).query(verts)
    vseg, vdigit = seg[i], digit[i]
    x, y = verts[:, 0], verts[:, 1]
    # trunk skin beside a hanging hand or forearm must stay trunk
    vseg = np.where((np.isin(vseg, [3, 4, 5])) & (np.abs(x) < 0.14) & (y < 1.3), 2, vseg)
    vseg = np.where((vseg == 0) & (y < 1.5), 1, vseg)
    vsideL = (x > 0).astype(int)
    # along-segment parameter t (0 proximal → 1 distal) and angle (0 anterior, 90 lateral, 180 posterior, 270 medial)
    t = np.zeros(len(verts))
    ang = np.zeros(len(verts))

    def bone_pts(n):
        return bones[n][0]

    def axis(n, sfx):
        p = bone_pts(f'{n}.{sfx}')
        top = p[p[:, 1] > np.percentile(p[:, 1], 96)].mean(0)
        bot = p[p[:, 1] < np.percentile(p[:, 1], 4)].mean(0)
        return top, bot

    limbs = {3: 'Humerus', 4: 'Radius', 6: 'Femur', 7: 'Tibia'}
    for sfx, is_left in (('l', 1), ('r', 0)):
        lateral = np.array([1.0 if is_left else -1.0, 0, 0])
        for s, bone in limbs.items():
            top, bot = axis(bone, sfx)
            if s == 4:
                t2, b2 = axis('Ulna', sfx)
                top, bot = (top + t2) / 2, (bot + b2) / 2
            m = (vseg == s) & (vsideL == is_left)
            ab = bot - top
            u = np.clip(((verts[m] - top) @ ab) / (ab @ ab), 0, 1)
            t[m] = u
            off = verts[m] - (top + u[:, None] * ab)
            ang[m] = np.degrees(np.arctan2(off @ lateral, off[:, 2])) % 360
        for s, proximal, distal in ((5, 'Lunate bone', 'Distal phalanx of third finger of hand'), (8, 'Talus', 'Distal phalanx of second finger of foot')):
            a = bone_pts(f'{proximal}.{sfx}').mean(0)
            b = bone_pts(f'{distal}.{sfx}').mean(0)
            m = (vseg == s) & (vsideL == is_left)
            ab = b - a
            u = np.clip(((verts[m] - a) @ ab) / (ab @ ab), 0, 1)
            t[m] = u
            off = verts[m] - (a + u[:, None] * ab)
            if s == 5:
                ang[m] = np.degrees(np.arctan2(off @ lateral, off[:, 2])) % 360
            else:
                # foot: angle 0 = dorsum, 180 = sole
                ang[m] = np.degrees(np.arctan2(off @ lateral, off[:, 1])) % 360
    # trunk/neck/head: t = normalised height, angle around the vertical axis
    m = np.isin(vseg, [0, 1, 2])
    t[m] = np.clip((y[m] - 0.8) / 0.91, 0, 1)
    ang[m] = np.degrees(np.arctan2(np.abs(x[m]), verts[m, 2] + 0.02)) % 360
    codes = np.zeros((len(verts), 4), np.uint8)
    codes[:, 0] = vseg + vsideL * 16
    codes[:, 1] = np.round(t * 255)
    codes[:, 2] = np.round(ang / 360 * 255)
    codes[:, 3] = vdigit
    return codes


if __name__ == '__main__':
    main()
