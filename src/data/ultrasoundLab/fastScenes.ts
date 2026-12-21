// Analytic anatomy for the FAST / eFAST windows. Frame: x = patient left (+), y = anterior (+), z = cephalad (+), cm.
import {
  capsule, ellipsoid, expand, halfSpace, intersect, mirrorX, orientedEllipsoid, roundBox, shell, smoothUnion, sphere, subtract, tube, union,
  cross, norm, add, mul, type Sdf, type Vec3,
} from './sdf';
import type { SceneModel, Structure } from './types';

const S = (id: string, name: string, tissue: Structure['tissue'], color: string, opacity: number, role: Structure['role'], sdf: Sdf, key: string, note: string, cell?: number): Structure =>
  ({ id, name, tissue, color, opacity, role, sdf, key, note, cell });

/** Right or left flank (coronal approach). Authored on the patient's right and mirrored for the left. */
export function flankScene(side: 'right' | 'left', finding: 'none' | 'abdominal' | 'pleural'): SceneModel {
  const L = side === 'left';
  const m = (f: Sdf) => (L ? mirrorX(f) : f);
  const k = `flank-${side}`;
  const dome = ellipsoid([-6.5, 0, 3], [6.0, 7, 6.5]);
  const domeInner = union(expand(dome, -0.3), halfSpace([0, 0, 1], 3));
  const insideWall = halfSpace([-1, 0, 0], 12.3);
  const diaphragm = intersect(shell(dome, 0.2), halfSpace([0, 0, -1], -2.2), halfSpace([-1, 0, 0], 12.45));
  const K: Vec3 = L ? [-6.4, -3.0, -0.8] : [-6.6, -2.6, -1.6];
  const kidneyBody = ellipsoid(K, [2.3, 2.6, 5.0]);
  const kidney = subtract(kidneyBody, sphere(add(K, [3.0, 0.6, 0]), 1.75));
  const sinus = intersect(ellipsoid(add(K, [0.55, 0.15, 0]), [1.0, 1.15, 3.1]), expand(kidney, -0.55));
  const fat = expand(kidneyBody, 0.32);
  const abd = finding === 'abdominal';
  const gap = abd ? 0.85 : 0;

  // Solid organ: tapered right hepatic lobe with a caudal tip, or the spleen with a medial hilum.
  const liverTip = capsule([-10.6, -1.3, 2], [-11.2, -1.6, -3.6], 2.0, 0.55);
  const organRaw = L
    ? subtract(ellipsoid(abd ? [-8.7, -2.2, 4.1] : [-9.3, -2.2, 4.8], [2.9, 4.2, 5.2]), sphere(abd ? [-5.3, -1.6, 3.6] : [-5.9, -1.6, 4.3], 2.0))
    : smoothUnion(1.2, ellipsoid([-7.5, 0.5, 5], [5.5, 6.2, 5.2]), liverTip);
  const organ = subtract(intersect(organRaw, domeInner, insideWall), expand(fat, gap));

  const lungBox = roundBox([-6.5, 0, 10.5], [5.6, 6.3, 5.5], 1.5);
  const pleuralSpace = subtract(lungBox, expand(dome, 0.3));
  const pl = finding === 'pleural';
  const lung = pl ? subtract(lungBox, expand(dome, 2.6)) : pleuralSpace;

  const fluidAbd = L
    ? subtract(intersect(union(intersect(expand(organ, 0.95), halfSpace([0, 0, -1], -4.2)), intersect(expand(fat, 0.85), expand(organ, 1.2))), domeInner, insideWall), organ, fat)
    : subtract(intersect(union(intersect(expand(fat, 0.85), expand(organ, 1.25)), intersect(expand(liverTip, 0.75), halfSpace([0, 0, 1], -0.6))), insideWall), organ, fat);

  const ribs = union(...[2.6, 5.2, 7.8, 10.4, 13].map((z) => capsule([-13.0, -6.5, z + 1.6], [-13.0, 6.5, z - 1.6], 0.33)));
  const st: Structure[] = [
    S('ribs', 'Ribs', 'bone', '#e6dcc3', 1, 'hazard', m(ribs), `${k}-ribs`, 'Each rib reflects the beam and casts a clean shadow. Slide a rib space or rotate the probe slightly along the intercostal space to open the window.', 0.12),
    S('kidney-sinus', 'Renal sinus', 'sinus', '#e0c08d', 1, 'landmark', m(sinus), `${k}-sinus`, 'Echogenic central sinus fat around the collecting system; the hilum faces medially.'),
    S('kidney', L ? 'Left kidney' : 'Right kidney', 'cortex', '#a4574b', 0.95, 'landmark', m(kidney), `${k}-kidney`, 'Retroperitoneal, bean-shaped, long axis roughly cephalocaudal. Sweep through both poles; free fluid tracks along its anterior surface.'),
    S('perinephric-fat', 'Perinephric fat', 'fat', '#d8c68f', 0.28, 'landmark', m(fat), `${k}-fat`, 'A normal echogenic rim. Hypoechoic perinephric fat can mimic a thin fluid stripe — real fluid is anechoic, tapers to points and changes with position.'),
  ];
  if (abd) st.push(S('free-fluid', L ? 'Perisplenic / subphrenic fluid' : "Fluid in Morison's pouch", 'fluid', '#b3262d', 0.85, 'finding', m(fluidAbd), `${k}-fluid`,
    L ? 'On the left, fluid usually collects first between the spleen and diaphragm and around the splenic tip, before the splenorenal recess. Scan cephalad and posterior.'
      : "Anechoic stripe between liver and kidney. Follow it to the caudal liver tip — the most sensitive part of the right upper quadrant view."));
  st.push(S('organ', L ? 'Spleen' : 'Liver (right lobe)', L ? 'spleen' : 'liver', L ? '#7b3d55' : '#8f4a3d', 0.92, 'landmark', m(organ), `${k}-organ-${finding}`,
    L ? 'Smaller and more posterior-cephalad than the liver — the probe sits on the posterior axillary line, "knuckles to the bed".'
      : 'The acoustic window. The lobe tapers to a caudal tip lateral to the lower pole of the kidney.'));
  if (pl) st.push(S('pleural-fluid', 'Pleural fluid', 'fluid', '#b3262d', 0.8, 'finding', m(intersect(pleuralSpace, expand(dome, 2.6))), `${k}-pleural`, 'Anechoic space above the diaphragm. Fluid transmits sound, so the thoracic spine becomes visible above the diaphragm (spine sign). Supine sensitivity depends on volume.'));
  st.push(
    S('diaphragm', 'Diaphragm', 'fascia', '#d97c70', 0.9, 'landmark', m(diaphragm), `${k}-diaphragm`, 'Bright curved line separating thorax from abdomen. Pleural fluid lies above it, peritoneal fluid below it — identify it before calling either.', 0.13),
    S('lung', 'Lung base', 'lung', '#9db3c6', 0.5, 'landmark', m(lung), `${k}-lung-${pl}`, 'Aerated lung scatters the beam: nothing real is seen deep to it, and the spine stops at the diaphragm in a normal study.'),
  );
  if (L) {
    st.push(
      S('stomach', 'Stomach (gas)', 'gas', '#c9caa6', 0.55, 'hazard', m(intersect(ellipsoid([-4.6, 3.4, 4.3], [2.5, 2.3, 2.9]), expand(dome, -0.4))), `${k}-stomach`, 'Gas or fluid in the stomach lies anterior-medial and is a common false window or false positive. Move posterior.'),
      S('aorta', 'Abdominal aorta', 'artery', '#c8423f', 0.9, 'landmark', m(tube([[-1.6, -1.6, -9], [-1.5, -1.5, 3], [-1.4, -1.4, 8]], 0.95)), `${k}-aorta`, 'Pulsatile, thick-walled, left of midline anterior to the spine.'),
    );
  } else {
    st.push(S('ivc', 'Inferior vena cava', 'vein', '#3d63c7', 0.9, 'landmark', m(tube([[-2.4, -1.2, -9], [-2.5, -1.0, 2], [-2.2, -0.6, 8]], 0.95)), `${k}-ivc`, 'Thin-walled tubular vessel right of midline. A vessel has walls and continuity in a second plane; free fluid has sharp angular edges.'));
  }
  st.push(
    S('bowel', L ? 'Splenic flexure (gas)' : 'Hepatic flexure (gas)', 'gas', '#c9caa6', 0.55, 'hazard', m(ellipsoid(L ? [-9, 3.4, -3.2] : [-8.2, 4.4, -5.2], [2.4, 2.0, 2.1])), `${k}-bowel`, 'Bowel gas produces dirty shadowing and hides the paracolic gutter. Fluid-filled bowel shows peristalsis and a wall.'),
    S('psoas', 'Psoas muscle', 'muscle', '#a35b55', 0.7, 'landmark', m(capsule([-3.4, -4.6, -9], [-2.7, -4.4, 5], 1.35, 1.0)), `${k}-psoas`, 'Striated muscle medial and posterior to the kidney.'),
    S('spine', 'Vertebral column', 'bone', '#e6dcc3', 1, 'landmark', m(capsule([0, -4.2, -9], [0, -4.2, 13], 2.2)), `${k}-spine`, 'Bright anterior cortex with dense shadow. Normally it disappears above the diaphragm because air-filled lung blocks the beam.'),
    S('wall', 'Flank wall (skin, fat, muscle)', 'muscle', '#c79a8a', 0.16, 'landmark', m(subtract(roundBox([-13.2, 0, 2], [0.8, 7.6, 11], 0.3), expand(ribs, 0.02))), `${k}-wall`, 'Skin, subcutaneous fat and the lateral abdominal / intercostal muscles.'),
  );
  return { bounds: L ? { min: [-3, -8, -9.5], max: [14.4, 8, 13.5] } : { min: [-14.4, -8, -9.5], max: [3, 8, 13.5] }, structures: st, focus: L ? [8, -1.5, 1.5] : [-8, -1.5, 1.5] };
}

