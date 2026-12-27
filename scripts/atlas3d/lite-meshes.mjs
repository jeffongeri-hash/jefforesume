// Derives lighter copies of the reference meshes for the nerve and circulation atlases.
// Setup: bun add @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer draco3dgltf
// Run: node lite.mjs <project root>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, draco, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import fs from 'node:fs';
const root = process.argv[2];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule(),
});
await MeshoptSimplifier.ready;
fs.mkdirSync(`${root}/public/anatomy-models/atlas-lite`, { recursive: true });
for (const name of ['cardiovascular', 'nervous', 'skeletal', 'muscular']) {
  const doc = await io.read(`${root}/public/anatomy-models/${name}.glb`);
  const tris = () => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((a, p) => a + (p.getIndices()?.getCount() ?? 0) / 3, 0);
  const before = tris();
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.22, error: 0.0015 }), prune({ keepLeaves: true }), draco({ quantizePositionBits: 14 }));
  const out = `${root}/public/anatomy-models/atlas-lite/${name}.glb`;
  await io.write(out, doc);
  console.log(name, before, '->', tris(), fs.statSync(out).size);
}
