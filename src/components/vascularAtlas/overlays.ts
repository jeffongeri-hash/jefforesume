/** Whole-body geometry overlays for each pathology mode, built on the traced vessel centrelines. */
import { cumulative, pointAt, smooth, type Vec3 } from '@/lib/atlas3d/geometry';
import { buildTour } from '@/data/vascularAtlas/tours';
import type { PathologyId } from '@/data/vascularAtlas/pathology';
import { SEG, surfacePoint, type SurfacePoint } from '@/data/nerveAtlas/skin';
import { VESSEL_BY_ID } from '@/data/vascularAtlas/vessels';
import type { Blob, Flow, Label, Marker, Tube } from '@/components/atlas3d/AtlasViewer';
import { LUNG_BLOBS, VESSEL_ROUTES } from './common';

export type Overlay = {
  box: [Vec3, Vec3]; view: 'front' | 'back' | 'oblique';
  tubes?: Tube[]; markers?: Marker[]; flows?: Flow[]; labels?: Label[]; blobs?: Blob[];
  /** vessel ids drawn grey (no flow) */
  ischaemic?: string[];
  /** vessel ids emphasised */
  focusVessels: string[];
  skin?: (p: SurfacePoint) => [number, number, number] | null;
};

/** Part of a polyline between two length fractions. */
export function slice(points: Vec3[], from: number, to: number): Vec3[] {
  const lengths = cumulative(points);
  const total = lengths[lengths.length - 1];
  const n = 16;
  return Array.from({ length: n + 1 }, (_, i) => pointAt(points, lengths, total * (from + ((to - from) * i) / n)));
}
const at = (id: string, f: number) => slice(VESSEL_ROUTES[id], f, f)[0];
const part = (id: string, from: number, to: number) => slice(VESSEL_ROUTES[id], from, to);
const tube = (id: string, points: Vec3[], radius: number, color: string, opacity = 1): Tube => ({ id, points, radius, color, opacity });
const join = (...paths: Vec3[][]) => paths.flat();
const offset = (points: Vec3[], f: (u: number) => Vec3) => points.map((p, i) => { const o = f(i / (points.length - 1)); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]] as Vec3; });
const tortuous = (id: string, from: number, to: number, amp: number) => offset(slice(VESSEL_ROUTES[id], from, to).flatMap((p, i, a) => (i < a.length - 1 ? [p, [(p[0] + a[i + 1][0]) / 2, (p[1] + a[i + 1][1]) / 2, (p[2] + a[i + 1][2]) / 2] as Vec3] : [p])), (u) => [Math.sin(u * 46) * amp, 0, Math.cos(u * 37) * amp]);

const LEG_ARTERIES = ['popliteal-a.l', 'anterior-tibial-a.l', 'posterior-tibial-a.l', 'fibular-a.l', 'dorsalis-pedis.l', 'plantar-a.l'];
const CLOT = '#2a0710', PLAQUE = '#f2c230';
const paleLeg = (p: SurfacePoint, left: boolean, from: number): boolean => p.left === left && (p.segment === SEG.foot || (p.segment === SEG.leg && p.t > from));