/** Suprapubic pelvis (male-pattern schematic: rectovesical pouch). z = 0 at the top of the pubic symphysis. */
export function pelvisScene(finding: boolean): SceneModel {
  const urine = ellipsoid([0, 3.4, 1.7], [4.1, 2.9, 3.2]);
  const bladderOuter = expand(urine, 0.32);
  const rectum = tube([[0, -2.3, -3.6], [0, -2.6, 0.5], [0.4, -2.2, 4.2]], 1.25);
  const loops = union(ellipsoid([-3.2, 3.6, 6.6], [2.2, 1.6, 1.5]), ellipsoid([1.2, 4.2, 7.3], [2.4, 1.5, 1.6]), ellipsoid([3.6, 1.4, 5.6], [1.8, 1.6, 1.5]), ellipsoid([-1.6, 0.8, 6.2], [2.0, 1.4, 1.4]));
  const fluid = subtract(intersect(expand(bladderOuter, 2.1), halfSpace([0, 1, -0.45], 2.3), halfSpace([0, 0, -1], -0.2), halfSpace([0, -1, 0], 0.9)), bladderOuter, expand(rectum, 0.25), loops);
  const st: Structure[] = [
    S('pubis', 'Pubic symphysis', 'bone', '#e6dcc3', 1, 'hazard', roundBox([0, 6.0, -1.5], [2.6, 1.1, 1.3], 0.5), 'pubis', 'Bone shadow at the caudal edge. Place the probe just cephalad to it and angle into the pelvis.'),
    S('urine', 'Bladder lumen (urine)', 'urine', '#d8c555', 0.55, 'landmark', urine, 'urine', 'Intraluminal urine is anechoic but contained by a continuous wall on every side. A full bladder is the window; posterior enhancement can hide small fluid — lower the far gain.'),
    S('bladder-wall', 'Bladder wall', 'muscle', '#c98d7b', 0.5, 'landmark', bladderOuter, 'bladder-wall', 'Smooth echogenic wall. Fluid outside the wall with angular edges is free fluid; fluid inside is urine.', 0.2),
  ];
  if (finding) st.push(S('free-fluid', 'Dependent pelvic free fluid', 'fluid', '#b3262d', 0.85, 'finding', fluid, 'pelvis-fluid', 'Free fluid pools posterior and cephalad to the bladder (rectovesical pouch here; posterior to the uterus in the pouch of Douglas). It is outside the bladder wall and tapers to points.'));
  st.push(
    S('prostate', 'Prostate / bladder base', 'soft', '#b47f6f', 0.85, 'landmark', ellipsoid([0, 2.0, -2.3], [1.9, 1.5, 1.5]), 'prostate', 'Homogeneous structure at the bladder base. Seminal vesicles here, or a uterus, can be mistaken for fluid in one plane only.'),
    S('rectum', 'Rectum (gas)', 'gas', '#c9caa6', 0.5, 'landmark', rectum, 'rectum', 'Posterior midline with gas shadowing.'),
    S('bowel', 'Small-bowel loops', 'gas', '#c9caa6', 0.5, 'hazard', loops, 'pelvis-bowel', 'Loops float cephalad to the bladder. Gas scatters the beam; fluid-filled loops peristalse and have a wall.'),
    S('sacrum', 'Sacrum', 'bone', '#e6dcc3', 1, 'landmark', tube([[0, -4.6, 6.5], [0, -5.2, 1.5], [0, -3.9, -3.2]], 1.25), 'sacrum', 'Posterior bony boundary of the pelvis.'),
    S('rectus', 'Rectus abdominis', 'muscle', '#b3645a', 0.3, 'landmark', roundBox([0, 6.75, 3.9], [6.5, 0.42, 4.6], 0.2), 'rectus', 'Paired strap muscles deep to the subcutaneous fat.'),
    S('wall', 'Skin and subcutaneous fat', 'fat', '#d8c68f', 0.16, 'landmark', roundBox([0, 7.6, 2.2], [6.8, 0.42, 6.4], 0.2), 'pelvis-wall', 'Near-field layers of the lower abdominal wall.'),
  );
  return { bounds: { min: [-7.5, -7, -5.5], max: [7.5, 8.2, 9.5] }, structures: st, focus: [0, 2.5, 1.5] };
}

