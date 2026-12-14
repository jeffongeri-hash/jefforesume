export type MetabolicOrganelle = 'lysosome' | 'mitochondrion' | 'cytosol' | 'golgi' | 'hepcidin' | 'adrenal';
export type MetabolicOrgan = 'myofiber' | 'macrophage' | 'kidney-heart' | 'neuron' | 'skeleton' | 'liver-brain' | 'liver-lens' | 'liver-muscle' | 'liver-pancreas' | 'adrenal';
export type MetabolicAnatomy = {
  id: string; organelle: MetabolicOrganelle; enzyme: string; substrate: string; product: string;
  accumulated: string; organ: MetabolicOrgan; tissue: string; therapy: string; limit: string;
  orientation: string; sourceName: string; sourceUrl: string;
};

export const METABOLIC_ANATOMY: Record<string, MetabolicAnatomy> = {
  'pompe-disease': {
    id: 'pompe-disease', organelle: 'lysosome', enzyme: 'GAA · acid α-glucosidase', substrate: 'Lysosomal glycogen', product: 'Glucose', accumulated: 'Glycogen trapped in enlarged lysosomes', organ: 'myofiber',
    tissue: 'Skeletal + cardiac myofibers; autophagic disruption', therapy: 'Enzyme replacement → receptor-mediated lysosomal delivery', limit: 'Infantile disease: hypertrophic cardiomyopathy + respiratory weakness. Late-onset disease emphasizes skeletal / respiratory muscle. Response and residual autophagic injury vary; this is not cytosolic glycogenolysis.',
    orientation: 'A myocyte cross-section with nucleus, cytosol and a single-membrane acidic lysosome; the organ inset shows striated myofibers and the ECG-derived heart.', sourceName: 'GeneReviews: Glycogen Storage Disease Type II (Pompe Disease)', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1261/',
  },
  'gaucher-disease': {
    id: 'gaucher-disease', organelle: 'lysosome', enzyme: 'GBA1 · lysosomal β-glucocerebrosidase', substrate: 'Glucosylceramide', product: 'Ceramide + glucose', accumulated: 'Glucosylceramide + glucosylsphingosine in macrophages', organ: 'macrophage',
    tissue: 'Lipid-laden macrophages in spleen, liver and bone marrow', therapy: 'ERT replaces macrophage-targeted enzyme; substrate reduction lowers synthesis', limit: 'Non-neuronopathic and neuronopathic types differ. Standard ERT does not adequately cross the blood–brain barrier; bone / neurologic responses vary. This is not Pompe glycogen storage or Niemann–Pick disease.',
    orientation: 'A macrophage with nucleus, cytosol and acidic lysosome; the organ inset locates Gaucher cells in spleen, liver and marrow.', sourceName: 'GeneReviews: Gaucher Disease', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1269/',
  },
  'fabry-disease': {
    id: 'fabry-disease', organelle: 'lysosome', enzyme: 'GLA · α-galactosidase A', substrate: 'Globotriaosylceramide (Gb3)', product: 'Lactosylceramide + galactose', accumulated: 'Gb3 + lyso-Gb3 in lysosomes', organ: 'kidney-heart',
    tissue: 'Renal podocytes / tubules, cardiomyocytes, vascular endothelium and neurons', therapy: 'ERT or variant-amenable pharmacologic chaperone targets α-galactosidase A', limit: 'Organ injury and response vary; organ damage may be irreversible and treatment does not guarantee normalization of every biomarker.',
    orientation: 'A renal / vascular cell cross-section with a magnified lysosome and a kidney–heart tissue inset.', sourceName: 'GeneReviews: Fabry Disease', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1292/',
  },
  'tay-sachs-disease': {
    id: 'tay-sachs-disease', organelle: 'lysosome', enzyme: 'HEXA · β-hexosaminidase A + GM2 activator', substrate: 'GM2 ganglioside', product: 'GM3 ganglioside', accumulated: 'GM2 in neuronal lysosomes', organ: 'neuron',
    tissue: 'Cortical neuron with perikaryon, axon and dendrites', therapy: 'Supportive care; mechanism-directed CNS therapies remain investigational', limit: 'Severe neurologic disease reflects neuronal storage; no established standard ERT corrects the CNS enzyme defect.',
    orientation: 'A neuronal perikaryon with a single-membrane lysosome and an adjacent recognizable neuron / axon inset.', sourceName: 'GeneReviews: Hexosaminidase A Deficiency', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1218/',
  },
  'hurler-syndrome-mps-i': {
    id: 'hurler-syndrome-mps-i', organelle: 'lysosome', enzyme: 'IDUA · α-L-iduronidase', substrate: 'Dermatan + heparan sulfate', product: 'Sequential GAG degradation products', accumulated: 'Glycosaminoglycans (GAGs)', organ: 'skeleton',
    tissue: 'Connective tissue, cartilage, valve, airway and CNS cells', therapy: 'ERT targets somatic lysosomes; hematopoietic stem-cell transplant is used in selected severe disease', limit: 'ERT has limited blood–brain barrier penetration; skeletal, valve and neurologic residuals require phenotype-specific care.',
    orientation: 'A connective-tissue cell with an enlarged GAG-filled lysosome and a cartilage / bone inset.', sourceName: 'GeneReviews: Mucopolysaccharidosis Type I', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1162/',
  },
  'hereditary-hemochromatosis': {
    id: 'hereditary-hemochromatosis', organelle: 'hepcidin', enzyme: 'HFE / BMP signaling → hepatic hepcidin', substrate: 'Hepcidin → ferroportin internalization', product: 'Regulated iron export', accumulated: 'Iron in hepatocytes and other susceptible tissues', organ: 'liver-pancreas',
    tissue: 'Hepatocyte, pancreatic acinar tissue and myocardium', therapy: 'Therapeutic phlebotomy removes iron in appropriate patients; chelation is situational', limit: 'HFE-related disease has variable penetrance. Ferritin alone is neither iron-location imaging nor a diagnosis; secondary iron overload differs.',
    orientation: 'A hepatocyte signaling panel plus an enterocyte / macrophage ferroportin gate; iron deposition is shown at the organ level.', sourceName: 'GeneReviews: HFE-Related Hemochromatosis', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1440/',
  },
  'wilson-disease': {
    id: 'wilson-disease', organelle: 'golgi', enzyme: 'ATP7B · trans-Golgi copper transporter', substrate: 'Copper → ceruloplasmin + biliary export', product: 'Ceruloplasmin loading / biliary copper', accumulated: 'Copper in hepatocyte and brain tissue', organ: 'liver-brain',
    tissue: 'Hepatocyte and basal-ganglia-oriented brain inset', therapy: 'Chelation promotes copper removal; zinc reduces intestinal absorption', limit: 'Ceruloplasmin and tests have limitations; hepatic and neuropsychiatric phenotypes vary. The Golgi transport defect is not a lysosomal storage enzyme defect.',
    orientation: 'A hepatocyte with cytosol, rough ER and trans-Golgi ATP7B, plus liver and brain tissue insets.', sourceName: 'GeneReviews: Wilson Disease', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1512/',
  },
  phenylketonuria: {
    id: 'phenylketonuria', organelle: 'cytosol', enzyme: 'PAH + tetrahydrobiopterin (BH4)', substrate: 'Phenylalanine', product: 'Tyrosine', accumulated: 'Phenylalanine; tyrosine becomes conditionally limited', organ: 'liver-brain',
    tissue: 'Hepatocyte reaction with developing-brain exposure inset', therapy: 'Phenylalanine-controlled medical nutrition; sapropterin for responsive PAH deficiency; other therapy is phenotype-specific', limit: 'Treatment targets exposure, not a visible brain lesion. Maternal phenylalanine control is a distinct pregnancy issue.',
    orientation: 'A hepatocyte cytosolic hydroxylation reaction with BH4 cofactor and a separate brain-exposure inset.', sourceName: 'GeneReviews: Phenylalanine Hydroxylase Deficiency', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1504/',
  },
  'maple-syrup-urine-disease': {
    id: 'maple-syrup-urine-disease', organelle: 'mitochondrion', enzyme: 'BCKDH complex · E1/E2/E3', substrate: 'Branched-chain α-ketoacids', product: 'Branched-chain acyl-CoA products', accumulated: 'Leucine / other BCAA + branched-chain ketoacids', organ: 'liver-brain',
    tissue: 'Mitochondrial catabolism with acute cerebral-toxicity inset', therapy: 'Emergency toxin removal / calories; leucine-managed nutrition; thiamine only for responsive variants', limit: 'Fasting / catabolism can precipitate crisis. Leucine neurotoxicity is not interchangeable with ammonia physiology.',
    orientation: 'A mitochondrion with cristae and the BCKDH reaction in its matrix; the inset emphasizes the brain during decompensation.', sourceName: 'GeneReviews: Maple Syrup Urine Disease', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1319/',
  },
  'classic-galactosemia': {
    id: 'classic-galactosemia', organelle: 'cytosol', enzyme: 'GALT · galactose-1-phosphate uridylyltransferase', substrate: 'Galactose-1-phosphate + UDP-glucose', product: 'Glucose-1-phosphate + UDP-galactose', accumulated: 'Galactose-1-phosphate + galactitol', organ: 'liver-lens',
    tissue: 'Liver, kidney, lens and developing brain', therapy: 'Galactose-restricted medical nutrition and complication surveillance', limit: 'Diet removes a major exogenous source but does not abolish endogenous galactose production or guarantee prevention of long-term outcomes.',
    orientation: 'A hepatocyte cytosolic Leloir-pathway step with separate liver and lens insets.', sourceName: 'GeneReviews: Classic Galactosemia and Clinical Variant Galactosemia', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1518/',
  },
  'mcad-deficiency': {
    id: 'mcad-deficiency', organelle: 'mitochondrion', enzyme: 'ACADM · medium-chain acyl-CoA dehydrogenase', substrate: 'Medium-chain acyl-CoA', product: 'trans-enoyl-CoA + reducing equivalents', accumulated: 'Medium-chain acylcarnitines; impaired fasting ketogenesis', organ: 'liver-muscle',
    tissue: 'Liver and muscle fasting-energy inset', therapy: 'Avoid fasting / catabolism; prompt emergency glucose when ill', limit: 'Hypoketotic hypoglycemia is a crisis concept, not a value predicted here. MCAD is not the same chain-length defect as VLCAD.',
    orientation: 'A mitochondrial β-oxidation step for medium-chain fatty acyl-CoA with liver / muscle energy-demand insets.', sourceName: 'GeneReviews: Medium-Chain Acyl-Coenzyme A Dehydrogenase Deficiency', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1524/',
  },
  'vlcad-deficiency': {
    id: 'vlcad-deficiency', organelle: 'mitochondrion', enzyme: 'ACADVL · very-long-chain acyl-CoA dehydrogenase', substrate: 'Very-long-chain acyl-CoA', product: 'Shortened acyl-CoA + reducing equivalents', accumulated: 'Very-long-chain acylcarnitines; impaired fasting energy', organ: 'liver-muscle',
    tissue: 'Cardiac / skeletal myofiber and liver energy inset', therapy: 'Fasting avoidance, emergency calories and phenotype-specific dietary / cardiac management', limit: 'Severe early disease can involve cardiomyopathy; later phenotypes differ. Do not substitute MCAD chain-length physiology.',
    orientation: 'A mitochondrial inner-membrane β-oxidation reaction with cardiac / skeletal myofiber and liver insets.', sourceName: 'GeneReviews: VLCAD Deficiency', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK63154/',
  },
  'otc-deficiency': {
    id: 'otc-deficiency', organelle: 'mitochondrion', enzyme: 'OTC · ornithine transcarbamylase', substrate: 'Carbamoyl phosphate + ornithine', product: 'Citrulline', accumulated: 'Ammonia + glutamine; impaired urea production', organ: 'liver-brain',
    tissue: 'Hepatocyte urea cycle with cerebral-edema-risk inset', therapy: 'Emergency ammonia removal / nitrogen-scavenger therapy and specialist nutrition; transplantation in selected disease', limit: 'The mitochondrial OTC step connects to cytosolic urea-cycle stages. Hyperammonemia is an emergency; this diagram gives no patient-specific threshold or dose.',
    orientation: 'A hepatocyte split into mitochondrial matrix and cytosol, showing where citrulline exits and the urea cycle continues.', sourceName: 'GeneReviews: Ornithine Transcarbamylase Deficiency', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK154378/',
  },
  'propionic-acidemia': {
    id: 'propionic-acidemia', organelle: 'mitochondrion', enzyme: 'PCC · propionyl-CoA carboxylase + biotin', substrate: 'Propionyl-CoA + bicarbonate + ATP', product: 'D-methylmalonyl-CoA', accumulated: 'Propionyl-CoA metabolites + acylcarnitines; ammonia may rise', organ: 'liver-brain',
    tissue: 'Mitochondrial odd-chain / amino-acid catabolism with brain and heart insets', therapy: 'Catabolism reversal, specialist nutrition and selected cofactor / transplant strategies', limit: 'PCC uses biotin; this is not biotinidase deficiency and not the B12-dependent MUT step.',
    orientation: 'A mitochondrial matrix reaction with biotin-dependent PCC and downstream methylmalonyl-CoA.', sourceName: 'GeneReviews: Propionic Acidemia', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK92946/',
  },
  'methylmalonic-acidemia': {
    id: 'methylmalonic-acidemia', organelle: 'mitochondrion', enzyme: 'MUT · methylmalonyl-CoA mutase + adenosylcobalamin', substrate: 'L-methylmalonyl-CoA', product: 'Succinyl-CoA', accumulated: 'Methylmalonic acid / related metabolites; ammonia may rise', organ: 'liver-brain',
    tissue: 'Mitochondrial catabolism with renal / neurologic consequence inset', therapy: 'Catabolism reversal and specialist nutrition; B12 responsiveness is subtype-specific; transplant is selective', limit: 'MUT and adenosylcobalamin-processing defects differ. B12 is not a universal effective treatment.',
    orientation: 'A mitochondrial matrix step requiring adenosylcobalamin, distinct from upstream biotin-dependent PCC.', sourceName: 'GeneReviews: Isolated Methylmalonic Acidemia', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1231/',
  },
  'biotinidase-deficiency': {
    id: 'biotinidase-deficiency', organelle: 'cytosol', enzyme: 'BTD · biotinidase recycling', substrate: 'Biocytin / biotinyl-peptides', product: 'Free biotin + lysine / peptides', accumulated: ' impaired holocarboxylase regeneration', organ: 'liver-brain',
    tissue: 'Multiple carboxylases in cytosol and mitochondria', therapy: 'Free-biotin replacement restores cofactor availability', limit: 'The defect is recycling, not dietary biotin absence. Established injury may not fully reverse; untreated organic-acid crises differ by carboxylase.',
    orientation: 'A cytosolic biotin-recycling step feeding several mitochondrial / cytosolic carboxylases.', sourceName: 'GeneReviews: Biotinidase Deficiency', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1322/',
  },
  '21-hydroxylase-deficient-cah': {
    id: '21-hydroxylase-deficient-cah', organelle: 'adrenal', enzyme: 'CYP21A2 · 21-hydroxylase in adrenal ER', substrate: 'Progesterone → DOC; 17-OH-progesterone → 11-deoxycortisol', product: 'Aldosterone / cortisol pathways', accumulated: '17-OH-progesterone + adrenal androgen shunting; ACTH drive', organ: 'adrenal',
    tissue: 'Adrenal cortex zona glomerulosa / fasciculata with medulla preserved', therapy: 'Glucocorticoid replacement; mineralocorticoid / sodium support when salt-wasting', limit: 'Classic salt-wasting, simple-virilizing and nonclassic phenotypes differ. Adrenal crisis is time-sensitive; no dose or steroid threshold is inferred.',
    orientation: 'An adrenal cortical cross-section with ER / mitochondrial steroid steps and a whole adrenal gland above the kidney.', sourceName: 'GeneReviews: 21-Hydroxylase-Deficient Congenital Adrenal Hyperplasia', sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1171/',
  },
};

