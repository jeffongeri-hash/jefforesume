export type GeneticSystem = 'Chromosomal' | 'Neurologic' | 'Cardiovascular' | 'Respiratory' | 'Hematologic' | 'Renal' | 'Metabolic' | 'Musculoskeletal' | 'Endocrine' | 'Cancer predisposition' | 'Immunologic';
export type InheritanceFilter = 'Chromosomal' | 'Autosomal dominant' | 'Autosomal recessive' | 'X-linked' | 'Mitochondrial' | 'Imprinting / parent-of-origin' | 'Variable / complex';
export type MechanismFilter = 'Aneuploidy' | 'Copy-number variant' | 'Single-gene variant' | 'Repeat expansion' | 'Imprinting / uniparental disomy' | 'Protein/trinucleotide repeat' | 'Variable / multigenic';
export type ScreeningGroup = 'RUSP core' | 'RUSP secondary' | 'Not routine RUSP' | 'Targeted / state-variable';
export type DisorderArt = { system: GeneticSystem; focus: string; normal: string; disease: string; molecule: string };
export type GeneticDisorder = {
  id: string; name: string; system: GeneticSystem; inheritance: InheritanceFilter; mechanism: MechanismFilter;
  gene: string; inheritanceDetail: string; penetrance: string; molecular: string; findings: string; age: string;
  testing: string; differential: string; screeningGroup: ScreeningGroup; screening: string; surveillance: string;
  referral: string; acute: string; interventions: string; counseling: string; art: DisorderArt;
  sources: { name: string; url: string }[]; reviewed: string; coverage: 'fully-illustrated';
};
export type DisorderInput = Omit<GeneticDisorder, 'sources' | 'reviewed' | 'coverage'> & { slug: string; extraSource?: { name: string; url: string } };
export const disorder = ({ slug, extraSource, ...entry }: DisorderInput): GeneticDisorder => ({
  ...entry,
  sources: [
    { name: `MedlinePlus Genetics: ${entry.name}`, url: `https://medlineplus.gov/genetics/condition/${slug}/` },
    { name: `GeneReviews index: search ${entry.name}`, url: `https://www.ncbi.nlm.nih.gov/books/NBK1116/?term=${encodeURIComponent(entry.name)}` },
    ...(extraSource ? [extraSource] : []),
  ],
  reviewed: '2026-12-13', coverage: 'fully-illustrated',
});
export const GENETIC_REFERENCE_SOURCES = [
  { name: 'GeneReviews', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1116/' },
  { name: 'MedlinePlus Genetics', url: 'https://medlineplus.gov/genetics/' },
  { name: 'HRSA Recommended Uniform Screening Panel', url: 'https://www.hrsa.gov/advisory-committees/heritable-disorders/rusp' },
  { name: 'HRSA newborn-screening condition index', url: 'https://newbornscreening.hrsa.gov/conditions' },
];
