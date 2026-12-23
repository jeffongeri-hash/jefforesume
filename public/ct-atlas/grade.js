// The "Grade it" panel on the lumbar spine. Enter a measurement, or draw a line and press "Use my line".
// Cut-offs and their sources are listed at the foot of the panel. Edit the words freely.
const NORMAL_DISC = { 'L1–L2': 9.2, 'L2–L3': 10.6, 'L3–L4': 11.3, 'L4–L5': 11.4, 'L5–S1': 10.5 };
export const GRADES = [
  { id: 'slip', name: 'Slip (spondylolisthesis)', view: 'Middle side view',
    how: 'Draw one line from the back corner of the upper bone to the back corner of the lower bone, along the top of the lower bone. That is the slip. Then measure the full length of that lower endplate.',
    fields: [['Slip', 0, 60], ['Endplate length', 15, 60]],
    sort: ([s, e]) => { const p = s / e * 100; if (p < 5) return [0, `${p.toFixed(0)}%`, 'In line. A step of 1 or 2 mm is within measuring error.']; const g = p <= 25 ? 1 : p <= 50 ? 2 : p <= 75 ? 3 : p <= 100 ? 4 : 5; return [g < 2 ? 1 : g < 3 ? 2 : 3, `Grade ${['', 'I', 'II', 'III', 'IV', 'V'][g]} (${p.toFixed(0)}%)`, g < 3 ? 'Low grade. Check both pars for a break, and check the nerve tunnel at this level.' : 'High grade. Needs a spine surgeon.']; } },
  { id: 'disc', name: 'Disc space loss', view: 'Middle side view',
    how: 'Measure from endplate to endplate at the middle of the disc. Do the same for the healthiest disc nearby, usually the one above.',
    fields: [['This disc', 0, 25], ['Healthy disc nearby', 4, 25]],
    sort: ([a, b]) => { const l = 100 - a / b * 100; return l < 20 ? [0, l > 0 ? `${l.toFixed(0)}% less` : 'No loss', 'Within normal variation.'] : l < 33 ? [1, `${l.toFixed(0)}% lost`, 'Mild narrowing.'] : l < 60 ? [2, `${l.toFixed(0)}% lost`, 'Moderate narrowing. Look for spurs, white endplates and gas.'] : [3, `${l.toFixed(0)}% lost`, 'Severe narrowing. Check the nerve tunnels at this level.']; },
    note: `Average middle heights on CT: ${Object.entries(NORMAL_DISC).map(([k, v]) => `${k} ${v}`).join(', ')} mm. L5–S1 is often lower than L4–L5 in healthy people. There is no agreed cut-off, so these bands are a teaching guide.` },
  { id: 'canal', name: 'Central canal', view: 'Middle side view, at disc level',
    how: 'Measure front to back, from the back of the disc or bone to the front of the back arch. Use the tightest point.',
    fields: [['Front to back', 2, 35]],
    sort: ([d]) => d < 10 ? [3, 'Under 10 mm', 'Absolute stenosis by the classic bony limit.'] : d <= 12 ? [2, '10 to 12 mm', 'Relative stenosis. A bulging disc or thick ligament can tip it over.'] : d < 15 ? [1, '12 to 15 mm', 'Not stenotic by bone, but on the small side. Soft tissue may still squeeze it.'] : [0, 'Over 15 mm', 'Bony canal is wide enough.'],
    note: 'Bone alone misses soft tissue. Many people with a narrow canal have no symptoms, so match it to the patient. MRI grades crowding of the nerves better.' },
  { id: 'foramen', name: 'Nerve tunnel (foramen)', view: 'Side view through the row of keyholes',
    how: 'Height: from the bottom of the upper pedicle to the top of the lower pedicle. Then measure the disc height at its back edge.',
    fields: [['Foramen height', 2, 30], ['Back of disc', 0, 15]],
    sort: ([h, d]) => h <= 15 && d <= 4 ? [3, 'Both low', 'Both are at or under the limits linked to a squeezed nerve. Look hard at the fat.'] : h <= 15 || d <= 4 ? [2, 'One is low', 'One limit is crossed. Look at the fat round the nerve before you call it.'] : [0, 'Both above the limits', 'Height is fine. Spurs can still narrow it from front to back, so look at the fat.'],
    note: 'Average height on CT in young adults: about 17 to 19 mm from L1 to L5, and about 16 mm at L5–S1. L5–S1 can sit near the limit without disease.' },
  { id: 'fat', name: 'Nerve tunnel, by the fat', view: 'Side view through the row of keyholes',
    how: 'Look at the black fat round the gray nerve. This is how radiologists grade it. The scale was made for MRI, but the same look works on CT.',
    pick: [['Fat all round the nerve', 0, 'Normal', 'No stenosis.'], ['Fat gone on two opposite sides', 1, 'Mild', 'Above and below, or front and back.'], ['Fat gone on all four sides, nerve still round', 2, 'Moderate', ''], ['Nerve flattened or changed in shape', 3, 'Severe', 'Match it to the leg pain and weakness.']] },
  { id: 'height', name: 'Compression fracture', view: 'Middle side view',
    how: 'Measure the shortest height of the squashed body. Compare with the same spot on the bone above or below.',
    fields: [['Shortest height', 2, 45], ['Normal neighbor', 10, 45]],
    sort: ([a, b]) => { const l = 100 - a / b * 100; return l < 20 ? [0, `${Math.max(0, l).toFixed(0)}% lost`, 'Below the usual limit for a fracture. Look at the endplate for a break anyway.'] : l <= 25 ? [1, `${l.toFixed(0)}% lost`, 'Mild.'] : l <= 40 ? [2, `${l.toFixed(0)}% lost`, 'Moderate.'] : [3, `${l.toFixed(0)}% lost`, 'Severe.']; },
    note: 'Always check the back wall. If it is broken or pushed into the canal, it is a burst fracture whatever the height.' },
];
const SOURCES = [
  ['Slip: Meyerding grading', 'https://www.ncbi.nlm.nih.gov/books/NBK430767/'],
  ['Disc heights on CT: Jentzsch 2024', 'https://doaj.org/article/f4905eba94db473493f21c6e2fad1a62'],
  ['Canal limits: Verbiest, in StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK531493/'],
  ['No agreed criteria: Delphi survey 2012', 'https://pubs.rsna.org/doi/abs/10.1148/radiol.12111930'],
  ['Foramen and disc limits: Hasegawa 1995', 'https://pubmed.ncbi.nlm.nih.gov/7822353/'],
  ['Foramen size on CT: 1,000 patients', 'https://jss.amegroups.org/article/view/7369/html'],
  ['Foramen by fat: Lee 2010', 'https://pubmed.ncbi.nlm.nih.gov/20308517/'],
];
const LEVEL = ['Normal', 'Mild', 'Moderate', 'Severe'];
let last = 'slip'; const kept = {};
export function gradePanel(el, ruler, measure) {
  const box = el('div', { className: 'grade' }), sel = el('select', { ariaLabel: 'What to grade' }, ...GRADES.map(g => el('option', { value: g.id, textContent: g.name }))), body = el('div'); sel.value = last;
  const fill = () => {
    last = sel.value; const g = GRADES.find(x => x.id === last), v = kept[last] ??= [], out = el('div', { className: 'verdict', role: 'status' });
    const say = (n, a, b) => { out.dataset.n = n; out.replaceChildren(el('b', { textContent: last === 'slip' ? a : `${LEVEL[n]}. ${a}` }), el('span', { textContent: b })); };
    const work = () => { const ok = g.fields.every((f, i) => v[i] >= f[1] && v[i] <= f[2]); if (ok) return say(...g.sort(v)); delete out.dataset.n; out.replaceChildren(el('span', { textContent: g.fields.length > 1 ? 'Enter both numbers in millimeters.' : 'Enter the number in millimeters.' })); };
    body.replaceChildren(el('p', { className: 'of', textContent: g.view }), el('p', { textContent: g.how }));
    if (g.pick) { for (const [t, n, a, b] of g.pick) { const x = el('button', { className: 'read', onclick: () => { v[0] = t; for (const q of body.querySelectorAll('.read')) q.setAttribute('aria-pressed', q === x); say(n, '', b); out.firstChild.textContent = `${a}`; } }, el('b', { textContent: t })); if (v[0] === t) queueMicrotask(() => x.click()); body.append(x); } }
    else {
      g.fields.forEach(([n, lo, hi], i) => { const x = el('input', { type: 'number', min: lo, max: hi, step: .5, inputMode: 'decimal', value: v[i] ?? '' }); x.oninput = () => { v[i] = x.value === '' ? undefined : +x.value; work(); };
        body.append(el('div', { className: 'gf' }, el('label', {}, n, x), el('button', { textContent: 'Use my line', onclick: () => { const mm = ruler(); if (!mm) { measure(); out.replaceChildren(el('span', { textContent: 'Measuring is on. Drag a line across the picture, then press “Use my line”.' })); return; } v[i] = +mm.toFixed(1); x.value = v[i]; work(); } }))); });
      work();
    }
    body.append(out, ...(g.note ? [el('p', { className: 'small', textContent: g.note })] : []));
  };
  sel.onchange = fill; fill();
  box.append(sel, body, el('details', {}, el('summary', { textContent: 'Where these limits come from' }), ...SOURCES.map(([n, u]) => el('p', {}, el('a', { href: u, target: '_blank', rel: 'noopener', textContent: n })))), el('p', { className: 'small', textContent: 'For learning. Do not use this to report a patient’s scan.' }));
  return box;
}