export const GENETIC_CARDIAC_ART: Record<string, { lesion: import('@/components/anatomy/SharedHeartCutaway').SharedHeartLesion; note: string }> = {
  'down-syndrome': { lesion: 'avsd', note: 'AVSD is a common association, not inevitable; VSD and ASD also occur.' },
  'edwards-syndrome': { lesion: 'vsd', note: 'VSD is one possible congenital cardiac phenotype; lesions vary.' },
  'patau-syndrome': { lesion: 'vsd', note: 'Congenital heart disease is common but not one universal lesion; VSD is an illustrative association.' },
  'turner-syndrome': { lesion: 'coarctation', note: 'Coarctation and bicuspid aortic valve are supported associations; neither is universal.' },
  '22q112-deletion-syndrome': { lesion: 'tof', note: 'Conotruncal lesions include TOF, interrupted arch and truncus; individual anatomy varies.' },
  'williams-syndrome': { lesion: 'supravalvar-as', note: 'Supravalvar narrowing is distinct from generic valvular aortic stenosis.' },
  'noonan-syndrome': { lesion: 'pulmonary-stenosis', note: 'Pulmonary valve stenosis and HCM are genotype-variable RASopathy associations.' },
  'familial-hypercholesterolemia': { lesion: 'coronary-atherosclerosis', note: 'The structural heart is not a septal defect; LDL exposure drives premature atherosclerosis.' },
  'sarcomeric-hypertrophic-cardiomyopathy': { lesion: 'hcm', note: 'Hypertrophy distribution varies; LVOT obstruction appears only after selecting the obstructive example.' },
  'congenital-long-qt-syndrome': { lesion: 'electrical', note: 'Electrical repolarization disorder; no fictitious structural lesion.' },
  'brugada-syndrome': { lesion: 'electrical', note: 'Electrical / repolarization substrate; the cutaway remains structurally normal.' },
  'marfan-syndrome': { lesion: 'aortic-root', note: 'Aortic-root disease is a major phenotype, not an inevitable fixed diameter.' },
  'loeys-dietz-syndrome': { lesion: 'aortic-root', note: 'Aneurysm / dissection risk can extend beyond the root; vascular phenotype varies.' },
  'vascular-ehlers-danlos-syndrome': { lesion: 'arterial-wall', note: 'Arterial fragility / rupture risk is shown without implying universal root dilation.' },
  'pompe-disease': { lesion: 'pompe-hcm', note: 'Infantile Pompe can cause hypertrophic cardiomyopathy; late-onset disease emphasizes skeletal / respiratory muscle.' },
};

