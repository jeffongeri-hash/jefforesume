/** Axial tissue-label slices cut from the reference brain (see scripts/atlas3d/slice_brain.py). */
import data from './slices.json';

export const TISSUE = { air: 0, bone: 1, csf: 2, white: 3, gray: 4, caudate: 5, putamen: 6, pallidum: 7, thalamus: 8, ventricle: 9, insula: 10, cerebellum: 11, brainstem: 12 } as const;

export type Slice = { id: string; name: string; y: number; labels: Uint8Array };
export const SLICE_GRID = { width: data.width, height: data.height, res: data.res, x0: data.x0, z1: data.z1 };

export const SLICES: Slice[] = data.levels.map((level) => {
  const labels = new Uint8Array(data.width * data.height);
  let at = 0;
  for (const run of level.rle.split(' ')) {
    const [value, count] = run.split(':').map(Number);
    labels.fill(value, at, at + count);
    at += count;
  }
  return { id: level.id, name: level.name, y: level.y, labels };
});

/** Model coordinates of a pixel centre. +x = patient LEFT (image right), +z = anterior (image top). */
export const pixelToModel = (col: number, row: number): [number, number] => [data.x0 + (col + 0.5) * data.res, data.z1 - (row + 0.5) * data.res];
export const modelToPixel = (x: number, z: number): [number, number] => [(x - data.x0) / data.res, (data.z1 - z) / data.res];
export const isBrain = (label: number) => label >= TISSUE.white && label !== TISSUE.ventricle;
