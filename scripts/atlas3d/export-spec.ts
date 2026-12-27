// Dumps the mesh lists the geometry builder needs. Run: bun scripts/atlas3d/export-spec.ts > spec.json
import { VESSELS } from '../../src/data/vascularAtlas/vessels';
import { allTourRoutes } from '../../src/data/vascularAtlas/tourLegs';
import { STRUCTURES } from '../../src/data/nerveAtlas/structures';

console.log(JSON.stringify({
  vessels: VESSELS.map((v) => ({ id: v.id, kind: v.kind, meshes: v.meshes, toward: v.toward })),
  tours: allTourRoutes(),
  nerves: STRUCTURES.map((s) => ({ id: s.id, meshes: s.meshes, parents: s.parents, schematic: s.schematic, division: s.division })),
}));