export type GeneticCardiacVariant = { lesion: import('@/components/anatomy/SharedHeartCutaway').SharedHeartLesion; label: string; note: string };
export const GENETIC_CARDIAC_VARIANTS: Record<string, GeneticCardiacVariant[]> = {
  'down-syndrome': [
    { lesion: 'avsd', label: 'AVSD example', note: 'Common association, not inevitable; many AVSD cases are nonsyndromic.' },
    { lesion: 'vsd', label: 'VSD example', note: 'A supported septal association; most VSDs occur without Down syndrome.' },
    { lesion: 'asd', label: 'ASD example', note: 'A supported atrial-septal association with variable penetrance.' },
  ],
  'turner-syndrome': [
    { lesion: 'coarctation', label: 'Coarctation example', note: 'Aortic isthmic narrowing is a supported association, not universal.' },
    { lesion: 'bicuspid-aortic', label: 'Bicuspid aortic valve example', note: 'A separate supported valve phenotype; no dedicated congenital lesson route is asserted.' },
  ],
  '22q112-deletion-syndrome': [
    { lesion: 'tof', label: 'TOF example', note: 'One conotruncal association; individual anatomy varies.' },
    { lesion: 'interrupted-arch', label: 'Interrupted arch example', note: 'Particularly relevant to type-B interrupted arch; not every deletion causes it.' },
    { lesion: 'truncus', label: 'Truncus example', note: 'A strong conotruncal association; nonsyndromic truncus also occurs.' },
  ],
  'noonan-syndrome': [
    { lesion: 'pulmonary-stenosis', label: 'Pulmonary stenosis example', note: 'A genotype-variable RASopathy valve phenotype.' },
    { lesion: 'hcm', label: 'HCM example', note: 'Noonan-associated HCM is a RASopathy phenotype, not sarcomeric HCM; LVOT obstruction is not assumed.' },
  ],
  'sarcomeric-hypertrophic-cardiomyopathy': [
    { lesion: 'hcm', label: 'Nonobstructive HCM', note: 'Hypertrophied myocardium without assuming LVOT obstruction; distribution varies.' },
    { lesion: 'hcm-obstructive', label: 'Obstructive HCM example', note: 'Adds LVOT obstruction only for this selected phenotype.' },
  ],
};
