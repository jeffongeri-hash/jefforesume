export type ReceptorId = 'nociceptor-adelta' | 'nociceptor-c' | 'cold' | 'warm' | 'merkel' | 'meissner' | 'pacinian' | 'ruffini' | 'hair' | 'spindle' | 'chemo-skin';

export type Receptor = {
  id: ReceptorId; name: string; class: 'Nociceptor' | 'Thermoreceptor' | 'Mechanoreceptor' | 'Proprioceptor' | 'Chemoreceptor';
  fibre: 'Aδ' | 'C' | 'Aβ' | 'Ia/II'; myelinated: boolean; location: string; transduces: string; adaptation: string; pathway: string;
};

export const RECEPTORS: Receptor[] = [
  { id: 'nociceptor-adelta', name: 'Aδ nociceptor (free ending)', class: 'Nociceptor', fibre: 'Aδ', myelinated: true, location: 'Dermis, reaching the epidermis', transduces: 'Noxious mechanical and thermal stimuli', adaptation: 'Slowly adapting; can sensitise', pathway: 'spinothalamic' },
  { id: 'nociceptor-c', name: 'C polymodal nociceptor (free ending)', class: 'Nociceptor', fibre: 'C', myelinated: false, location: 'Epidermis and dermis', transduces: 'Noxious mechanical, thermal AND chemical stimuli (protons, bradykinin, capsaicin)', adaptation: 'Slow; sensitises with inflammation', pathway: 'spinothalamic' },
  { id: 'cold', name: 'Cold thermoreceptor (free ending)', class: 'Thermoreceptor', fibre: 'Aδ', myelinated: true, location: 'Dermis', transduces: 'Innocuous cooling (TRPM8); some C fibres too', adaptation: 'Responds most to change', pathway: 'spinothalamic' },
  { id: 'warm', name: 'Warm thermoreceptor (free ending)', class: 'Thermoreceptor', fibre: 'C', myelinated: false, location: 'Dermis', transduces: 'Innocuous warmth', adaptation: 'Responds most to change', pathway: 'spinothalamic' },
  { id: 'merkel', name: 'Merkel cell–neurite complex', class: 'Mechanoreceptor', fibre: 'Aβ', myelinated: true, location: 'Basal epidermis', transduces: 'Sustained light pressure, edges and texture', adaptation: 'Slowly adapting', pathway: 'dcml' },
  { id: 'meissner', name: 'Meissner corpuscle', class: 'Mechanoreceptor', fibre: 'Aβ', myelinated: true, location: 'Dermal papillae of glabrous skin', transduces: 'Light touch, low-frequency flutter', adaptation: 'Rapidly adapting', pathway: 'dcml' },
  { id: 'pacinian', name: 'Pacinian corpuscle', class: 'Mechanoreceptor', fibre: 'Aβ', myelinated: true, location: 'Deep dermis and subcutis', transduces: 'High-frequency vibration', adaptation: 'Very rapidly adapting', pathway: 'dcml' },
  { id: 'ruffini', name: 'Ruffini ending', class: 'Mechanoreceptor', fibre: 'Aβ', myelinated: true, location: 'Dermis and joint capsules', transduces: 'Skin stretch', adaptation: 'Slowly adapting', pathway: 'dcml' },
  { id: 'hair', name: 'Hair follicle receptor', class: 'Mechanoreceptor', fibre: 'Aβ', myelinated: true, location: 'Around hair follicles (hairy skin)', transduces: 'Hair movement', adaptation: 'Rapidly adapting', pathway: 'dcml' },
  { id: 'spindle', name: 'Muscle spindle (proprioceptor)', class: 'Proprioceptor', fibre: 'Ia/II', myelinated: true, location: 'Within skeletal muscle (shown beneath the skin)', transduces: 'Muscle length and rate of stretch', adaptation: 'Ia dynamic and static; II mainly static', pathway: 'stretch-reflex' },
  { id: 'chemo-skin', name: 'Chemosensitive nociceptor endings', class: 'Chemoreceptor', fibre: 'C', myelinated: false, location: 'Epidermis (nociceptive chemical sense)', transduces: 'Irritants and inflammatory mediators. This is NOT the same job as blood-gas chemoreceptors.', adaptation: 'Sensitises', pathway: 'spinothalamic' },
];

export type StimulusId = 'touch' | 'vibration' | 'pressure' | 'stretch' | 'hair' | 'cool' | 'warm' | 'pinprick' | 'burn' | 'chemical' | 'muscle-stretch';

export const STIMULI: { id: StimulusId; name: string; activates: ReceptorId[]; text: string }[] = [
  { id: 'touch', name: 'Light touch', activates: ['meissner', 'merkel'], text: 'Large myelinated Aβ fibres fire and conduct quickly.' },
  { id: 'vibration', name: 'Vibration', activates: ['pacinian', 'meissner'], text: 'Rapidly adapting corpuscles follow each cycle.' },
  { id: 'pressure', name: 'Sustained pressure', activates: ['merkel'], text: 'Slowly adapting Merkel complexes keep firing.' },
  { id: 'stretch', name: 'Skin stretch', activates: ['ruffini'], text: 'Ruffini endings signal stretch.' },
  { id: 'hair', name: 'Hair movement', activates: ['hair'], text: 'Follicle endings signal movement.' },
  { id: 'cool', name: 'Cool (innocuous)', activates: ['cold'], text: 'Aδ (and some C) cold fibres.' },
  { id: 'warm', name: 'Warm (innocuous)', activates: ['warm'], text: 'C warm fibres conduct slowly.' },
  { id: 'pinprick', name: 'Sharp pinprick', activates: ['nociceptor-adelta', 'nociceptor-c'], text: 'Fast, sharp “first pain” (Aδ) arrives before slow, burning “second pain” (C).' },
  { id: 'burn', name: 'Noxious heat', activates: ['nociceptor-adelta', 'nociceptor-c'], text: 'Above roughly the noxious-heat threshold, nociceptors (not warm receptors) carry the signal.' },
  { id: 'chemical', name: 'Chemical irritant', activates: ['chemo-skin', 'nociceptor-c'], text: 'C fibres transduce irritants such as capsaicin or acid.' },
  { id: 'muscle-stretch', name: 'Muscle stretch', activates: ['spindle'], text: 'Spindle afferents enter the cord and can excite the motor neuron directly.' },
];

/** Relative display speed of an impulse. Aβ/Ia fast, Aδ intermediate, C slow. */
export const FIBRE_SPEED: Record<Receptor['fibre'], number> = { 'Ia/II': 1.5, 'Aβ': 1.15, 'Aδ': 0.55, C: 0.18 };

export const CHEMORECEPTORS = [
  { id: 'carotid', name: 'Carotid body', senses: 'Mainly low arterial PO₂; also raised PCO₂ and low pH', nerve: 'Glossopharyngeal (IX) → nucleus of the solitary tract', effect: 'Increases ventilation; sympathetic activation.' },
  { id: 'aortic', name: 'Aortic bodies', senses: 'Arterial PO₂, PCO₂ (smaller role in humans)', nerve: 'Vagus (X) → nucleus of the solitary tract', effect: 'Cardiorespiratory reflexes.' },
  { id: 'central', name: 'Central chemoreceptors (ventrolateral medulla)', senses: 'CSF/interstitial pH. CO₂ crosses the blood–brain barrier and forms H⁺; blood H⁺ itself crosses poorly.', nerve: 'Within the medulla — no cranial nerve', effect: 'Dominant minute-to-minute drive to breathe in response to CO₂.' },
] as const;
