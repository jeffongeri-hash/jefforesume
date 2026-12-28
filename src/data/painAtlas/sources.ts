/** Sources opened and checked for the Pain & Regional Anesthesia pages. All text on those pages is original. */
export const LAST_REVIEWED = '28 December 2026';

export const PAIN_SOURCES = {
  nysoraFace: { label: 'NYSORA: Nerve Blocks of the Face', url: 'https://www.nysora.com/techniques/head-and-neck-blocks/nerve-blocks-face/' },
  nysoraOral: { label: 'NYSORA: Oral & Maxillofacial Regional Anesthesia', url: 'https://www.nysora.com/topics/regional-anesthesia-for-specific-surgical-procedures/head-and-neck/maxillofacial/oral-maxillofacial-regional-anesthesia/' },
  asraLast: { label: 'ASRA: Checklist for treatment of local anesthetic systemic toxicity (2020; update expected 2027)', url: 'https://asra.com/the-asra-family/special-interest-groups/cancer-pain-and-supportive-care-sig/cancer-pain-sig-article/guidelines/2020/11/01/checklist-for-treatment-of-local-anesthetic-systemic-toxicity' },
  lidoLabel: { label: 'DailyMed: Lignospan (lidocaine 2% with epinephrine, dental) label, 20 Mar 2025', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f902d2b4-28fc-41b1-a9f7-0d1a63c598aa' },
  articaineLabel: { label: 'DailyMed: Septocaine (articaine with epinephrine) label, 23 Oct 2024', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0eba0bd2-ccb6-4f7e-8d0c-e4b4e6cdce03' },
  mepivacaineLabel: { label: 'DailyMed: Carbocaine (mepivacaine, dental) label, 21 Feb 2024', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1f2f9e40-e437-4124-97b7-df67dbafd154' },
  bupivacaineLabel: { label: 'DailyMed: Vivacaine (bupivacaine with epinephrine, dental) label, 16 Feb 2024', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b4c60d8e-e350-45b2-9d6b-5815eeb6c994' },
  xylocaineLabel: { label: 'DailyMed: Xylocaine (lidocaine) injection label, 13 Nov 2026', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a6019956-a6e0-4988-a870-6aee06c354c3' },
  aafp: { label: 'Amaechi O, et al. Pharmacologic therapy for acute pain. Am Fam Physician. 2021;104(1):63–72', url: 'https://www.aafp.org/afp/2021/0700/p63' },
  cdcRec: { label: 'CDC: 2022 opioid prescribing guideline recommendations and principles', url: 'https://www.cdc.gov/overdose-prevention/hcp/clinical-guidance/recommendations-and-principles.html' },
  cdcNonopioid: { label: 'CDC: Nonopioid therapies for pain management', url: 'https://www.cdc.gov/overdose-prevention/hcp/clinical-care/nonopioid-therapies-for-pain-management.html' },
  adaToothache: { label: 'ADA living guideline: acute pain from toothache, adults and adolescents', url: 'https://www.ada.org/resources/research/science/evidence-based-dental-research/living-guideline-program/adult-adolescent-pain-management-toothache' },
  adaPulpitis: { label: 'ADA chairside guide: toothache when definitive care is not available', url: 'https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/resources/research/2024-pain-guidelines/14205d_chairside_guide_adult_pulpitis_final.pdf' },
  fdaNsaidPregnancy: { label: 'FDA: avoid NSAIDs at 20 weeks of pregnancy or later', url: 'https://www.fda.gov/drugs/drug-safety-and-availability/fda-recommends-avoiding-use-nsaids-pregnancy-20-weeks-or-later-because-they-can-result-low-amniotic' },
  acetaminophenLabel: { label: 'DailyMed: Ofirmev (IV acetaminophen) label', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9a38f63a-8852-6dab-e053-2a95a90a90d6' },
  ketorolacLabel: { label: 'DailyMed: ketorolac injection label, 30 Aug 2026', url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=62591551-a644-4b2c-a0de-982e906fabc3' },
} as const;

export type SourceId = keyof typeof PAIN_SOURCES;
export const pickSources = (ids: SourceId[]) => ids.map((id) => PAIN_SOURCES[id]);

export const ANATOMY_CREDIT = 'Bone views and the drawn jaw, palate and cross-section anatomy derive from BodyParts3D (© The Database Center for Life Science, CC BY-SA 2.1 Japan) as adapted by Z-Anatomy (CC BY-SA 4.0); one adult male reference body. The adapted pictures are shared under the same licence.';
export const PICTURE_NOTE = 'Pictures are AI-rendered or computer-rendered teaching illustrations, not patients, cadavers, radiographs or ultrasound. Overlays are hand-placed or traced from the 3D model and have not been independently validated.';
export const SAFETY_NOTE = 'Clinician education only. This is not a point-of-care procedure guide or a prescription. Supervised training, your clinical policies and pharmacy or label verification are essential.';
