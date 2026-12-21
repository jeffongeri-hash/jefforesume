import type { Box, Sdf, Vec3 } from './sdf';

export type Tissue =
  | 'soft' | 'skin' | 'fat' | 'muscle' | 'liver' | 'spleen' | 'cortex' | 'sinus' | 'fluid' | 'urine' | 'vein' | 'artery'
  | 'bone' | 'lung' | 'gas' | 'nerve' | 'fascia' | 'myocardium' | 'metal' | 'catheter';

export type StructureRole = 'landmark' | 'target' | 'finding' | 'hazard' | 'device';

export interface Structure {
  id: string;
  name: string;
  tissue: Tissue;
  /** 3D display colour (hex). */
  color: string;
  opacity: number;
  sdf: Sdf;
  /** Changes whenever the geometry changes, so meshes and bounds can be cached. */
  key: string;
  role: StructureRole;
  /** One-line teaching note shown when the structure is selected. */
  note: string;
  /** Preferred mesh cell size (cm) for thin structures. */
  cell?: number;
}

export interface SceneModel {
  bounds: Box;
  /** Priority order: the first structure containing a point owns it. */
  structures: Structure[];
  /** Anterior lung only: whether the visceral pleura slides against the parietal pleura. */
  lungSliding?: boolean;
  /** Depth (cm from skin plane) hint used for 3D camera framing. */
  focus: Vec3;
}

export type ModuleId = 'fast' | 'piv' | 'central';
export type ViewId =
  | 'ruq' | 'luq' | 'pelvis-sag' | 'pelvis-trans' | 'subxiphoid' | 'pleural-right' | 'pleural-left' | 'lung-right' | 'lung-left'
  | 'piv' | 'ij' | 'subclavian' | 'femoral';
export type AxisMode = 'a' | 'b';
export type DeviceStage = 'anatomy' | 'needle' | 'wire' | 'catheter';
export type Footprint = 'curvilinear' | 'phased' | 'linear';

export interface LabState {
  view: ViewId;
  /** -1..1 slide of the probe along the view's sweep direction. */
  sweep: number;
  /** -1..1 fan (tilt) about the probe's long face. */
  tilt: number;
  /** Probe axis for views that offer two (short/long axis). */
  axis: AxisMode;
  finding: boolean;
  /** 0..1 probe pressure (vascular modules). */
  compression: number;
  /** 0..1 vein-over-artery overlap (internal jugular window). */
  overlap: number;
  /** Needle length inserted beyond the skin, cm. */
  needle: number;
  stage: DeviceStage;
}

export interface ProbePose {
  origin: Vec3;
  /** Unit vector into the body (increasing depth). */
  beam: Vec3;
  /** Unit vector toward screen right. The probe marker faces -lat (screen left). */
  lat: Vec3;
  /** Unit normal of the scan plane. */
  elev: Vec3;
  footprint: Footprint;
  /** Full sector angle (rad) for curvilinear/phased; ignored for linear. */
  fov: number;
  /** Footprint width (cm) for linear probes. */
  width: number;
  depth: number;
}
