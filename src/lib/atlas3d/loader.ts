/**
 * Decode-once cache for the self-hosted reference meshes used by the nerve and circulation atlases.
 * Geometry is shared between viewers; each viewer creates its own meshes and materials.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

export type AtlasSystem = 'nervous' | 'cardiovascular' | 'skeletal' | 'muscular';
export type SourceMesh = { name: string; geometry: THREE.BufferGeometry; matrix: THREE.Matrix4 };

const cache = new Map<AtlasSystem, Promise<SourceMesh[]>>();
const listeners = new Map<AtlasSystem, Set<(fraction: number) => void>>();
let loader: GLTFLoader | null = null;

export function loadSystem(system: AtlasSystem, onProgress?: (fraction: number) => void): Promise<SourceMesh[]> {
  if (onProgress) {
    if (!listeners.has(system)) listeners.set(system, new Set());
    listeners.get(system)!.add(onProgress);
  }
  let pending = cache.get(system);
  if (!pending) {
    if (!loader) loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/draco/'));
    pending = new Promise<SourceMesh[]>((resolve, reject) => {
      loader!.load(
        `/anatomy-models/atlas-lite/${system}.glb`,
        async (gltf) => {
          try {
            gltf.scene.updateMatrixWorld(true);
            const nodes: { name?: string; mesh?: number }[] = gltf.parser.json.nodes ?? [];
            const out: SourceMesh[] = [];
            // Exact names come from the glTF JSON: GLTFLoader sanitizes object names.
            await Promise.all(nodes.map(async (node, index) => {
              if (node.mesh === undefined || !node.name) return;
              const object: THREE.Object3D = await gltf.parser.getDependency('node', index);
              object.traverse((child) => {
                const mesh = child as THREE.Mesh;
                if (mesh.isMesh) out.push({ name: node.name!, geometry: mesh.geometry, matrix: mesh.matrixWorld.clone() });
              });
            }));
            resolve(out);
          } catch (error) {
            reject(error);
          }
        },
        (event) => { if (event.total) listeners.get(system)?.forEach((fn) => fn(event.loaded / event.total)); },
        reject,
      );
    }).catch((error) => {
      cache.delete(system);
      throw error;
    });
    cache.set(system, pending);
  }
  return pending;
}

export type BodySurface = { positions: Float32Array; codes: Uint8Array; index: Uint32Array };
let body: Promise<BodySurface> | null = null;

/** Smoothed body envelope derived from the reference meshes (see scripts/atlas3d/build_geometry.py). */
export function loadBody(): Promise<BodySurface> {
  if (!body) {
    body = fetch('/anatomy-models/atlas-body.bin')
      .then((response) => {
        if (!response.ok) throw new Error('body surface unavailable');
        return response.arrayBuffer();
      })
      .then(parseBody)
      .catch((error) => {
        body = null;
        throw error;
      });
  }
  return body;
}

export function parseBody(buffer: ArrayBuffer): BodySurface {
  const view = new DataView(buffer);
  if (String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3)) !== 'BODY') throw new Error('not a body surface');
  const vertices = view.getUint32(4, true), triangles = view.getUint32(8, true);
  const quantised = new Int16Array(buffer, 12, vertices * 3);
  const codes = new Uint8Array(buffer, 12 + vertices * 6, vertices * 4);
  const offset = Math.ceil((12 + vertices * 10) / 4) * 4;
  const positions = new Float32Array(vertices * 3);
  for (let i = 0; i < positions.length; i++) positions[i] = quantised[i] / 10000;
  return { positions, codes, index: new Uint32Array(buffer.slice(offset, offset + triangles * 12)) };
}
