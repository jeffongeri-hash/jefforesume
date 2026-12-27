export type PathologyId = 'atherosclerosis' | 'stenosis' | 'embolism' | 'aneurysm' | 'dissection' | 'dvt' | 'phlebitis' | 'reflux' | 'pe' | 'pad-cvi' | 'shock';

export type Pathology = {
  id: PathologyId; name: string; inset: string;
  mechanism: string; signs: string[]; ultrasound: string; warning?: string; source: string;
};

export const PATHOLOGIES: Pathology[] = [
  { id: 'atherosclerosis', name: 'Atherosclerotic plaque', inset: 'Eccentric lipid-rich plaque beneath an intact or ruptured fibrous cap',
    mechanism: 'LDL enters the intima, is modified, and recruits monocytes; foam cells and migrating smooth muscle build a plaque at branch points with disturbed flow. Rupture or erosion exposes thrombogenic material.',
    signs: ['Silent for years.', 'Presents as angina, claudication, transient or permanent neurologic deficit depending on the bed.'], ultrasound: 'Carotid duplex shows plaque morphology and velocity; CT/angiography characterises other beds.', warning: 'Sudden chest pain or new neurologic deficit is an emergency regardless of prior stenosis grade.', source: 'aha-pad' },
  { id: 'stenosis', name: 'Fixed stenosis', inset: 'Concentric narrowing with acceleration through the throat and turbulence beyond',
    mechanism: 'As the lumen narrows, velocity rises across the lesion and pressure falls downstream. Flow limitation appears first with exercise. Poiseuille describes long uniform tubes and does not predict a focal stenosis exactly.',
    signs: ['Exertional symptoms relieved by rest.', 'Bruit may be present; its absence does not exclude a tight lesion.'], ultrasound: 'Duplex: focal velocity increase, then spectral broadening and damped distal waveform.', source: 'aha-pad' },
  { id: 'embolism', name: 'Arterial embolism and acute limb ischaemia', inset: 'Embolus lodged at a bifurcation; no flow beyond',
    mechanism: 'Clot (often cardiac, e.g. atrial fibrillation) or plaque debris travels distally and lodges where the artery narrows, commonly the femoral bifurcation. In-situ thrombosis on plaque is the other major cause.',
    signs: ['Pain, pallor, pulselessness, paraesthesia, paralysis, poikilothermia.', 'Sensory loss and weakness signal a threatened limb; pulses elsewhere help localise.'], ultrasound: 'Absent colour and Doppler flow beyond the occlusion; compare with the other limb. Do not delay vascular referral for imaging.', warning: 'ACUTE LIMB ISCHAEMIA is a vascular emergency: immediate vascular surgery involvement and anticoagulation per protocol.', source: 'aha-pad' },
  { id: 'aneurysm', name: 'Abdominal aortic aneurysm', inset: 'Dilated wall with laminated mural thrombus',
    mechanism: 'Degradation of medial elastin and collagen with inflammation allows progressive dilation; wall tension rises as radius grows. Mural thrombus often lines the sac.',
    signs: ['Usually silent until large; pulsatile mass is unreliable.', 'Rupture: abdominal, back or flank pain with hypotension or syncope.'], ultrasound: 'Measure outer wall to outer wall in transverse; bedside ultrasound detects aneurysm but cannot exclude rupture.', warning: 'Suspected rupture or symptomatic aneurysm is an emergency.', source: 'aha-aortic' },
  { id: 'dissection', name: 'Aortic dissection', inset: 'Intimal tear, flap, true lumen and pressurised false lumen',
    mechanism: 'An intimal tear (or intramural haemorrhage) lets blood split the media, creating a false lumen that can propagate, compress the true lumen and obstruct branches. Stanford A involves the ascending aorta; B does not.',
    signs: ['Abrupt severe chest or back pain; presentations vary and can be painless.', 'Pulse or pressure differences, neurologic deficit, new aortic regurgitation — absence does not exclude it.'], ultrasound: 'A flap on focused views is helpful when seen; a normal scan does not rule out dissection. CTA or TEE is definitive.', warning: 'Type A dissection is a surgical emergency.', source: 'aha-aortic' },
  { id: 'dvt', name: 'Deep vein thrombosis', inset: 'Thrombus anchored in a valve sinus, extending centrally',
    mechanism: 'Stasis, endothelial injury and hypercoagulability (Virchow triad) favour thrombus, often starting in calf sinuses or valve pockets and propagating toward the heart.',
    signs: ['Unilateral swelling, pain, warmth; may be silent.', 'Clinical signs alone are unreliable: use pretest probability, D-dimer and ultrasound.'], ultrasound: 'Failure of the vein to compress completely is the key finding (femoral, popliteal). Do not compress forcefully over a known mobile clot.', warning: 'Chest pain, dyspnoea, syncope or hypoxaemia raises concern for pulmonary embolism.', source: 'ash-vte' },
  { id: 'phlebitis', name: 'Superficial thrombophlebitis', inset: 'Clot and inflamed wall in a vein just beneath the skin',
    mechanism: 'Thrombosis with inflammation in a superficial vein (often the great saphenous or a varicosity). Extension into the deep system can occur near the saphenofemoral or saphenopopliteal junctions.',
    signs: ['Tender, red, palpable cord along the vein.', 'Extensive or proximal involvement needs duplex to look for DVT.'], ultrasound: 'Non-compressible superficial segment; measure its length and distance from the deep junction.', source: 'ash-vte' },
  { id: 'reflux', name: 'Venous reflux and varicosities', inset: 'Valve cusps fail to meet; dilated tortuous vein with backflow',
    mechanism: 'Incompetent valves allow backward flow on standing, raising venous pressure in superficial veins, which dilate and become tortuous.',
    signs: ['Aching and heaviness worse on standing, visible varicosities, ankle oedema.'], ultrasound: 'Standing duplex demonstrates reversed flow after calf compression–release.', source: 'ash-vte' },
  { id: 'pe', name: 'Pulmonary embolism (leg vein → lung)', inset: 'Thrombus straddling a pulmonary artery branch with unperfused lung beyond',
    mechanism: 'A thrombus breaks free and travels: popliteal/femoral vein → iliac → IVC → right atrium → right ventricle → pulmonary artery. Obstruction and vasoconstriction raise RV afterload and waste ventilation.',
    signs: ['Dyspnoea, pleuritic pain, tachycardia, syncope; presentations are variable.', 'Hypotension indicates high-risk PE with RV failure.'], ultrasound: 'RV dilation and septal flattening support, but do not prove, PE; normal echo does not exclude it. CTPA or V/Q confirms.', warning: 'Shock or syncope with suspected PE is a time-critical emergency.', source: 'ash-vte' },
  { id: 'pad-cvi', name: 'Chronic PAD vs venous insufficiency', inset: 'Left: narrowed stiff artery. Right: dilated vein with leaking valve',
    mechanism: 'PAD (shown on the LEFT leg) limits arterial inflow; venous insufficiency (RIGHT leg) impairs outflow and raises venous pressure. Both can coexist.',
    signs: ['PAD: claudication, cool pale or shiny hairless skin, weak pulses, painful punched-out distal ulcers, worse with elevation.', 'Venous: aching improved by elevation, oedema, brown gaiter pigmentation, shallow medial-ankle ulcers.'], ultrasound: 'Ankle–brachial index before compression therapy; duplex for arterial stenosis or venous reflux.', source: 'aha-pad' },
  { id: 'shock', name: 'Shock: vasodilation vs vasoconstriction', inset: 'Same arteriole dilated (distributive) and constricted (compensation)',
    mechanism: 'Distributive shock (sepsis, anaphylaxis, neurogenic) lowers resistance through inappropriate dilation and leak. Hypovolaemic and cardiogenic shock usually provoke intense vasoconstriction to defend pressure.',
    signs: ['Dilated phase: warm flushed skin may occur early, but cold peripheries do not exclude sepsis.', 'Constricted: cool mottled skin, delayed capillary refill, narrow pulse pressure.'], ultrasound: 'Focused echo, IVC and lung views help differentiate; no single view defines shock type.', warning: 'Hypotension or signs of hypoperfusion need immediate assessment; pressure alone can be normal in early shock.', source: 'openstax-20' },
];