/** Subxiphoid four-chamber window. z = 0 at the xiphoid tip. */
export function subxiphoidScene(finding: boolean): SceneModel {
  const a = norm([0.75, 0.32, -0.58]);                 // base -> apex: leftward, anterior, inferior
  const n = norm(cross(a, norm(cross([-0.45, 0.85, -0.25], a)))); // toward anterior-right, perpendicular to the long axis
  const b = norm(cross(a, n));
  const B: Vec3 = [0.4, 1.0, 7.3];
  const at = (la: number, ln: number, lb = 0): Vec3 => add(add(add(B, mul(a, la)), mul(n, ln)), mul(b, lb));
  const lvOut = orientedEllipsoid(at(4.3, -1.0), a, n, b, [4.5, 2.5, 2.6]);
  const lvCav = orientedEllipsoid(at(4.0, -1.0), a, n, b, [3.5, 1.5, 1.6]);
  const rvOut = orientedEllipsoid(at(3.5, 1.55), a, n, b, [3.9, 1.9, 2.7]);
  const rvCav = subtract(orientedEllipsoid(at(3.4, 1.7), a, n, b, [3.3, 1.45, 2.25]), expand(lvOut, 0.05));
  const laOut = orientedEllipsoid(at(-1.5, -1.3), a, n, b, [2.0, 2.2, 2.3]);
  const raOut = orientedEllipsoid(at(-1.3, 1.9), a, n, b, [2.0, 2.0, 2.4]);
  const laCav = expand(laOut, -0.3);
  const raCav = subtract(expand(raOut, -0.3), expand(laOut, 0.05));
  const heart = smoothUnion(0.6, lvOut, rvOut, laOut, raOut);
  const eff = finding ? 0.85 : 0.12;
  const dome = ellipsoid([0, 1, -4], [11.5, 7.2, 7.6]);
  const st: Structure[] = [
    S('sternum', 'Xiphoid / sternum', 'bone', '#e6dcc3', 1, 'hazard', roundBox([0, 6.55, 5.2], [1.7, 0.45, 4.9], 0.3), 'sternum', 'If the probe is too steep the beam meets cartilage and bone. Flatten the probe and use an overhand grip.'),
    S('rv', 'Right ventricle', 'vein', '#3d63c7', 0.75, 'landmark', rvCav, 'rv', 'Closest chamber to the probe in this window, just deep to the liver. Thin free wall.'),
    S('lv', 'Left ventricle', 'artery', '#c8423f', 0.75, 'landmark', lvCav, 'lv', 'Thick-walled, deeper and to screen right. Look at global squeeze qualitatively only.'),
    S('ra', 'Right atrium', 'vein', '#5676d0', 0.75, 'landmark', raCav, 'ra', 'Near the liver on screen left. Diastolic collapse of right-sided chambers is a specialist echo sign, not a FAST endpoint.'),
    S('la', 'Left atrium', 'artery', '#d0605c', 0.75, 'landmark', laCav, 'la', 'Deepest chamber in this plane.'),
    S('myocardium', 'Myocardium and septum', 'myocardium', '#a34b47', 0.55, 'landmark', heart, 'myocardium', 'Septum separates the ventricles; the RV free wall is the near wall.'),
  ];
  if (finding) st.push(S('effusion', 'Pericardial effusion', 'fluid', '#b3262d', 0.5, 'finding', expand(heart, eff), 'effusion', 'Anechoic stripe between the heart and the bright pericardium, seen first between liver and RV. An effusion is not tamponade — tamponade is a clinical and haemodynamic diagnosis.'));
  st.push(
    S('pericardium', 'Pericardium', 'fascia', '#ead9c2', 0.3, 'landmark', expand(heart, eff + 0.08), `pericardium-${finding}`, 'Bright line around the heart. An anterior hypoechoic stripe alone is often an epicardial fat pad (it moves with the heart and contains echoes).', 0.2),
    S('liver', 'Liver (left lobe)', 'liver', '#8f4a3d', 0.75, 'landmark', intersect(ellipsoid([-1.2, 3.3, 0.2], [7.4, 3.2, 4.4]), expand(dome, -0.3), halfSpace([0, 1, 0], 6.1)), 'sx-liver', 'The acoustic window. Increase depth until the whole heart and posterior pericardium are on screen.'),
    S('diaphragm', 'Diaphragm', 'fascia', '#d97c70', 0.7, 'landmark', intersect(shell(dome, 0.18), halfSpace([0, 0, -1], -0.5), halfSpace([0, 1, 0], 6.2)), 'sx-diaphragm', 'Bright line between the liver and the heart.', 0.14),
    S('lungs', 'Lungs', 'lung', '#9db3c6', 0.35, 'hazard', union(ellipsoid([9.6, 0.5, 9.6], [3.6, 5, 5.6]), ellipsoid([-7.6, 0.5, 10], [3.6, 5, 5.4])), 'sx-lungs', 'Hyperinflated lung or gastric gas can obscure the window; a parasternal view is the alternative.'),
    S('wall', 'Abdominal wall', 'muscle', '#c79a8a', 0.16, 'landmark', roundBox([0, 6.85, -2.9], [8.5, 0.65, 3.2], 0.3), 'sx-wall', 'Skin, fat and rectus sheath in the epigastrium.'),
  );
  return { bounds: { min: [-11.5, -5.5, -6.5], max: [13.5, 7.8, 16] }, structures: st, focus: [2, 2.5, 5] };
}

