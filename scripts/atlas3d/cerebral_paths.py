"""Branch centrelines of the reference cerebral arteries, for the stroke atlas flow animation.

Writes src/data/strokeAtlas/branches.json (metres). Derivative of the CC BY-SA meshes.
Run from the project root: python3 scripts/atlas3d/cerebral_paths.py
"""
import json, os, sys
import numpy as np
from scipy.sparse.csgraph import dijkstra

sys.path.insert(0, os.path.dirname(__file__))
import build_geometry as bg  # noqa: E402

routes = json.load(open('src/data/atlas3d/routes.json'))['vessels']
BRANCHES = {  # parent route → branch meshes
    'mca': ['Middle cerebral artery (M3 segment)', 'Middle cerebral artery (M3-segment)', 'Temporal branches of middle cerebral artery', 'Parietal branches of middle cerebral artery', 'Artery of central sulcus', 'Artery of precentral sulcus', 'Insular branches of middle cerebral artery (M2-segment)', 'Insular branches of middle cerebral artery (M2)'],
    'aca': ['Pericallosal artery', 'Callosomarginal artery'],
    'pca': ['Parieto-occipital artery', 'Lateral occipital artery', 'Medial occipital artery'],
    'deep': ['Proximal lateral striate branches', 'Distal lateral striate branches'],
}


def main():
    for s in bg.SYSTEMS:
        bg.MESH[s] = bg.load(s) if s == 'cardiovascular' else {}
    out = []
    for group, names in BRANCHES.items():
        for side in 'lr':
            parent = routes[f'{"mca" if group == "deep" else group}.{side}']
            for name in names:
                full = f'{name}.{side}'
                if full not in bg.MESH['cardiovascular']:
                    continue
                start = bg.nearest_vertex(full, np.array(parent))
                w, g, _ = bg.welded(full)
                dist = dijkstra(g, indices=start)
                dist = np.where(np.isfinite(dist), dist, -1)
                ends = []
                for i in np.argsort(-dist):
                    if all(np.linalg.norm(w[i] - w[e]) > 0.028 for e in ends):
                        ends.append(int(i))
                    if len(ends) == (4 if group == 'mca' else 2):
                        break
                for k, end in enumerate(ends):
                    path = bg.centreline(full, start, end, 0.005)
                    if len(path) < 4:
                        continue
                    # lead in from the parent artery so flow is continuous
                    near = np.array(parent)[np.argmin(np.linalg.norm(np.array(parent) - path[0], axis=1))]
                    lead = near + (path[0] - near) * np.array([[0.0], [0.5]])
                    out.append({'id': f'{full}#{k}', 'group': group, 'side': side, 'mesh': full, 'points': bg.rnd(np.vstack([lead, path]))})
    json.dump(out, open('src/data/strokeAtlas/branches.json', 'w'), separators=(',', ':'))
    print(len(out), 'branches', os.path.getsize('src/data/strokeAtlas/branches.json'))


if __name__ == '__main__':
    main()