export function overlayFor(id: PathologyId, variant: 'dilated' | 'constricted'): Overlay {
  switch (id) {
    case 'atherosclerosis': {
      const spots: [string, number, string][] = [['ica.l', 0.06, 'Carotid bifurcation'], ['lad', 0.22, 'Proximal LAD'], ['abdominal-aorta', 0.86, 'Distal aorta'], ['femoral-a.l', 0.7, 'Distal femoral']];
      return {
        box: [[-0.2, 0.45, -0.08], [0.2, 1.62, 0.09]], view: 'front', focusVessels: ['cca.l', 'ica.l', 'eca.l', 'lad', 'lmca', 'abdominal-aorta', 'femoral-a.l'],
        tubes: spots.map(([v, f], i) => tube(`p${i}`, offset(part(v, Math.max(0, f - 0.04), f + 0.04), () => [0.003, 0, 0.003]), v === 'abdominal-aorta' ? 0.008 : 0.0048, PLAQUE)),
        markers: spots.map(([v, f], i) => ({ id: `m${i}`, position: at(v, f), radius: 0.014, color: PLAQUE, ring: true })),
        labels: spots.map(([v, f, text], i) => ({ id: `l${i}`, position: at(v, f), text, tone: 'warn' as const })),
      };
    }
    case 'stenosis':
      return {
        box: [[-0.09, 1.38, -0.06], [0.11, 1.64, 0.08]], view: 'oblique', focusVessels: ['cca.l', 'ica.l', 'eca.l'],
        tubes: [tube('s', part('ica.l', 0.06, 0.18), 0.0062, PLAQUE, 0.75)],
        flows: [
          { id: 'before', points: VESSEL_ROUTES['cca.l'], color: '#ff6b63', speed: 0.035, spacing: 0.02, size: 0.0026 },
          { id: 'throat', points: part('ica.l', 0.04, 0.3), color: '#fff1a8', speed: 0.13, spacing: 0.012, size: 0.0018 },
          { id: 'after', points: part('ica.l', 0.3, 1), color: '#ff6b63', speed: 0.022, spacing: 0.028, size: 0.0022 },
        ],
        labels: [{ id: 'l', position: at('ica.l', 0.12), text: 'Internal carotid origin stenosis', tone: 'warn' }],
      };
    case 'embolism': {
      const source = buildTour('artery', 'leg', 'deep').filter((s) => !s.id.startsWith('cap-'));
      const upto = source.findIndex((s) => s.id === 'femoral-a.l');
      const path = join(...source.slice(0, upto).map((s) => s.points), part('femoral-a.l', 0, 0.12));
      return {
        box: [[-0.14, 0, -0.1], [0.2, 1.42, 0.09]], view: 'front', focusVessels: ['lv', 'arch', 'abdominal-aorta', 'common-iliac-a.l', 'external-iliac-a.l', 'femoral-a.l'],
        ischaemic: ['femoral-a.l', 'deep-femoral-a.l', ...LEG_ARTERIES],
        tubes: [tube('clot', part('femoral-a.l', 0.09, 0.2), 0.0085, CLOT)],
        flows: [{ id: 'embolus', points: path, color: '#c084fc', speed: 0.22, spacing: 50, size: 0.011 }],
        labels: [{ id: 'c', position: at('femoral-a.l', 0.13), text: 'Femoral bifurcation occlusion', tone: 'warn' }, { id: 'd', position: at('posterior-tibial-a.l', 0.6), text: 'No flow beyond' }, { id: 's', position: [0.02, 1.31, 0.03], text: 'Cardiac source' }],
        skin: (p) => (paleLeg(p, true, 0.05) || (p.left && p.segment === SEG.thigh && p.t > 0.6) ? [225, 232, 245] : null),
      };
    }
    case 'aneurysm': {
      const base = part('abdominal-aorta', 0.55, 0.96);
      const bulge = (r: number) => base.slice(0, -1).map((p, i) => tube(`b${r}${i}`, [p, base[i + 1]], r + 0.017 * Math.sin((Math.PI * (i + 0.5)) / (base.length - 1)), r > 0.01 ? '#e5383f' : CLOT, r > 0.01 ? 0.45 : 0.55));
      return {
        box: [[-0.1, 0.94, -0.07], [0.1, 1.2, 0.09]], view: 'oblique', focusVessels: ['abdominal-aorta', 'renal-a.l', 'renal-a.r', 'common-iliac-a.l', 'common-iliac-a.r'],
        tubes: [...bulge(0.011), ...bulge(0.003)],
        flows: [{ id: 'f', points: VESSEL_ROUTES['abdominal-aorta'], color: '#ffd0cc', speed: 0.04, spacing: 0.018, size: 0.0028 }],
        labels: [{ id: 'a', position: at('abdominal-aorta', 0.76), text: 'Infrarenal aneurysm with mural thrombus', tone: 'warn' }, { id: 'r', position: at('renal-a.l', 0.5), text: 'Renal artery (above the sac)' }],
      };
    }
    case 'dissection': {
      const trunk = join(VESSEL_ROUTES['thoracic-aorta'], VESSEL_ROUTES['abdominal-aorta']);
      const route = slice(trunk, 0.02, 0.9);
      const trueLumen = offset(route, (u) => [Math.cos(u * 4) * 0.004, 0, Math.sin(u * 4) * 0.004]);
      const falseLumen = offset(route, (u) => [-Math.cos(u * 4) * 0.008, 0, -Math.sin(u * 4) * 0.008]);
      return {
        box: [[-0.12, 0.98, -0.09], [0.12, 1.42, 0.08]], view: 'oblique', focusVessels: ['arch', 'thoracic-aorta', 'abdominal-aorta'],
        tubes: [tube('true', trueLumen, 0.0058, '#ff5a52', 0.85), tube('false', falseLumen, 0.0085, '#8b5cf6', 0.6)],
        flows: [{ id: 't', points: trueLumen, color: '#ffffff', speed: 0.09, spacing: 0.03, size: 0.0025 }, { id: 'f', points: falseLumen, color: '#e9d5ff', speed: 0.02, spacing: 0.04, size: 0.003 }],
        markers: [{ id: 'tear', position: route[0], radius: 0.014, color: '#facc15', ring: true }],
        labels: [{ id: 'e', position: route[0], text: 'Entry tear (type B shown)', tone: 'warn' }, { id: 'fl', position: falseLumen[9], text: 'False lumen' }, { id: 'tl', position: trueLumen[5], text: 'True lumen' }],
      };
    }
    case 'dvt':
      return {
        box: [[-0.14, 0.05, -0.09], [0.18, 1.02, 0.09]], view: 'front', focusVessels: ['posterior-tibial-v.l', 'popliteal-v.l', 'femoral-v.l', 'external-iliac-v.l'],
        tubes: [tube('clot', part('popliteal-v.l', 0.1, 1), 0.0078, CLOT), tube('clot2', part('femoral-v.l', 0, 0.45), 0.0078, CLOT)],
        flows: [{ id: 'blocked', points: part('posterior-tibial-v.l', 0, 1), color: '#93c5fd', speed: 0.006, spacing: 0.03, size: 0.003 }],
        labels: [{ id: 'c', position: at('femoral-v.l', 0.2), text: 'Femoropopliteal DVT', tone: 'warn' }, { id: 's', position: at('great-saphenous-v.l', 0.5), text: 'Superficial vein (collateral)' }],
        skin: (p) => (paleLeg(p, true, 0) ? [190, 70, 110] : null),
      };
    case 'phlebitis':
      return {
        box: [[-0.04, 0.02, -0.09], [0.18, 0.95, 0.09]], view: 'oblique', focusVessels: ['great-saphenous-v.l', 'femoral-v.l'],
        tubes: [tube('clot', part('great-saphenous-v.l', 0.3, 0.52), 0.0064, CLOT)],
        markers: [{ id: 'sfj', position: at('great-saphenous-v.l', 1), radius: 0.012, color: '#facc15', ring: true }],
        labels: [{ id: 'c', position: at('great-saphenous-v.l', 0.42), text: 'Clotted great saphenous segment', tone: 'warn' }, { id: 'j', position: at('great-saphenous-v.l', 1), text: 'Saphenofemoral junction' }, { id: 'd', position: at('femoral-v.l', 0.35), text: 'Deep vein patent' }],
        skin: (p) => {
          const clot = at('great-saphenous-v.l', 0.41);
          return p.left && (p.segment === SEG.leg || p.segment === SEG.thigh) && Math.abs(p.y - clot[1]) < 0.07 && p.angle > 225 && p.angle < 345 ? [240, 60, 60] : null;
        },
      };
    case 'reflux': {
      const varicose = tortuous('great-saphenous-v.l', 0.05, 0.6, 0.009);
      return {
        box: [[-0.05, 0.02, -0.09], [0.18, 0.92, 0.09]], view: 'oblique', focusVessels: ['great-saphenous-v.l', 'femoral-v.l', 'small-saphenous-v.l'],
        tubes: [tube('v', varicose, 0.0055, '#5b7cf0', 0.95)],
        flows: [{ id: 'back', points: [...varicose].reverse(), color: '#e0e7ff', speed: 0.03, spacing: 0.03, size: 0.003, oscillate: true }],
        labels: [{ id: 'v', position: varicose[Math.floor(varicose.length * 0.45)], text: 'Varicose great saphenous: blood falls back', tone: 'warn' }],
      };
    }
    case 'pe': {
      const route = buildTour('vein', 'leg', 'deep').filter((s) => !s.id.startsWith('cap-'));
      const stop = route.findIndex((s) => s.id === 'lobar-a.l');
      const start = route.findIndex((s) => s.id === 'popliteal-v.l');
      const path = join(...route.slice(start, stop).map((s) => s.points), part('lobar-a.l', 0, 0.45));
      return {
        box: [[-0.14, 0.45, -0.09], [0.16, 1.45, 0.09]], view: 'front', focusVessels: ['popliteal-v.l', 'femoral-v.l', 'external-iliac-v.l', 'common-iliac-v.l', 'ivc', 'ivc-thoracic', 'ra', 'rv', 'pulmonary-trunk', 'pulmonary-a.l', 'lobar-a.l'],
        tubes: [tube('source', part('popliteal-v.l', 0.3, 0.9), 0.0072, CLOT), tube('lodged', part('pulmonary-a.l', 0.55, 1), 0.0085, CLOT)],
        ischaemic: ['lobar-a.l'],
        flows: [{ id: 'embolus', points: path, color: '#facc15', speed: 0.2, spacing: 50, size: 0.01 }],
        blobs: LUNG_BLOBS.map((b) => (b.id === 'lung-l' ? { ...b, color: '#94a3b8', opacity: 0.3 } : b)),
        labels: [{ id: 'o', position: at('popliteal-v.l', 0.6), text: '1. Leg vein thrombus' }, { id: 'i', position: at('ivc', 0.5), text: '2. IVC' }, { id: 'h', position: [-0.02, 1.29, 0.03], text: '3. Right heart' }, { id: 'l', position: at('pulmonary-a.l', 0.8), text: '4. Lodges in the pulmonary artery', tone: 'warn' }],
      };
    }
    case 'pad-cvi': {
      const plaques: [string, number][] = [['femoral-a.l', 0.35], ['femoral-a.l', 0.75], ['popliteal-a.l', 0.5], ['posterior-tibial-a.l', 0.4], ['anterior-tibial-a.l', 0.3]];
      const varicose = tortuous('great-saphenous-v.r', 0.05, 0.45, 0.007);
      return {
        box: [[-0.18, 0, -0.1], [0.18, 0.92, 0.09]], view: 'front', focusVessels: ['femoral-a.l', 'popliteal-a.l', 'posterior-tibial-a.l', 'anterior-tibial-a.l', 'great-saphenous-v.r', 'femoral-v.r', 'posterior-tibial-v.r'],
        tubes: [...plaques.map(([v, f], i) => tube(`p${i}`, part(v, f - 0.05, f + 0.05), 0.0058, PLAQUE)), tube('var', varicose, 0.0052, '#5b7cf0')],
        flows: [{ id: 'thin', points: join(VESSEL_ROUTES['femoral-a.l'], VESSEL_ROUTES['popliteal-a.l'], VESSEL_ROUTES['posterior-tibial-a.l']), color: '#ffb4ae', speed: 0.03, spacing: 0.09, size: 0.003 }, { id: 'pool', points: [...varicose].reverse(), color: '#c7d2fe', speed: 0.012, spacing: 0.025, size: 0.003, oscillate: true }],
        labels: [{ id: 'pad', position: at('femoral-a.l', 0.75), text: 'LEFT: peripheral artery disease', tone: 'warn' }, { id: 'cvi', position: at('great-saphenous-v.r', 0.25), text: 'RIGHT: venous insufficiency', tone: 'warn' }],
        skin: (p) => (paleLeg(p, true, 0.6) ? [225, 232, 245] : paleLeg(p, false, 0.6) ? [150, 90, 50] : null),
      };
    }
    default: {
      const limbs = ['brachial-a', 'radial-a', 'ulnar-a', 'femoral-a', 'popliteal-a', 'posterior-tibial-a', 'anterior-tibial-a'].flatMap((n) => [`${n}.l`, `${n}.r`]).filter((n) => VESSEL_BY_ID.has(n));
      const dilated = variant === 'dilated';
      return {
        box: [[-0.36, 0, -0.12], [0.36, 1.71, 0.12]], view: 'front', focusVessels: [...limbs, 'arch', 'thoracic-aorta', 'abdominal-aorta', 'cca.l', 'cca.r', 'external-iliac-a.l', 'external-iliac-a.r'],
        tubes: limbs.map((n) => tube(n, VESSEL_ROUTES[n], dilated ? 0.0085 : 0.0022, dilated ? '#ff7a6b' : '#9f1239', dilated ? 0.55 : 1)),
        flows: ['brachial-a.l', 'femoral-a.l', 'brachial-a.r', 'femoral-a.r'].map((n) => ({ id: `${n}-${variant}`, points: VESSEL_ROUTES[n], color: '#ffffff', speed: dilated ? 0.04 : 0.11, spacing: dilated ? 0.03 : 0.09, size: 0.0034 })),
        labels: [{ id: 'x', position: at('femoral-a.r', 0.5), text: dilated ? 'Dilated peripheral arteries and arterioles' : 'Constricted peripheral arteries and arterioles', tone: 'warn' }],
        skin: (p) => ([SEG.hand, SEG.forearm, SEG.foot, SEG.leg].includes(p.segment as 4) ? (dilated ? [255, 110, 90] : [170, 190, 230]) : null),
      };
    }
  }
}

export const overlaySkin = (overlay: Overlay) => (codes: Uint8Array, o: number, pos: Float32Array, v: number): [number, number, number] =>
  overlay.skin?.(surfacePoint(codes, o, pos[v * 3], pos[v * 3 + 1])) ?? [120, 128, 145];

export const smoothPath = smooth;