/** Anterior chest wall, second to third interspace. y = 0 at the skin; depth is -y. */
export function lungScene(side: 'right' | 'left', finding: boolean): SceneModel {
  const m = (f: Sdf) => (side === 'left' ? mirrorX(f) : f);
  const ribs = union(...[-5.1, -1.7, 1.7, 5.1].map((z) => capsule([-5, -2.55, z + 0.25], [5, -2.55, z - 0.25], 0.55)));
  const slab = (y0: number, y1: number) => roundBox([0, (y0 + y1) / 2, 0], [5, (y0 - y1) / 2, 6.6], 0.05);
  const pleuraY = -3.2, air = finding ? 0.9 : 0;
  const st: Structure[] = [
    S('ribs', 'Ribs', 'bone', '#e6dcc3', 1, 'landmark', m(ribs), `chest-${side}-lribs`, 'Two rib shadows frame the interspace ("bat sign"). The pleural line sits about half a centimetre deep to the rib cortex.', 0.1),
    S('pleura', 'Pleural line', 'fascia', '#f1e6c9', 0.9, 'target', m(subtract(slab(pleuraY + 0.05, pleuraY - 0.07), expand(ribs, 0.25))), `chest-${side}-pleura`, 'Bright horizontal line between the rib shadows. Sliding is the shimmer of visceral on parietal pleura with respiration.', 0.07),
  ];
  if (finding) st.push(S('pleural-air', 'Non-sliding interface (air shown as one cause)', 'lung', '#e9eef2', 0.35, 'finding', m(slab(pleuraY - 0.07, pleuraY - air)), `chest-${side}-ptx`, 'Absent sliding is nonspecific: pneumothorax, apnoea, main-stem intubation, pleural adhesion, bullae and severe consolidation can all abolish it. A lung point is specific; absence alone is not.'));
  st.push(
    S('lung', 'Lung (aerated)', 'lung', '#9db3c6', 0.6, 'landmark', m(slab(pleuraY - 0.07 - air, -7)), `chest-${side}-lung-${finding}`, 'Air reflects nearly all sound. Everything deep to the pleural line is artifact: A-lines are reverberations of the pleural line.'),
    S('intercostal', 'Intercostal muscles', 'muscle', '#a35b55', 0.55, 'landmark', m(subtract(slab(-2.0, pleuraY + 0.07), expand(ribs, 0.02))), `chest-${side}-ics`, 'Three thin muscle layers spanning the interspace.'),
    S('pectoralis', 'Pectoralis major', 'muscle', '#b3645a', 0.4, 'landmark', m(slab(-1.0, -2.0)), `chest-${side}-pec`, 'Striated muscle superficial to the ribs.'),
    S('fat', 'Subcutaneous fat', 'fat', '#d8c68f', 0.25, 'landmark', m(slab(-0.18, -1.0)), `chest-${side}-lfat`, 'Hypoechoic with fine septa. Subcutaneous emphysema here destroys the window.'),
    S('skin', 'Skin', 'skin', '#e2b8a2', 0.3, 'landmark', m(slab(0, -0.18)), `chest-${side}-skin`, 'Probe sagittal in the mid-clavicular line, marker cephalad, least dependent part of the chest.'),
  );
  return { bounds: { min: [-5.2, -7.2, -6.8], max: [5.2, 0.2, 6.8] }, structures: st, lungSliding: !finding, focus: [0, -2.5, 0] };
}