export const VASCULAR_REFERENCES = [
  { id: 'openstax-20', label: 'OpenStax A&P 2e §20.1 — Structure and function of blood vessels', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels' },
  { id: 'openstax-205', label: 'OpenStax A&P 2e §20.5 — Circulatory pathways', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways' },
  { id: 'starling', label: 'Levick & Michel — Microvascular fluid exchange and the revised Starling principle (2010)', url: 'https://pubmed.ncbi.nlm.nih.gov/20200043/' },
  { id: 'aha-pad', label: '2024 ACC/AHA multisociety guideline — lower-extremity peripheral artery disease', url: 'https://pubmed.ncbi.nlm.nih.gov/38743805/' },
  { id: 'aha-aortic', label: '2022 ACC/AHA guideline — aortic disease', url: 'https://pubmed.ncbi.nlm.nih.gov/36322642/' },
  { id: 'ash-vte', label: 'StatPearls — Deep venous thrombosis', url: 'https://www.ncbi.nlm.nih.gov/books/NBK507708/' },
  { id: 'acep-fast', label: 'ACEP Sonoguide — vascular access', url: 'https://www.acep.org/sonoguide/procedures/vascular-access' },
];

export type ScanSite = { id: string; name: string; view: string; artery: string; vein: string; relation: string; veinSide: number; veinDepth: number };

/** Compression/Doppler landmarks. Appearances are tendencies, not absolutes. */
export const SCAN_SITES: ScanSite[] = [
  { id: 'ij', name: 'Neck: internal jugular and carotid', view: 'ij', artery: 'Common carotid: round, thick-walled, pulsatile', vein: 'Internal jugular: larger, oval, compressible, varies with breathing', relation: 'IJ usually lateral/anterolateral to the carotid under sternocleidomastoid; head rotation can stack them.', veinSide: -1, veinDepth: -0.15 },
  { id: 'fem', name: 'Groin: femoral vessels', view: 'fem', artery: 'Common femoral artery: lateral, round, pulsatile', vein: 'Common femoral vein: medial, compresses fully when patent', relation: 'From lateral to medial: nerve, artery, vein. Distal to the groin the artery moves over the vein.', veinSide: 1, veinDepth: 0 },
  { id: 'pop', name: 'Knee: popliteal vessels', view: 'pop', artery: 'Popliteal artery: deeper', vein: 'Popliteal vein: closer to the probe from behind (superficial to the artery)', relation: 'Scanning the back of the knee: “pop on top” — vein above artery. Duplicated veins are common.', veinSide: 0, veinDepth: -0.55 },
  { id: 'radial', name: 'Wrist: radial artery', view: '', artery: 'Radial artery: small, superficial, pulsatile', vein: 'Paired radial veins: tiny, flank the artery, flatten with minimal pressure', relation: 'Lateral to the flexor carpi radialis tendon over the distal radius.', veinSide: -1, veinDepth: 0 },
];
