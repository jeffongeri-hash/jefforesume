// Needle-versus-beam logic shared by the peripheral IV and central line windows. Pure.
import { add, dot, mul, sub, type Vec3 } from './sdf';
import { inFootprint, planeCoords } from './sonogram';
import type { ProbePose } from './types';
import { NEEDLE_PLANS, NEEDLE_START, NEEDLE_STEP, type NeedlePlan, type VascularView } from './vascularScenes';
import type { PreparedScene } from './views';

/** Half-thickness of the beam (cm): the needle is only displayed where it lies inside this slab. */
export const SLICE = 0.12;

export type NeedleSeen = 'none' | 'shaft' | 'tip';
export interface NeedleStatus {
  tip: Vec3;
  seen: NeedleSeen;
  /** Length of needle hidden beyond the plane when only shaft is seen (cm). */
  beyondPlane: number;
  /** Signed off-plane distance of the tip (cm). */
  tipOffPlane: number;
  tipInVein: boolean;
  tipInArtery: boolean;
  /** Tip has entered and left the target vein: through the posterior wall. */
  posteriorWall: boolean;
  canAdvance: boolean;
  headline: string;
  detail: string;
}

export const needleTip = (plan: NeedlePlan, length: number): Vec3 => add(plan.entry, mul(plan.dir, length));

export function needleStatus(scene: PreparedScene, pose: ProbePose, view: VascularView, length: number): NeedleStatus {
  const plan = NEEDLE_PLANS[view], tip = needleTip(plan, length);
  const tc = planeCoords(pose, tip), rate = dot(plan.dir, pose.elev);
  const tipSeen = Math.abs(tc.e) <= SLICE && inFootprint(pose, tc.u, tc.d);
  let seen: NeedleSeen = tipSeen ? 'tip' : 'none', beyondPlane = 0;
  if (!tipSeen) {
    // Is any other part of the needle inside the beam slab and footprint?
    for (let t = 0; t <= length; t += 0.02) {
      const c = planeCoords(pose, add(plan.entry, mul(plan.dir, t)));
      if (Math.abs(c.e) <= SLICE && inFootprint(pose, c.u, c.d)) { seen = 'shaft'; beyondPlane = Math.max(beyondPlane, length - t); }
    }
    if (seen === 'shaft' && Math.abs(rate) > 1e-3) beyondPlane = Math.abs(tc.e / rate);
  }
  const vein = scene.structures.find((s) => s.id === 'target-vein'), artery = scene.structures.find((s) => s.id === 'artery');
  const tipInVein = !!vein && vein.sdf(tip) < 0, tipInArtery = !!artery && artery.sdf(tip) < 0;
  let entered = false;
  if (vein) for (let t = 0; t <= length; t += 0.03) if (vein.sdf(add(plan.entry, mul(plan.dir, t))) < 0) { entered = true; break; }
  const posteriorWall = entered && !tipInVein;
  const canAdvance = seen === 'tip' && !posteriorWall && !tipInArtery && length < plan.max - 1e-6;
  let headline: string, detail: string;
  if (posteriorWall) { headline = 'Posterior wall crossed'; detail = 'The tip has passed through the back wall of the vein. Stop, withdraw under vision until the tip is back in the lumen, and reassess.'; }
  else if (seen === 'none') { headline = 'Needle not in the beam'; detail = 'Nothing of the needle lies in this plane. Do not advance: move the probe, not the needle, until the tip is found.'; }
  else if (seen === 'shaft') { headline = 'Shaft seen — tip is not in this plane'; detail = `The dot or line on screen is shaft. About ${beyondPlane.toFixed(1)} cm of needle lies beyond the beam. Slide or fan the probe ahead until the dot disappears, then come back to the tip.`; }
  else if (tipInVein) { headline = 'Tip seen inside the vein'; detail = 'Tip centred in the lumen. Flatten the angle and confirm in the second plane; advancing further risks the posterior wall.'; }
  else { headline = 'Tip seen — safe to advance one step'; detail = 'Advance a short step, then move the probe to find the tip again before the next step.'; }
  return { tip, seen, beyondPlane, tipOffPlane: tc.e, tipInVein, tipInArtery, posteriorWall, canAdvance, headline, detail };
}

/** One advance step. Refused (length unchanged) unless the tip is currently visualised. */
export function advanceNeedle(status: NeedleStatus, view: VascularView, length: number): number {
  return status.canAdvance ? Math.min(NEEDLE_PLANS[view].max, +(length + NEEDLE_STEP).toFixed(2)) : length;
}
export const withdrawNeedle = (length: number) => Math.max(NEEDLE_START, +(length - NEEDLE_STEP).toFixed(2));

/** Sweep value (-1..1) that puts the scan plane on the needle tip for the current axis and tilt, or null if unreachable. */
export function sweepToTip(pose: ProbePose, sweepDir: Vec3, range: number, currentSweep: number, tip: Vec3): number | null {
  const e = dot(sub(tip, pose.origin), pose.elev), rate = dot(sweepDir, pose.elev) * range;
  if (Math.abs(rate) < 1e-4) return null;
  const s = currentSweep + e / rate;
  return s >= -1 && s <= 1 ? s : null;
}
