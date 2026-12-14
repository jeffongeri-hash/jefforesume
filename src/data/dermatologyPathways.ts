export type PathwayNodeKind = 'trigger' | 'producer' | 'mediator' | 'receptor' | 'signal' | 'tissue' | 'morphology' | 'cell' | 'organism' | 'barrier' | 'diagnostic' | 'physiology' | 'complication' | 'intervention';
export type PathwayEdgeKind = 'activation' | 'inhibition' | 'feedback' | 'association';
export type PathwaySource = { id: string; name: string; url: string };
export type PathwayNode = {
  id: string; label: string; kind: PathwayNodeKind; detail: string; why: string;
  x: number; y: number; w: number; h: number; location: string; sourceIds: string[];
};
export type PathwayEdge = { from: string; to: string; label?: string; kind?: PathwayEdgeKind; bend?: number };
export type MedicationTarget = {
  id: string; name: string; targetNode: string; targetType: string; status: string;
  use: string; safety: string; source: { name: string; url: string };
};
export type DiseasePathway = {
  conditionId: string; title: string; summary: string; normal: string; abnormal: string; caveat: string;
  nodes: PathwayNode[]; edges: PathwayEdge[]; medications: MedicationTarget[]; sources: PathwaySource[];
};

const NODE_W = 230;
const NODE_H = 82;
const N = (
  id: string, label: string, kind: PathwayNodeKind, col: number, row: number,
  detail: string, why: string, location = 'Epidermis and superficial dermis', sourceIds: string[] = [],
): PathwayNode => ({ id, label, kind, detail, why, x: 24 + col * 260, y: 24 + row * 145, w: NODE_W, h: NODE_H, location, sourceIds });
const E = (from: string, to: string, label?: string, kind: PathwayEdgeKind = 'activation', bend = 0): PathwayEdge => ({ from, to, label, kind, bend });
const dn = (id: string, slug: string): PathwaySource => ({ id, name: 'DermNet clinical reference', url: `https://dermnetnz.org/topics/${slug}` });
const dailyMed = (drug: string) => ({ name: `DailyMed: ${drug} labels`, url: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(drug)}` });
const M = (
  id: string, name: string, targetNode: string, targetType: string, status: string,
  use: string, safety: string, drug = name,
): MedicationTarget => ({ id, name, targetNode, targetType, status, use, safety, source: dailyMed(drug) });
const nonDrug = (id: string, name: string, targetNode: string, use: string, safety: string, source: { name: string; url: string }): MedicationTarget => ({
  id, name, targetNode, targetType: 'Non-drug / procedural intervention', status: 'Established care option; indication depends on examination', use, safety, source,
});

const psoriasisReview = { id: 'psoriasis-review', name: 'Psoriasis immune-inflammatory network review', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13389478/' };
const adReview = { id: 'ad-cytokines', name: 'IL-4, IL-13 and IL-31 pathways in atopic dermatitis', url: 'https://pubmed.ncbi.nlm.nih.gov/34106037/' };
const adJakReview = { id: 'ad-jak', name: 'Atopic dermatitis JAK–STAT review', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9773077/' };
const vitiligoReview = { id: 'vitiligo-review', name: 'Vitiligo immune-pathogenesis review', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9313271/' };
const aadPsoriasis = { id: 'aad-psoriasis', name: 'AAD psoriasis clinical guideline', url: 'https://www.aad.org/member/clinical-quality/guidelines/psoriasis' };
const aadAd = { id: 'aad-ad', name: 'AAD atopic dermatitis clinical guideline', url: 'https://www.aad.org/member/clinical-quality/guidelines/atopic-dermatitis' };
const aadAcne = { id: 'aad-acne', name: 'AAD acne clinical guideline', url: 'https://www.aad.org/member/clinical-quality/guidelines/acne' };
const biologicScreen = 'Review serious/active infection, vaccination and label-directed tuberculosis evaluation; assess hepatitis B risk and other comorbidities when relevant. Screening and monitoring are agent-specific, not one universal panel.';
const il17Safety = `${biologicScreen} Candida and other infections matter; review inflammatory bowel disease history because IL-17 blockade can exacerbate or rarely precipitate IBD.`;

export const DERMATOLOGY_PATHWAYS: Record<string, DiseasePathway> = {
  psoriasis: {
    conditionId: 'psoriasis', title: 'IL-23 → type-17 → keratinocyte amplification',
    summary: 'A static molecular map of the dominant plaque-psoriasis loop. IL-23 receptor signaling uses JAK2/TYK2–STAT3; the IL-17 receptor instead signals through ACT1/TRAF6 and downstream NF-κB/MAPK.',
    normal: 'Ordered epidermal maturation, regulated immune surveillance and a compact cornified barrier.',
    abnormal: 'Acanthosis, parakeratosis, neutrophil recruitment and sharply demarcated scaly plaques.',
    caveat: 'This is the central plaque-psoriasis circuit, not a complete explanation of every phenotype. IL-17A/F also arise from innate-like cells; IL-22 and TNF cooperate rather than forming one interchangeable signal.',
    sources: [psoriasisReview, dn('psoriasis-dermnet', 'psoriasis'), aadPsoriasis],
    nodes: [
      N('trigger', 'Trauma, infection\nor other trigger', 'trigger', 0, 0, 'Genetic susceptibility plus trauma, infection and other exposures can initiate epidermal stress; a trigger is not always identifiable.', 'Prevents the misconception that psoriasis is simply spontaneous scale or poor hygiene.', 'Epidermis', ['psoriasis-review']),
      N('danger', 'Keratinocyte danger\nsignals + LL37', 'producer', 1, 0, 'Stressed keratinocytes release self-nucleic acids, antimicrobial peptides such as LL37 and other danger signals.', 'Links epidermal injury to innate immune activation and provides substrate for feed-forward inflammation.', 'Epidermis', ['psoriasis-review']),
      N('dc', 'Activated dendritic\ncell', 'producer', 2, 0, 'Plasmacytoid and conventional/inflammatory dendritic-cell programs bridge danger sensing to adaptive type-17 responses.', 'Identifies the producing cell upstream of IL-23 rather than treating cytokines as cell-free abstractions.', 'Dermis / epidermal interface', ['psoriasis-review']),
      N('il23-p19', 'IL-23 p19\nsubunit', 'mediator', 3, 0, 'The p19 subunit pairs with p40 to form IL-23.', 'Guselkumab, risankizumab and tildrakizumab selectively target p19, not the shared p40 subunit.', 'Extracellular dermal immune compartment', ['psoriasis-review']),
      N('il23-p40', 'IL-23 / IL-12\nshared p40', 'mediator', 3, 1, 'p40 is shared by IL-23 and IL-12; p19 plus p40 constitutes IL-23.', 'Ustekinumab therefore affects both IL-12 and IL-23 pathways, unlike p19-selective drugs.', 'Extracellular dermal immune compartment', ['psoriasis-review']),
      N('il23r', 'IL-23R on\nTh17 / Tc17 cells', 'receptor', 2, 1, 'IL-23 binds its receptor complex on responsive type-17 T cells.', 'The receptor is a membrane target and is distinct from the intracellular kinases beneath it.', 'T-cell membrane', ['psoriasis-review']),
      N('jak2-tyk2', 'JAK2 + TYK2', 'signal', 1, 1, 'Receptor-associated JAK2 and TYK2 transmit IL-23R signaling.', 'Deucravacitinib inhibits intracellular TYK2; it does not neutralize extracellular IL-23.', 'Th17/Tc17 cytoplasm', ['psoriasis-review']),
      N('stat3', 'STAT3 → pathogenic\nTh17/Tc17 maintenance', 'signal', 0, 1, 'STAT3-dependent transcription supports maintenance and expansion of pathogenic type-17 responses.', 'Explains why upstream IL-23/TYK2 blockade reduces downstream effector cytokine support.', 'Th17/Tc17 nucleus', ['psoriasis-review']),
      N('il17', 'IL-17A + IL-17F', 'mediator', 0, 2, 'Th17/Tc17 cells and other innate-like sources produce IL-17A and IL-17F.', 'Separates ligands from their receptor and explains why A-only, A/F and receptor blockade are not identical.', 'Extracellular epidermal/dermal interface', ['psoriasis-review']),
      N('il17r', 'IL-17RA / IL-17RC\non keratinocytes', 'receptor', 1, 2, 'IL-17A/F signal through a receptor complex containing IL-17RA and IL-17RC on keratinocytes and other cells.', 'Brodalumab targets IL-17RA. This receptor does not signal through JAK–STAT.', 'Keratinocyte membrane', ['psoriasis-review']),
      N('act1', 'ACT1 → TRAF6\n→ NF-κB / MAPK', 'signal', 2, 2, 'IL-17 receptor signaling recruits ACT1 and TRAF6, activating NF-κB and MAPK programs.', 'This is the correct intracellular route for IL-17R; placing JAK–STAT here would be inaccurate.', 'Keratinocyte cytoplasm / nucleus', ['psoriasis-review']),
      N('chemokines', 'CXCL1 / CXCL8\n+ CCL20 + AMPs', 'mediator', 3, 2, 'Activated keratinocytes generate neutrophil- and T-cell-recruiting chemokines and antimicrobial peptides.', 'Keratinocytes become active amplifiers, not passive targets of T-cell cytokines.', 'Epidermis', ['psoriasis-review']),
      N('neutrophils', 'Neutrophils +\ninflammatory cells', 'cell', 3, 3, 'CXCL1/CXCL8-rich signals recruit neutrophils; collections can occur in epidermis.', 'Connects chemokine production to histologic neutrophils and pustular features in selected phenotypes.', 'Epidermis / dermis', ['psoriasis-review']),
      N('histology', 'Acanthosis +\nparakeratosis', 'tissue', 2, 3, 'Keratinocyte proliferation and abnormal differentiation thicken living epidermis and retain nuclei in the cornified layer.', 'Names the tissue changes that produce visible thickness and scale.', 'Epidermis / stratum corneum', ['psoriasis-review']),
      N('plaque', 'Demarcated scaly\nplaque', 'morphology', 1, 3, 'Inflammatory color, thickened epidermis and compact/parakeratotic scale create the plaque.', 'Links the molecular and histologic sequence to bedside morphology without using color alone for diagnosis.', 'Skin surface', ['psoriasis-review']),
      N('il22', 'IL-22 → IL-22R\n→ STAT3 / MAPK', 'mediator', 0, 3, 'IL-22 cooperates in epidermal hyperplasia and altered differentiation through IL-22R-linked STAT3/MAPK signaling.', 'Shows a cooperating epidermal-remodeling route distinct from IL-17R–ACT1 signaling.', 'Keratinocyte receptor and cytoplasm', ['psoriasis-review']),
      N('tnf', 'TNF → TNFR\n→ NF-κB / MAPK', 'mediator', 0, 4, 'TNF from immune and tissue cells cooperates with type-17 signaling through TNF receptors.', 'TNF blockade interrupts an amplification axis; it is not IL-23 or IL-17 neutralization.', 'Extracellular space / target-cell membrane', ['psoriasis-review']),
    ],
    edges: [
      E('trigger', 'danger', 'injury / stress'), E('danger', 'dc', 'activates'), E('dc', 'il23-p19', 'produces IL-23'), E('dc', 'il23-p40', 'produces shared subunit'),
      E('il23-p19', 'il23r', 'p19+p40 ligand'), E('il23-p40', 'il23r', 'p19+p40 ligand'), E('il23r', 'jak2-tyk2', 'receptor-associated'), E('jak2-tyk2', 'stat3', 'phosphorylation'),
      E('stat3', 'il17', 'maintains type-17 cells'), E('il17', 'il17r', 'binds'), E('il17r', 'act1', 'NOT JAK–STAT'), E('act1', 'chemokines', 'transcription'),
      E('chemokines', 'neutrophils', 'recruits'), E('chemokines', 'histology', 'keratinocyte activation'), E('neutrophils', 'histology', 'epidermal inflammation'), E('histology', 'plaque', 'visible morphology'),
      E('chemokines', 'danger', '+ inflammatory feedback', 'feedback', 130), E('stat3', 'il22', 'type-17 / other sources'), E('il22', 'histology', 'proliferation + altered differentiation'),
      E('dc', 'tnf', 'TNF also from other cells'), E('tnf', 'histology', 'cooperates'),
    ],
    medications: [
      M('ustekinumab', 'Ustekinumab', 'il23-p40', 'Extracellular ligand subunit', 'FDA-approved biologic for label-defined psoriasis populations', 'Binds shared IL-12/23 p40; upstream suppression of type-17 maintenance.', biologicScreen, 'ustekinumab'),
      M('guselkumab', 'Guselkumab', 'il23-p19', 'Extracellular ligand subunit', 'FDA-approved IL-23p19 inhibitor for label-defined psoriasis populations', 'Selectively binds IL-23 p19, leaving IL-12 p40 biology outside its direct target.', biologicScreen, 'guselkumab'),
      M('risankizumab', 'Risankizumab', 'il23-p19', 'Extracellular ligand subunit', 'FDA-approved IL-23p19 inhibitor for label-defined psoriasis populations', 'Selectively binds IL-23 p19 and reduces maintenance of pathogenic type-17 responses.', biologicScreen, 'risankizumab'),
      M('tildrakizumab', 'Tildrakizumab', 'il23-p19', 'Extracellular ligand subunit', 'FDA-approved IL-23p19 inhibitor for label-defined psoriasis populations', 'Selectively binds IL-23 p19; target is extracellular ligand, not TYK2.', biologicScreen, 'tildrakizumab'),
      M('secukinumab', 'Secukinumab', 'il17', 'Extracellular ligand', 'FDA-approved IL-17A inhibitor for label-defined indications', 'Neutralizes IL-17A before receptor engagement.', il17Safety, 'secukinumab'),
      M('ixekizumab', 'Ixekizumab', 'il17', 'Extracellular ligand', 'FDA-approved IL-17A inhibitor for label-defined indications', 'Neutralizes IL-17A; it does not directly bind IL-17RA.', il17Safety, 'ixekizumab'),
      M('bimekizumab', 'Bimekizumab', 'il17', 'Extracellular ligands', 'FDA-approved IL-17A/IL-17F inhibitor for label-defined plaque psoriasis populations', 'Neutralizes IL-17A and IL-17F, broader ligand coverage than IL-17A-only blockade.', il17Safety, 'bimekizumab'),
      M('brodalumab', 'Brodalumab', 'il17r', 'Cell-surface receptor', 'FDA-approved IL-17RA blocker with restricted label and REMS requirements', 'Blocks IL-17RA, reducing signaling by multiple IL-17 family ligands.', `${il17Safety} Review the boxed warning, suicidality REMS requirements and current label; causality and patient selection require careful clinical assessment.`, 'brodalumab'),
      M('tnf-blockers', 'TNF blockers', 'tnf', 'Extracellular ligand', 'Several TNF inhibitors are FDA-approved for label-defined psoriasis/psoriatic arthritis populations', 'Reduce TNF-mediated amplification; agents also differ in structure and other indications.', `${biologicScreen} Serious infection, demyelination, heart-failure and other class/agent warnings require review.`, 'adalimumab'),
      M('deucravacitinib', 'Deucravacitinib', 'jak2-tyk2', 'Intracellular enzyme', 'FDA-approved selective TYK2 inhibitor for label-defined moderate-to-severe plaque psoriasis', 'Allosterically inhibits TYK2 inside cells, reducing IL-23R and other TYK2-linked signaling.', 'Follow its specific infection, tuberculosis, vaccination, liver and laboratory precautions. TYK2 labeling is not interchangeable with oral JAK1/2/3 inhibitor warnings.', 'deucravacitinib'),
    ],
  },

  atopic: {
    conditionId: 'atopic', title: 'Barrier–alarmin–type-2 inflammation and itch loops',
    summary: 'Filaggrin and lipid abnormalities can precede inflammation, while IL-4/IL-13–JAK–STAT6 signaling further impairs differentiation. IL-31 links type-2 immunity to sensory-nerve itch.',
    normal: 'Filaggrin products, organized lipids and intact differentiation limit water loss and antigen entry.',
    abnormal: 'Spongiosis, xerosis, pruritic eczematous patches and scratch-related lichenification.',
    caveat: 'Atopic dermatitis is heterogeneous: filaggrin loss is neither required nor universal, and IgE alone does not establish a trigger or diagnosis. Topical and systemic JAK inhibitors differ in selectivity, exposure and labeling.',
    sources: [adReview, adJakReview, dn('atopic-dermnet', 'atopic-dermatitis'), aadAd],
    nodes: [
      N('barrier-trigger', 'Filaggrin / lipid\nabnormality + exposure', 'trigger', 0, 0, 'Inherited or acquired barrier abnormalities interact with irritants, microbes and environment.', 'Barrier dysfunction can be both cause and consequence; not every patient has an FLG variant.', 'Stratum corneum', ['ad-jak']),
      N('barrier-loss', 'Barrier leak +\nwater loss', 'barrier', 1, 0, 'Abnormal differentiation and lipid organization increase transepidermal water loss and entry of external material.', 'Locates the initial defect at the surface rather than implying a primary vascular rash.', 'Stratum corneum / epidermis', ['ad-jak']),
      N('keratinocyte', 'Keratinocyte\nalarmin producer', 'producer', 2, 0, 'Stressed keratinocytes and other epithelial/stromal cells release alarmins.', 'Identifies the producing cell for TSLP, IL-33 and IL-25.', 'Epidermis', ['ad-jak']),
      N('alarmins', 'TSLP + IL-33\n+ IL-25', 'mediator', 3, 0, 'Epithelial alarmins activate dendritic and type-2 immune programs.', 'Connects barrier injury to Th2 and ILC2 responses without claiming one universal initiator.', 'Extracellular epidermal/dermal interface', ['ad-jak']),
      N('type2-cell', 'Th2 cells + ILC2', 'producer', 3, 1, 'Adaptive Th2 cells and innate lymphoid cells produce type-2 cytokines.', 'Both cell groups can contribute; the diagram does not reduce AD to one T-cell clone.', 'Dermis / epidermis', ['ad-jak']),
      N('il4-il13', 'IL-4 + IL-13', 'mediator', 2, 1, 'Type-2 cells and other sources produce IL-4 and IL-13.', 'These related cytokines share receptor components but are not the same ligand.', 'Extracellular interface', ['ad-cytokines', 'ad-jak']),
      N('il4r', 'IL-4Rα-containing\nreceptor complexes', 'receptor', 1, 1, 'Type I and type II receptor complexes use IL-4Rα; IL-13 signals through the type II complex with IL-13Rα1.', 'Dupilumab blocks the shared receptor subunit rather than directly neutralizing only IL-13.', 'Keratinocyte / immune-cell membrane', ['ad-jak']),
      N('stat6', 'JAK → STAT6\ntranscription', 'signal', 0, 1, 'Receptor-associated JAKs activate STAT6-centered transcription; exact JAK pairing differs by receptor complex.', 'Explains why intracellular JAK inhibition and extracellular receptor/ligand antibodies act at different levels.', 'Keratinocyte / immune-cell cytoplasm', ['ad-jak']),
      N('differentiation', '↓ filaggrin / altered\ndifferentiation + alarmins', 'tissue', 0, 2, 'Type-2 signaling can suppress barrier differentiation and increase alarmin production.', 'Completes a biological barrier–immune feedback loop.', 'Epidermis', ['ad-jak']),
      N('spongiosis', 'Spongiosis +\nxerosis', 'tissue', 1, 2, 'Intercellular epidermal edema and barrier dysfunction produce eczematous histology and dry skin.', 'Distinguishes spongiosis from psoriasiform acanthosis and dermal wheal edema.', 'Living epidermis / stratum corneum', ['atopic-dermnet']),
      N('il31', 'IL-31', 'mediator', 2, 2, 'IL-31 is produced by activated type-2 and other immune cells.', 'Provides a cytokine route to itch beyond histamine.', 'Extracellular dermal/epidermal interface', ['ad-cytokines']),
      N('il31r', 'IL-31RA + OSMRβ\non sensory nerves', 'receptor', 3, 2, 'The IL-31 receptor complex includes IL-31RA and OSMRβ on sensory neurons and other cells.', 'Nemolizumab targets IL-31RA, not circulating IL-4 or IL-13.', 'Cutaneous sensory-nerve membrane', ['ad-cytokines', 'ad-jak']),
      N('itch-signal', 'JAK / STAT + neuronal\nitch signaling', 'signal', 3, 3, 'IL-31R signaling engages JAK/STAT and neuronal pathways involved in pruritus.', 'Explains why reducing this signal can reduce itch without directly anesthetizing the skin.', 'Sensory neuron / skin', ['ad-jak']),
      N('scratch', 'Pruritus → scratch\n→ barrier injury', 'morphology', 2, 3, 'Itch drives scratching, excoriation and, with persistence, lichenification.', 'Shows a behavioral-mechanical positive feedback loop rather than a purely molecular one.', 'Skin surface / epidermis', ['ad-jak']),
      N('eczema', 'Pruritic eczematous\npatch ± lichenification', 'morphology', 1, 3, 'Spongiotic inflammation, xerosis and scratching create the clinical lesion.', 'Morphology reflects several converging mechanisms and varies by age and skin tone.', 'Skin surface', ['atopic-dermnet']),
    ],
    edges: [
      E('barrier-trigger', 'barrier-loss', 'disrupts'), E('barrier-loss', 'keratinocyte', 'stress / antigen entry'), E('keratinocyte', 'alarmins', 'releases'), E('alarmins', 'type2-cell', 'activates'),
      E('type2-cell', 'il4-il13', 'produces'), E('il4-il13', 'il4r', 'binds'), E('il4r', 'stat6', 'receptor-associated JAKs'), E('stat6', 'differentiation', 'gene regulation'),
      E('differentiation', 'spongiosis', 'barrier injury + edema'), E('spongiosis', 'eczema', 'clinical morphology'), E('differentiation', 'alarmins', '+ alarmin feedback', 'feedback', 100),
      E('differentiation', 'barrier-loss', '+ barrier feedback', 'feedback', -100), E('type2-cell', 'il31', 'produces'), E('il31', 'il31r', 'binds'), E('il31r', 'itch-signal', 'activates'),
      E('itch-signal', 'scratch', 'pruritus'), E('scratch', 'barrier-loss', '+ itch–scratch loop', 'feedback', 110), E('scratch', 'eczema', 'excoriation / lichenification'),
    ],
    medications: [
      M('dupilumab', 'Dupilumab', 'il4r', 'Cell-surface receptor subunit', 'FDA-approved for moderate-to-severe AD in label-defined populations', 'Blocks IL-4Rα shared by relevant IL-4 and IL-13 receptor complexes.', 'Review conjunctivitis/ocular symptoms, hypersensitivity, infection and label-specific precautions; routine laboratory screening is not identical to systemic JAK inhibitors.', 'dupilumab'),
      M('tralokinumab', 'Tralokinumab', 'il4-il13', 'Extracellular ligand', 'FDA-approved IL-13 inhibitor for label-defined AD populations', 'Neutralizes IL-13 rather than blocking IL-4Rα.', 'Review conjunctivitis, hypersensitivity and current age/indication labeling; infection and vaccination assessment remain clinically relevant.', 'tralokinumab'),
      M('lebrikizumab', 'Lebrikizumab', 'il4-il13', 'Extracellular ligand', 'FDA-approved IL-13 inhibitor for label-defined AD populations', 'Binds IL-13 and reduces signaling through IL-4Rα-containing type II receptor complexes.', 'Review conjunctivitis, hypersensitivity and label-defined age/weight and combination-therapy requirements.', 'lebrikizumab'),
      M('nemolizumab', 'Nemolizumab', 'il31r', 'Cell-surface receptor subunit', 'FDA-approved IL-31RA blocker for label-defined AD and prurigo nodularis populations', 'Blocks IL-31RA in the itch-relevant receptor complex; current AD labeling includes concomitant topical therapy requirements.', 'Review hypersensitivity, infection/vaccination and current label; it is not an IL-13 or IL-4Rα antibody.', 'nemolizumab'),
      M('systemic-jak', 'Upadacitinib / abrocitinib', 'stat6', 'Intracellular enzymes', 'FDA-approved oral JAK inhibitors for selected label-defined AD populations', 'Inhibit intracellular JAK signaling across more than one cytokine axis; selectivity differs by agent.', 'Oral JAK labels include serious infection, mortality, malignancy, MACE and thrombosis warnings. Screen TB/HBV as labeled and monitor CBC, lipids and other agent-specific parameters.', 'upadacitinib'),
      M('topical-ruxolitinib-ad', 'Topical ruxolitinib', 'stat6', 'Intracellular enzymes', 'FDA-approved topical JAK1/JAK2 inhibitor for selected mild-to-moderate AD populations', 'Reduces receptor-proximal JAK signaling locally; it does not neutralize one extracellular cytokine.', 'Use current topical limits and contraindicated combinations. Its boxed warnings and systemic JAK class precautions require review, but topical exposure and indications are not identical to oral therapy.', 'ruxolitinib cream'),
      nonDrug('barrier-care', 'Emollients + trigger/irritant reduction', 'barrier-loss', 'Supports the surface barrier and reduces water loss; it is foundational rather than a cytokine-specific drug.', 'Fragrance/preservative allergy and irritant vehicles can worsen symptoms; infected or rapidly painful lesions need assessment.', { name: 'AAD atopic dermatitis guideline', url: aadAd.url }),
    ],
  },

  vitiligo: {
    conditionId: 'vitiligo', title: 'Melanocyte stress → IFN-γ chemokine recruitment → melanocyte loss',
    summary: 'A working immune model for nonsegmental vitiligo: stressed melanocytes activate innate/adaptive immunity, IFN-γ drives keratinocyte CXCL9/10 production, and CXCR3-positive cytotoxic T cells return to melanocytes.',
    normal: 'Basal melanocytes transfer melanin to keratinocytes without cytotoxic immune attack.',
    abnormal: 'Melanocyte loss produces well-demarcated depigmented macules/patches; tissue-resident memory can support recurrence.',
    caveat: 'Initiating events and segmental/nonsegmental mechanisms vary. IL-15 tissue-resident-memory biology is important, but IL-15 blockade remains investigational; neither ruxolitinib nor phototherapy guarantees repigmentation.',
    sources: [vitiligoReview, dn('vitiligo-dermnet', 'vitiligo')],
    nodes: [
      N('melanocyte-stress', 'Melanocyte stress\n+ ROS / DAMPs', 'trigger', 0, 0, 'Genetic and environmental factors can produce oxidative/ER stress and danger signals in susceptible melanocytes.', 'A plausible initiating model, not a single proven cause for every lesion.', 'Basal epidermis', ['vitiligo-review']),
      N('innate-cell', 'Dendritic / NK /\nILC1 activation', 'producer', 1, 0, 'Innate cells sense stress signals and support adaptive anti-melanocyte responses.', 'Links stressed tissue to IFN-γ-producing immunity.', 'Epidermis / dermis', ['vitiligo-review']),
      N('ifng', 'IFN-γ', 'mediator', 2, 0, 'NK/ILC1, Th1 and cytotoxic T cells can produce IFN-γ.', 'A central mediator that induces chemokine recruitment rather than directly serving as a pigment drug target.', 'Extracellular epidermal/dermal interface', ['vitiligo-review']),
      N('ifngr', 'IFNGR on\nkeratinocytes', 'receptor', 3, 0, 'IFN-γ binds interferon-gamma receptor complexes on keratinocytes and other cells.', 'The receptor is distinct from downstream JAK enzymes.', 'Keratinocyte membrane', ['vitiligo-review']),
      N('jak-stat1', 'JAK1 / JAK2\n→ STAT1', 'signal', 3, 1, 'IFNGR-associated JAK1/JAK2 activate STAT1 transcriptional programs.', 'Topical ruxolitinib inhibits this intracellular signaling level.', 'Keratinocyte cytoplasm / nucleus', ['vitiligo-review']),
      N('cxcl', 'CXCL9 + CXCL10', 'mediator', 2, 1, 'STAT1-dependent transcription increases keratinocyte chemokine production.', 'Chemokines form a spatial recruitment signal for CXCR3-positive T cells.', 'Epidermis / extracellular interface', ['vitiligo-review']),
      N('cxcr3-cd8', 'CXCR3+ cytotoxic\nCD8 T-cell recruitment', 'receptor', 1, 1, 'CXCL9/10 guide CXCR3-expressing autoreactive CD8 T cells into skin.', 'Creates the positive recruitment loop back toward melanocytes and IFN-γ production.', 'T-cell membrane / epidermis', ['vitiligo-review']),
      N('cytotoxicity', 'Perforin / granzyme\nand cytotoxic injury', 'signal', 0, 1, 'CD8 T cells can kill melanocytes through cytotoxic mechanisms; additional detachment/apoptosis routes may contribute.', 'Explains actual cell loss rather than simply reduced pigment production.', 'Basal epidermis', ['vitiligo-review']),
      N('melanocyte-loss', 'Melanocyte loss', 'tissue', 0, 2, 'Progressive loss of functional epidermal melanocytes reduces melanin transfer.', 'Histologic/anatomic event underlying depigmentation.', 'Basal epidermis', ['vitiligo-review']),
      N('depigmentation', 'Chalk-white macules\nand patches', 'morphology', 1, 2, 'Well-demarcated depigmentation reflects absent or markedly reduced epidermal melanin.', 'Distinguishes depigmentation from hypopigmenting inflammatory disorders; Wood lamp can assist assessment.', 'Skin surface / basal epidermis', ['vitiligo-dermnet']),
      N('il15', 'IL-15 trans-\npresentation', 'mediator', 2, 2, 'Keratinocyte and innate-cell IL-15 signaling supports cytotoxic tissue-resident memory programs.', 'A persistence mechanism and investigational target, not an approved anti-IL-15 indication.', 'Epidermis / immune-cell interface', ['vitiligo-review']),
      N('trm', 'CD8 tissue-resident\nmemory persistence', 'cell', 3, 2, 'Autoreactive tissue-resident memory T cells can remain in previously affected skin and produce IFN-γ.', 'Helps explain local recurrence after clinically successful repigmentation.', 'Epidermis', ['vitiligo-review']),
    ],
    edges: [
      E('melanocyte-stress', 'innate-cell', 'danger sensing'), E('innate-cell', 'ifng', 'produces'), E('ifng', 'ifngr', 'binds'), E('ifngr', 'jak-stat1', 'receptor-associated'),
      E('jak-stat1', 'cxcl', 'STAT1 transcription'), E('cxcl', 'cxcr3-cd8', 'chemotaxis'), E('cxcr3-cd8', 'cytotoxicity', 'melanocyte-directed'), E('cytotoxicity', 'melanocyte-loss', 'cell death / loss'),
      E('melanocyte-loss', 'depigmentation', 'reduced melanin'), E('cxcr3-cd8', 'ifng', '+ IFN-γ feedback', 'feedback', 120), E('il15', 'trm', 'supports persistence / cytotoxicity'),
      E('trm', 'ifng', 'recall response'), E('il15', 'cytotoxicity', 'supports cytotoxic program'),
    ],
    medications: [
      M('ruxolitinib-vitiligo', 'Topical ruxolitinib', 'jak-stat1', 'Intracellular enzymes', 'FDA-approved topical JAK1/JAK2 inhibitor for nonsegmental vitiligo in label-defined populations', 'Reduces IFN-γ-linked JAK/STAT signaling and may permit repigmentation over time; it does not deposit pigment or guarantee response.', 'Follow current body-area/age limits, interactions and boxed warnings. Topical exposure and labeled use differ from oral JAK therapy; monitor local reactions and relevant infection risk.', 'ruxolitinib cream'),
      nonDrug('nbuvb', 'Narrowband UVB phototherapy', 'cxcr3-cd8', 'Specialist-directed immune modulation and melanocyte/reservoir stimulation can stabilize disease and support repigmentation.', 'Requires repeated treatment and assessment of burns, cumulative exposure and site response; repigmentation is variable, especially on acral sites.', { name: 'DermNet vitiligo management reference', url: 'https://dermnetnz.org/topics/vitiligo' }),
      { ...M('il15-investigational', 'IL-15 pathway blockade', 'il15', 'Extracellular cytokine signaling', 'Investigational / preclinical target — not an approved vitiligo treatment', 'Mechanistic studies implicate IL-15-supported resident memory in relapse.', 'Do not represent animal or early research findings as established clinical efficacy or an available prescribing option.', 'ruxolitinib cream'), source: { name: vitiligoReview.name, url: vitiligoReview.url } },
      { ...M('cxcr3-investigational', 'CXCR3-directed blockade', 'cxcr3-cd8', 'Cell-surface chemokine receptor', 'Investigational target — not an approved vitiligo treatment', 'Could interrupt chemokine-guided T-cell recruitment in experimental models.', 'No routine clinical monitoring or efficacy claim can be inferred from the pathway; research status must be checked in current trials.', 'ruxolitinib cream'), source: { name: vitiligoReview.name, url: vitiligoReview.url } },
    ],
  },

  irritant: {
    conditionId: 'irritant', title: 'Direct barrier injury without prior sensitization',
    summary: 'Chemical, physical or wet-work exposure directly damages the barrier and keratinocytes; innate inflammation follows when injury exceeds repair.',
    normal: 'Cornified lipids and keratinocytes tolerate ordinary exposure and repair minor injury.', abnormal: 'Barrier disruption, keratinocyte injury, spongiosis and exposed-site eczema.', caveat: 'No delayed allergen-specific memory response is required; irritant and allergic contact dermatitis can coexist.',
    sources: [dn('irritant-dermnet', 'irritant-contact-dermatitis')],
    nodes: [
      N('exposure', 'Irritant / friction /\nwet work', 'trigger', 0, 0, 'Solvents, detergents, water, friction and other exposures directly injure skin in a dose/context-dependent manner.', 'Exposure assessment is central; prior allergic sensitization is unnecessary.', 'Skin surface'),
      N('direct-injury', 'Direct lipid +\nkeratinocyte damage', 'barrier', 1, 0, 'Physicochemical barrier disruption and cell injury occur before any adaptive immune step.', 'Separates irritant dermatitis from type-IV allergic contact dermatitis.', 'Stratum corneum / epidermis'),
      N('injured-kc', 'Injured keratinocytes', 'producer', 2, 0, 'Damaged keratinocytes release danger signals and innate inflammatory mediators.', 'The producing cell is injured epithelium, not a previously sensitized memory T cell.', 'Epidermis'),
      N('danger-mediators', 'DAMPs + IL-1-family\nand other signals', 'mediator', 3, 0, 'Local danger and cytokine signals recruit innate inflammation; the mixture varies with injury.', 'No single mediator explains all irritant exposures.', 'Epidermis / dermis'),
      N('innate-target', 'Innate immune /\nvascular target cells', 'receptor', 3, 1, 'Resident and recruited innate cells and endothelium respond to local danger signals.', 'Explains erythema and inflammatory-cell recruitment without a hapten-specific receptor.', 'Dermis / epidermis'),
      N('innate-signal', 'Innate transcription\n(NF-κB and others)', 'signal', 2, 1, 'Context-dependent innate signaling increases inflammatory mediator production.', 'A downstream amplifier rather than proof of allergic sensitization.', 'Immune / keratinocyte cytoplasm'),
      N('spongiosis', 'Barrier defect +\nspongiosis / fissures', 'tissue', 1, 1, 'Intercellular edema and physical barrier damage produce eczematous histology and cracking.', 'Tissue injury links exposure to the visible eruption.', 'Epidermis / stratum corneum'),
      N('morphology', 'Burning, dryness,\nerythema or fissures', 'morphology', 0, 1, 'Clinical morphology ranges from dry fissured skin to acute edema and vesiculation.', 'Distribution and exposure pattern are often more informative than one lesion shape.', 'Exposed skin surface'),
    ],
    edges: [E('exposure', 'direct-injury', 'direct physicochemical injury'), E('direct-injury', 'injured-kc', 'damages'), E('injured-kc', 'danger-mediators', 'releases'), E('danger-mediators', 'innate-target', 'activates'), E('innate-target', 'innate-signal', 'innate response'), E('innate-signal', 'spongiosis', 'inflammation'), E('direct-injury', 'spongiosis', 'barrier failure'), E('spongiosis', 'morphology', 'clinical pattern'), E('spongiosis', 'exposure', '+ susceptibility to repeat exposure', 'feedback', 100)],
    medications: [
      nonDrug('avoidance', 'Exposure reduction + barrier repair', 'exposure', 'Remove/reduce the causal exposure and support recovery with appropriate emollients and skin-protection practices.', 'Patch testing does not diagnose irritancy; assess occupational exposure and possible coexisting allergy.', { name: 'DermNet irritant contact dermatitis', url: 'https://dermnetnz.org/topics/irritant-contact-dermatitis' }),
      M('topical-steroid-irritant', 'Topical corticosteroid when indicated', 'innate-signal', 'Intracellular glucocorticoid receptor → transcription', 'Established anti-inflammatory class for selected cases', 'Reduces inflammatory transcription but does not remove ongoing exposure.', 'Site, potency, duration, atrophy and infection risk matter; steroids cannot substitute for exposure control.', 'clobetasol propionate cream'),
    ],
  },

  allergic: {
    conditionId: 'allergic', title: 'Type-IV sensitization followed by elicitation',
    summary: 'A hapten–protein complex primes antigen-specific memory T cells during sensitization; re-exposure recruits those cells and produces delayed eczematous inflammation.',
    normal: 'No allergen-specific memory response; intact barrier limits penetration.', abnormal: 'Delayed spongiotic eczema after re-exposure in a sensitized person.', caveat: 'Patch testing evaluates delayed contact allergy, and a positive result requires clinical relevance. It is not an immediate IgE test.',
    sources: [dn('allergic-dermnet', 'allergic-contact-dermatitis')],
    nodes: [
      N('hapten', 'Hapten + skin protein', 'trigger', 0, 0, 'A small reactive allergen associates with host protein to form an immunogenic complex.', 'Explains why a small chemical can become antigenic.', 'Epidermis'),
      N('langerhans', 'Langerhans / dendritic\ncell uptake', 'producer', 1, 0, 'Cutaneous antigen-presenting cells process and present the hapten-modified antigen.', 'Sensitization requires antigen presentation rather than direct toxicity alone.', 'Epidermis / draining node'),
      N('memory-t', 'Allergen-specific\nmemory T cells', 'cell', 2, 0, 'Initial sensitization establishes delayed-type memory T-cell responses.', 'This is the distinct sensitization phase; visible dermatitis need not occur then.', 'Draining lymph node / skin'),
      N('reexposure', 'Re-exposure', 'trigger', 3, 0, 'Later contact recruits allergen-specific memory cells back to skin.', 'Elicitation explains delayed recurrence after prior uneventful exposure.', 'Epidermis / dermis'),
      N('tcell-cytokines', 'T-cell cytokines\nand chemokines', 'mediator', 3, 1, 'Activated T cells and tissue cells release mediators that recruit inflammatory cells.', 'The delayed type-IV response is cell-mediated rather than IgE/mast-cell mediated.', 'Epidermis / dermis'),
      N('target-receptor', 'T-cell / resident-cell\nchemokine receptors', 'receptor', 2, 1, 'Chemokine and antigen-receptor signaling coordinates recruitment and local activation.', 'Connects immune mediators to the cellular infiltrate.', 'Immune-cell membrane'),
      N('inflammatory-signal', 'T-cell activation +\ninflammatory transcription', 'signal', 1, 1, 'Antigen-receptor and cytokine signaling amplify local inflammation.', 'Downstream target of broad anti-inflammatory treatment, not a single universal allergen pathway.', 'T cell / keratinocyte'),
      N('spongiosis', 'Spongiosis ±\nvesicle formation', 'tissue', 0, 1, 'Intercellular epidermal edema produces eczematous and sometimes vesicular histology.', 'Links delayed inflammation to epidermal morphology.', 'Living epidermis'),
      N('eczema', 'Itchy contact-pattern\ndermatitis', 'morphology', 0, 2, 'Papules, vesicles, scale and lichenification can follow an exposure-shaped distribution.', 'Clinical relevance requires matching test results with exposure and distribution.', 'Skin surface'),
    ],
    edges: [E('hapten', 'langerhans', 'processing / presentation'), E('langerhans', 'memory-t', 'sensitization'), E('memory-t', 'reexposure', 'recall on contact'), E('reexposure', 'tcell-cytokines', 'elicitation'), E('tcell-cytokines', 'target-receptor', 'recruits / activates'), E('target-receptor', 'inflammatory-signal', 'signal transduction'), E('inflammatory-signal', 'spongiosis', 'epidermal inflammation'), E('spongiosis', 'eczema', 'clinical morphology'), E('eczema', 'memory-t', '+ future elicitation risk persists', 'feedback', 100)],
    medications: [
      nonDrug('allergen-avoidance', 'Relevant allergen avoidance', 'hapten', 'Avoid the clinically relevant allergen identified from exposure history and appropriate patch testing.', 'A positive patch test without corresponding exposure does not prove causation; broad indiscriminate avoidance is unnecessary.', { name: 'DermNet allergic contact dermatitis', url: 'https://dermnetnz.org/topics/allergic-contact-dermatitis' }),
      M('topical-steroid-allergic', 'Topical corticosteroid when indicated', 'inflammatory-signal', 'Intracellular glucocorticoid receptor → transcription', 'Established anti-inflammatory class', 'Suppresses multiple inflammatory programs during elicitation; it does not erase immunologic memory.', 'Choose site-appropriate potency/duration and consider that topical drugs themselves can be contact allergens.', 'clobetasol propionate cream'),
    ],
  },

  phytophoto: {
    conditionId: 'phytophoto', title: 'Phototoxic chemistry versus photoallergic sensitization',
    summary: 'Phytophotodermatitis is phototoxic: plant furanocoumarins plus UVA directly injure cells. A separate comparison branch shows why photoallergy instead requires immune sensitization.',
    normal: 'No photosensitizing plant chemical on skin; ordinary UVA response without this exposure combination.', abnormal: 'Streaky phototoxic epidermal injury followed by post-inflammatory pigmentation.', caveat: 'Phototoxicity is not a type-IV allergy. Photoallergic reactions use different timing, morphology and immune sensitization; do not merge the two.',
    sources: [dn('photo-dermnet', 'phytophotodermatitis'), dn('photoallergy-dermnet', 'photocontact-dermatitis')],
    nodes: [
      N('furanocoumarin', 'Plant furanocoumarin\non skin', 'trigger', 0, 0, 'Psoralen-related plant chemicals remain on the surface after contact.', 'Plant exposure alone is insufficient without relevant ultraviolet activation.', 'Skin surface'),
      N('uva', 'UVA absorption', 'trigger', 1, 0, 'The photosensitizer absorbs UVA and enters excited photochemical states.', 'The combination and exposure pattern explain streaks and drips.', 'Stratum corneum / epidermis'),
      N('photochemistry', 'Photochemical reactions\n+ oxidative / DNA injury', 'signal', 2, 0, 'Excited compounds drive direct cellular photochemical and oxidative injury.', 'This is a chemical reaction, not an antibody or memory-T-cell pathway.', 'Epidermal cells'),
      N('kc-injury', 'Keratinocyte injury', 'tissue', 3, 0, 'Direct epidermal injury produces inflammation, edema and sometimes blistering.', 'No prior immune sensitization is required for this direct phototoxic injury.', 'Living epidermis'),
      N('melanocyte-response', 'Melanocyte /\npost-inflammatory response', 'producer', 3, 1, 'Inflammation alters pigment production and distribution during recovery.', 'Explains why pigmentation can persist after acute burning resolves.', 'Basal epidermis'),
      N('pigment', 'Post-inflammatory\nhyperpigmentation', 'tissue', 2, 1, 'Melanin-related post-inflammatory change follows injury and fades at a different rate.', 'Separates later pigment from the acute phototoxic injury.', 'Epidermis'),
      N('streaks', 'Burning streaks /\nbullae → dark streaks', 'morphology', 1, 1, 'Contact patterns create irregular linear or drip-shaped acute and late lesions.', 'Morphology plus plant and sunlight exposure supports the diagnosis.', 'Skin surface'),
      N('photoallergen', 'Photoallergen + UVA\n(comparison branch)', 'trigger', 0, 2, 'A photoallergen undergoes light-dependent antigen formation in a susceptible host.', 'A comparison only; it is not the mechanism of phytophotodermatitis.', 'Epidermis', ['photoallergy-dermnet']),
      N('photo-tcell', 'Sensitized T-cell\nresponse', 'cell', 1, 2, 'Prior immune sensitization and delayed T-cell responses mediate photoallergy.', 'This branch distinguishes photoallergy from direct phototoxicity.', 'Skin / immune system', ['photoallergy-dermnet']),
      N('photo-eczema', 'Photoallergic\neczematous morphology', 'morphology', 2, 2, 'Photoallergy more often produces eczematous delayed eruptions in exposed sites.', 'Timing and morphology differ; clinical assessment is needed.', 'Sun-exposed skin', ['photoallergy-dermnet']),
    ],
    edges: [E('furanocoumarin', 'uva', 'requires'), E('uva', 'photochemistry', 'activates'), E('photochemistry', 'kc-injury', 'direct injury'), E('kc-injury', 'melanocyte-response', 'inflammation'), E('melanocyte-response', 'pigment', 'pigment alteration'), E('pigment', 'streaks', 'late morphology'), E('kc-injury', 'streaks', 'acute morphology'), E('photoallergen', 'photo-tcell', 'sensitization / elicitation'), E('photo-tcell', 'photo-eczema', 'delayed type-IV response')],
    medications: [
      nonDrug('remove-uva', 'Remove exposure + photoprotection', 'uva', 'Wash off the exposure and protect from further relevant ultraviolet exposure while skin recovers.', 'Severe blistering or diagnostic uncertainty needs clinical assessment; sunscreen does not erase existing injury.', { name: 'DermNet phytophotodermatitis', url: 'https://dermnetnz.org/topics/phytophotodermatitis' }),
      M('topical-steroid-photo', 'Topical anti-inflammatory therapy when indicated', 'kc-injury', 'Intracellular glucocorticoid receptor → inflammatory transcription', 'Symptom/inflammation-directed option in selected cases', 'Can reduce inflammation but does not reverse photochemistry or immediately remove pigment.', 'Potency, site, blister integrity and infection risk matter.', 'clobetasol propionate cream'),
    ],
  },

  lipoma: {
    conditionId: 'lipoma', title: 'Localized mature-adipocyte proliferation—not a cytokine rash',
    summary: 'A lipoma is a benign lobulated mass of mature adipose tissue in the subcutis. The overlying epidermis is usually normal.',
    normal: 'Ordinary subcutaneous adipose lobules without a discrete expanding mass.', abnormal: 'A circumscribed lobulated proliferation of mature adipocytes forms a mobile subcutaneous mass.', caveat: 'The driver of a sporadic lipoma is often unclear. Do not invent an inflammatory mediator pathway or classify an atypical mass from this illustration.',
    sources: [dn('lipoma-dermnet', 'lipoma')],
    nodes: [
      N('unknown-trigger', 'Localized growth signal\n(often unclear)', 'trigger', 0, 0, 'Sporadic lipomas have varied cytogenetic findings and usually no clinically useful single upstream trigger.', 'Honest uncertainty is preferable to a fabricated cytokine cascade.', 'Subcutis'),
      N('adipocytes', 'Mature adipocytes', 'producer', 1, 0, 'The lesion consists of mature fat cells rather than inflamed keratinocytes or a pus-filled cavity.', 'Identifies the actual cell forming the lesion.', 'Subcutaneous adipose tissue'),
      N('lobules', 'Lobulated benign\nproliferation', 'tissue', 2, 0, 'Adipocytes form a circumscribed fatty lobule, often with a thin capsule.', 'Explains the physical mass without an epidermal histologic change.', 'Subcutis'),
      N('mass-effect', 'Localized subcutaneous\nmass effect', 'signal', 3, 0, 'Growth produces a palpable soft-tissue mass; symptoms can relate to location or pressure.', '“Signal” here is mechanical mass effect, not an established cytokine-signaling pathway.', 'Subcutis / adjacent tissue'),
      N('normal-skin', 'Usually normal\noverlying epidermis', 'tissue', 3, 1, 'The surface is often unchanged because the lesion lies below the dermis.', 'Distinguishes a subcutaneous nodule from a scaly plaque or follicular pustule.', 'Skin surface'),
      N('lipoma-morphology', 'Soft, mobile,\nslow-growing nodule', 'morphology', 2, 1, 'Typical clinical findings reflect a superficial fatty mass.', 'Rapid growth, fixation, depth or atypical features require evaluation rather than reassurance from this diagram.', 'Palpable subcutis'),
    ],
    edges: [E('unknown-trigger', 'adipocytes', 'context-dependent growth'), E('adipocytes', 'lobules', 'forms'), E('lobules', 'mass-effect', 'expands'), E('mass-effect', 'lipoma-morphology', 'palpable lesion'), E('lobules', 'normal-skin', 'overlying skin often spared')],
    medications: [
      nonDrug('observation', 'Observation of a typical stable lesion', 'lipoma-morphology', 'Clinical follow-up may be appropriate when examination is typical and symptoms are absent.', 'New growth, fixation, neurologic symptoms or atypical features change the evaluation.', { name: 'DermNet lipoma', url: 'https://dermnetnz.org/topics/lipoma' }),
      nonDrug('excision', 'Excision / specialist procedure when indicated', 'lobules', 'Removes the fatty mass for symptoms, diagnostic uncertainty or patient/clinical indication.', 'Histology and procedural planning depend on size, depth and atypical features; topical products do not dissolve a lipoma.', { name: 'DermNet lipoma', url: 'https://dermnetnz.org/topics/lipoma' }),
    ],
  },

  acne: {
    conditionId: 'acne', title: 'Follicular plugging + sebum + C. acnes–host inflammation',
    summary: 'Microcomedone formation provides the substrate for acne; sebum, C. acnes and TLR2-linked host responses contribute to inflammatory lesions.',
    normal: 'Coordinated follicular shedding and sebum flow without a obstructing microcomedone.', abnormal: 'Comedones, inflammatory papules/pustules and sometimes nodules or scars.', caveat: 'C. acnes is a normal follicular organism; its presence alone does not equal infection or explain severity.',
    sources: [aadAcne, dn('acne-dermnet', 'acne')],
    nodes: [
      N('androgen-trigger', 'Androgen / genetic /\nother acne drivers', 'trigger', 0, 0, 'Hormonal, genetic, medication and other influences alter sebaceous and follicular behavior.', 'Acne is multifactorial rather than dirt or a single bacterial exposure.', 'Pilosebaceous unit'),
      N('sebocyte', 'Sebocyte → sebum', 'producer', 1, 0, 'Sebaceous glands produce lipid-rich sebum under hormonal and local regulation.', 'Sebum retention changes the follicular environment.', 'Sebaceous gland'),
      N('follicular-kc', 'Follicular keratinocytes', 'producer', 2, 0, 'Altered follicular differentiation and cohesion increase keratin retention.', 'This is the anatomic source of the microcomedone.', 'Follicular epithelium'),
      N('microcomedone', 'Keratin + sebum\nmicrocomedone', 'tissue', 3, 0, 'Retained keratin and sebum obstruct the follicle before a visible lesion fully develops.', 'Retinoids act upstream on this key lesion.', 'Follicular ostium / canal'),
      N('cacnes', 'C. acnes in the\nfollicular environment', 'organism', 3, 1, 'Anaerobic, lipid-rich conditions favor C. acnes activity; strains and host context matter.', 'Colonization is not synonymous with invasive infection.', 'Follicular lumen'),
      N('tlr2', 'TLR2 and other\npattern-recognition targets', 'receptor', 2, 1, 'C. acnes-associated signals can engage TLR2 and other innate pathways on host cells.', 'The receptor/target-cell step links microbial signals to inflammation.', 'Keratinocyte / monocyte membrane'),
      N('nfkb-acne', 'NF-κB / inflammasome\nand inflammatory mediators', 'signal', 1, 1, 'Innate signaling increases cytokines, chemotaxis and inflammatory-cell recruitment.', 'Multiple pathways contribute; no single mediator explains every lesion.', 'Host-cell cytoplasm'),
      N('follicle-inflammation', 'Papule / pustule;\nfollicular rupture possible', 'tissue', 0, 1, 'Inflammation around the follicle produces raised lesions; rupture can extend injury into dermis.', 'Deeper injury raises nodule and scar risk.', 'Follicle / perifollicular dermis'),
      N('acne-morphology', 'Comedones + papules\n± nodules / scars', 'morphology', 0, 2, 'Visible acne combines noninflammatory and inflammatory lesions.', 'Comedones distinguish acne from many rosacea and acneiform mimics.', 'Skin surface'),
      N('ribosome', 'C. acnes 30S / 50S\nribosomal subunits', 'receptor', 2, 2, 'Doxycycline targets 30S and clindamycin targets 50S ribosomal function.', 'Antibiotics act on distinct bacterial protein-synthesis targets; they are not retinoids.', 'Bacterial cytoplasm', ['aad-acne']),
    ],
    edges: [E('androgen-trigger', 'sebocyte', 'stimulates'), E('androgen-trigger', 'follicular-kc', 'alters differentiation'), E('sebocyte', 'microcomedone', 'sebum retention'), E('follicular-kc', 'microcomedone', 'keratin plugging'), E('microcomedone', 'cacnes', 'favorable environment'), E('cacnes', 'tlr2', 'microbial signals'), E('tlr2', 'nfkb-acne', 'innate activation'), E('nfkb-acne', 'follicle-inflammation', 'recruitment / inflammation'), E('follicle-inflammation', 'acne-morphology', 'visible lesions'), E('microcomedone', 'acne-morphology', 'comedone'), E('follicle-inflammation', 'nfkb-acne', '+ rupture / inflammatory feedback', 'feedback', 100), E('cacnes', 'ribosome', 'bacterial protein synthesis')],
    medications: [
      M('retinoid-acne', 'Topical retinoid', 'follicular-kc', 'Intracellular nuclear retinoic-acid receptor', 'Guideline-supported core acne therapy', 'RAR-mediated regulation normalizes follicular differentiation and reduces new microcomedones.', 'Irritation and pregnancy precautions matter; products and indications differ.', 'adapalene'),
      M('bpo-acne', 'Benzoyl peroxide', 'cacnes', 'Microbial oxidative injury', 'Guideline-supported antimicrobial/non-antibiotic therapy', 'Reduces C. acnes burden through oxidative effects and limits antibiotic-resistance selection in appropriate combinations.', 'Irritation, allergy and fabric bleaching can occur.', 'benzoyl peroxide'),
      M('acne-antibiotics', 'Doxycycline / clindamycin', 'ribosome', 'Microbial 30S / 50S ribosome', 'Guideline-supported selected acne therapy; avoid antibiotic monotherapy', 'Doxycycline inhibits 30S and clindamycin 50S protein synthesis; anti-inflammatory effects also contribute.', 'Use benzoyl peroxide when indicated and limit systemic antibiotic exposure; pregnancy, age, GI and resistance issues differ.', 'doxycycline'),
      M('clascoterone-acne', 'Clascoterone', 'sebocyte', 'Intracellular androgen receptor', 'FDA-approved topical androgen-receptor inhibitor for label-defined acne populations', 'Antagonizes cutaneous androgen signaling; full clinical mechanism remains incompletely defined.', 'Local reactions, absorption/HPA-axis precautions and age labeling require review.', 'clascoterone'),
      M('isotretinoin-acne', 'Oral isotretinoin', 'sebocyte', 'Intracellular retinoid effects / sebaceous activity', 'FDA-approved systemic retinoid for severe recalcitrant nodular acne', 'Markedly reduces sebaceous activity and changes follicular differentiation and inflammation.', 'Highly teratogenic with mandatory risk-management requirements; lipid/liver and adverse-effect monitoring are individualized.', 'isotretinoin'),
    ],
  },

  rosacea: {
    conditionId: 'rosacea', title: 'Neurovascular reactivity + KLK5/cathelicidin innate inflammation',
    summary: 'Flushing and persistent vascular findings interact with sensory-neural signals and an altered KLK5–cathelicidin/LL-37 innate response; phenotype weighting varies.',
    normal: 'Regulated facial vascular responses and controlled protease/cathelicidin activity.', abnormal: 'Centrofacial flushing, telangiectasia and/or papulopustular inflammation without comedones.', caveat: 'No single pathway explains every rosacea phenotype. Demodex-associated responses are contributory in some patients, not a universal infection.',
    sources: [dn('rosacea-dermnet', 'rosacea')],
    nodes: [
      N('rosacea-trigger', 'Heat, UV, spice or\nother individual trigger', 'trigger', 0, 0, 'External and internal triggers provoke flushing or inflammation in susceptible skin.', 'Trigger patterns vary; avoidance alone does not treat every phenotype.', 'Facial skin / sensory nerves'),
      N('sensory-nerves', 'Sensory neurons +\nkeratinocyte innate cells', 'producer', 1, 0, 'Neuronal and epithelial signals coordinate vascular and inflammatory responses.', 'Identifies separate neurovascular and innate producers.', 'Facial epidermis / dermis'),
      N('neuropeptides', 'Neuropeptides +\nvasoactive mediators', 'mediator', 2, 0, 'Neuronal and inflammatory vasoactive mediators alter vascular tone and permeability.', 'Links trigger perception to flushing and burning.', 'Dermal neurovascular unit'),
      N('vascular-receptor', 'Vascular / neuronal\nreceptor targets', 'receptor', 3, 0, 'Adrenergic and other receptors modulate smooth-muscle and vascular responses.', 'Topical alpha-adrenergic agonists act at receptor level, not on KLK5.', 'Facial dermal vessels'),
      N('vascular-signal', 'Vascular smooth-muscle\nand neuronal signaling', 'signal', 3, 1, 'Receptor signaling changes vessel diameter and sensory activation.', 'Explains transient flushing and fixed telangiectatic appearance without claiming one shared receptor.', 'Dermal vessel / nerve'),
      N('klk5', 'KLK5 protease activity', 'signal', 2, 1, 'Increased protease activity processes cathelicidin into inflammatory peptide forms.', 'An enzymatic innate-skin step rather than a cytokine receptor.', 'Epidermis'),
      N('ll37', 'Cathelicidin / LL-37\npeptides', 'mediator', 1, 1, 'Abnormal cathelicidin processing contributes to inflammation and vascular responses.', 'Provides the innate peptide link to papulopustular inflammation.', 'Epidermis / dermis'),
      N('innate-target', 'Innate immune and\nendothelial target cells', 'receptor', 0, 1, 'Peptide and microbial-associated signals activate several innate and endothelial pathways.', 'No single universal LL-37 receptor is assigned here.', 'Facial skin'),
      N('rosacea-histology', 'Vascular dilation ±\nperifollicular inflammation', 'tissue', 0, 2, 'Dilated superficial vessels and variable inflammatory infiltrates produce the tissue phenotype.', 'Explains why vascular and inflammatory lesions need different targets.', 'Superficial dermis / follicles'),
      N('rosacea-morphology', 'Flushing, telangiectasia\n± papules / pustules', 'morphology', 1, 2, 'Centrofacial color change, flushing and inflammatory lesions vary by phenotype and skin tone.', 'Lack of comedones helps distinguish papulopustular rosacea from acne.', 'Facial skin surface'),
    ],
    edges: [E('rosacea-trigger', 'sensory-nerves', 'activates'), E('sensory-nerves', 'neuropeptides', 'releases'), E('neuropeptides', 'vascular-receptor', 'binds'), E('vascular-receptor', 'vascular-signal', 'signal transduction'), E('vascular-signal', 'rosacea-histology', 'dilation / flushing'), E('sensory-nerves', 'klk5', 'protease regulation'), E('klk5', 'll37', 'processes cathelicidin'), E('ll37', 'innate-target', 'activates'), E('innate-target', 'rosacea-histology', 'inflammation'), E('rosacea-histology', 'rosacea-morphology', 'visible phenotype'), E('rosacea-histology', 'sensory-nerves', '+ sensitivity / inflammatory feedback', 'feedback', 110)],
    medications: [
      M('brimonidine-rosacea', 'Topical brimonidine', 'vascular-receptor', 'Cell-surface α2-adrenergic receptor', 'FDA-approved for persistent facial erythema of rosacea', 'Alpha-2 agonism produces vasoconstriction; it does not correct KLK5/cathelicidin processing.', 'Rebound/worsening erythema, flushing, burning and cardiovascular precautions require current-label review.', 'brimonidine topical gel'),
      M('oxymetazoline-rosacea', 'Topical oxymetazoline', 'vascular-receptor', 'Cell-surface α1-adrenergic receptor', 'FDA-approved for persistent facial erythema of rosacea', 'Alpha-1 agonism constricts dilated facial vessels; it is not an anti-IL-17 or antibiotic mechanism.', 'Rebound, local effects and cardiovascular/cerebrovascular precautions require review.', 'oxymetazoline cream'),
      M('ivermectin-rosacea', 'Topical ivermectin', 'innate-target', 'Antiparasitic + anti-inflammatory effects', 'FDA-approved for inflammatory lesions of rosacea', 'Reduces inflammatory lesions through antiparasitic and anti-inflammatory effects; exact therapeutic mechanism is not fully defined.', 'Local irritation and hypersensitivity precautions apply; Demodex is not proof of a universal infection.', 'ivermectin cream'),
      M('doxycycline-rosacea', 'Doxycycline', 'innate-target', 'Microbial 30S + anti-inflammatory effects', 'Used for papulopustular rosacea in label-defined formulations', 'Anti-inflammatory effects are important; it does not directly constrict facial vessels.', 'GI, photosensitivity, pregnancy/age and resistance considerations follow formulation and current guidance.', 'doxycycline'),
    ],
  },

  seborrheic: {
    conditionId: 'seborrheic', title: 'Malassezia lipid ecology + susceptible host response',
    summary: 'Sebaceous-site Malassezia lipid metabolism interacts with barrier and host immune susceptibility to produce superficial inflammation and scale.',
    normal: 'Malassezia can reside on healthy sebaceous skin without dermatitis.', abnormal: 'Superficial epidermal inflammation and greasy/fine scale in sebaceous distributions.', caveat: 'Organism presence alone is insufficient: host response, sebaceous environment and barrier factors determine disease.',
    sources: [dn('sebderm-dermnet', 'seborrhoeic-dermatitis')],
    nodes: [
      N('sebum-environment', 'Sebaceous environment\n+ host susceptibility', 'trigger', 0, 0, 'Lipid-rich sites and individual barrier/immune factors create a permissive context.', 'Explains distribution and why the same commensal does not cause disease in everyone.', 'Scalp / central face / presternal skin'),
      N('malassezia', 'Malassezia yeast', 'organism', 1, 0, 'Malassezia species are common skin commensals with lipid-dependent metabolism.', 'The organism is not simply dirt or proof of poor hygiene.', 'Stratum corneum'),
      N('fungal-lipase', 'Fungal lipases /\nlipid metabolites', 'mediator', 2, 0, 'Yeast lipid metabolism generates local metabolites that can irritate or modulate susceptible skin.', 'Connects sebum ecology to the host response without calling it invasive infection.', 'Stratum corneum'),
      N('host-kc', 'Keratinocytes +\ninnate immune cells', 'producer', 3, 0, 'Barrier and immune cells respond to yeast-associated and lipid signals.', 'Host response is the disease-producing counterpart to the commensal.', 'Epidermis / superficial dermis'),
      N('host-mediators', 'Host cytokines /\nchemokines', 'mediator', 3, 1, 'Variable innate inflammatory mediators recruit and activate superficial inflammation.', 'No single cytokine defines seborrheic dermatitis.', 'Epidermis / superficial dermis'),
      N('host-signal', 'Innate inflammatory\ntranscription', 'signal', 2, 1, 'Pattern-recognition and stress pathways alter inflammatory gene expression.', 'Represents a host-response class rather than an invented universal receptor sequence.', 'Keratinocyte / immune cell'),
      N('superficial-change', 'Superficial epidermal\ninflammation + scale', 'tissue', 1, 1, 'Altered turnover and inflammation produce scale with relatively superficial dermatitis.', 'Tissue change is epidermal, not a deep dermal wheal.', 'Stratum corneum / epidermis'),
      N('sebderm-morphology', 'Greasy/fine scale in\nsebaceous sites', 'morphology', 0, 1, 'Scale and variable inflammatory color develop in scalp, folds and other sebaceous areas.', 'Distribution distinguishes it from many contact and infectious mimics.', 'Skin surface'),
      N('fungal-cyp51', 'Fungal lanosterol\n14α-demethylase', 'signal', 2, 2, 'Azole antifungals inhibit this ergosterol-synthesis enzyme.', 'An exact intracellular fungal enzyme target, distinct from host inflammatory transcription.', 'Fungal cell', ['sebderm-dermnet']),
    ],
    edges: [E('sebum-environment', 'malassezia', 'supports ecology'), E('malassezia', 'fungal-lipase', 'lipid metabolism'), E('fungal-lipase', 'host-kc', 'host exposure'), E('host-kc', 'host-mediators', 'releases'), E('host-mediators', 'host-signal', 'activates'), E('host-signal', 'superficial-change', 'inflammation'), E('superficial-change', 'sebderm-morphology', 'clinical morphology'), E('superficial-change', 'host-kc', '+ barrier / host feedback', 'feedback', 100), E('malassezia', 'fungal-cyp51', 'ergosterol synthesis')],
    medications: [
      M('ketoconazole-sebderm', 'Ketoconazole / azole antifungal', 'fungal-cyp51', 'Intracellular fungal enzyme', 'Established topical antifungal class for seborrheic dermatitis', 'Inhibits lanosterol 14α-demethylase and reduces ergosterol synthesis/yeast activity.', 'Local irritation and formulation-specific precautions matter; recurrence is common and host factors remain.', 'ketoconazole'),
      M('antiinflammatory-sebderm', 'Brief appropriate topical anti-inflammatory', 'host-signal', 'Intracellular glucocorticoid receptor / inflammatory transcription', 'Established flare-control option when clinically appropriate', 'Reduces host inflammation while antifungal therapy addresses yeast-associated activity.', 'Avoid indiscriminate prolonged steroid use; site, atrophy and diagnostic mimicry matter.', 'hydrocortisone cream'),
    ],
  },

  tinea: {
    conditionId: 'tinea', title: 'Dermatophyte keratin invasion and advancing-edge inflammation',
    summary: 'Dermatophytes grow through keratinized stratum corneum; host inflammation is often most visible at the advancing edge.',
    normal: 'Intact keratinized barrier without dermatophyte hyphae or active annular inflammation.', abnormal: 'Keratin invasion, centrifugal growth and an annular scaly inflammatory border.', caveat: 'Not every annular lesion is fungal. KOH or other mycologic confirmation can prevent steroid-masked tinea incognito.',
    sources: [dn('tinea-dermnet', 'tinea-corporis')],
    nodes: [
      N('exposure-tinea', 'Contact with infected\nperson / animal / fomite', 'trigger', 0, 0, 'Transmission introduces susceptible dermatophytes to skin.', 'Exposure plus local environment supports infection.', 'Skin surface'),
      N('dermatophyte', 'Dermatophyte hyphae', 'organism', 1, 0, 'Dermatophytes produce keratin-degrading enzymes and extend through nonliving keratin.', 'The organism invades keratin, not usually living deep tissue in uncomplicated tinea corporis.', 'Stratum corneum'),
      N('keratin-invasion', 'Keratin utilization +\ncentrifugal extension', 'tissue', 2, 0, 'Fungal growth through stratum corneum expands outward.', 'Explains the active edge and relative central clearing.', 'Stratum corneum'),
      N('kc-response', 'Keratinocytes / innate\nimmune cells', 'producer', 3, 0, 'Host cells recognize fungal-associated signals and mount inflammation.', 'The inflammatory border is a host response, not simply visible fungus.', 'Epidermis / superficial dermis'),
      N('prr-tinea', 'Pattern-recognition\nreceptors', 'receptor', 3, 1, 'Innate receptors on host cells detect fungal components.', 'Separates organism from host target-cell activation.', 'Keratinocyte / immune-cell membrane'),
      N('fungal-cytokines', 'Cytokines + chemokines', 'mediator', 2, 1, 'Host mediators recruit inflammatory cells to infected keratin.', 'Links recognition to scale and inflammatory color.', 'Epidermis / superficial dermis'),
      N('edge-histology', 'Advancing-edge\nepidermal inflammation', 'tissue', 1, 1, 'Inflammation and scale are often more active at the expanding border.', 'Explains why sampling the active scaly edge improves testing.', 'Epidermis / stratum corneum'),
      N('annular', 'Annular scaly plaque\nwith central clearing', 'morphology', 0, 1, 'The expanding inflammatory border forms a ring-like lesion.', 'Granuloma annulare, eczema and psoriasis can mimic this shape.', 'Skin surface'),
      N('squalene-epoxidase', 'Fungal squalene\nepoxidase', 'signal', 2, 2, 'Terbinafine inhibits this enzyme in ergosterol synthesis.', 'Exact enzyme target: reduced ergosterol and squalene accumulation.', 'Fungal cell', ['tinea-dermnet']),
      N('fungal-cyp51-tinea', 'Fungal lanosterol\n14α-demethylase', 'signal', 3, 2, 'Azoles inhibit a different sterol-synthesis enzyme from terbinafine.', 'Prevents conflating two antifungal targets.', 'Fungal cell', ['tinea-dermnet']),
    ],
    edges: [E('exposure-tinea', 'dermatophyte', 'transmission'), E('dermatophyte', 'keratin-invasion', 'keratin invasion'), E('keratin-invasion', 'kc-response', 'host recognition'), E('kc-response', 'prr-tinea', 'fungal sensing'), E('prr-tinea', 'fungal-cytokines', 'activates production'), E('fungal-cytokines', 'edge-histology', 'recruits inflammation'), E('edge-histology', 'annular', 'visible border'), E('keratin-invasion', 'annular', 'centrifugal growth'), E('dermatophyte', 'squalene-epoxidase', 'ergosterol synthesis'), E('dermatophyte', 'fungal-cyp51-tinea', 'ergosterol synthesis')],
    medications: [
      M('terbinafine-tinea', 'Terbinafine', 'squalene-epoxidase', 'Intracellular fungal enzyme', 'Established antifungal for susceptible dermatophyte infection', 'Inhibits squalene epoxidase, causing squalene accumulation and reduced ergosterol.', 'Topical and oral risks differ; systemic therapy requires interaction/hepatic review and site-appropriate selection.', 'terbinafine'),
      M('azole-tinea', 'Azole antifungal', 'fungal-cyp51-tinea', 'Intracellular fungal enzyme', 'Established antifungal class for susceptible superficial infection', 'Inhibits lanosterol 14α-demethylase, a different step from terbinafine.', 'Formulation, site, interactions and confirmation of fungal diagnosis matter.', 'clotrimazole'),
      nonDrug('mycology-tinea', 'KOH / mycologic confirmation when uncertain', 'keratin-invasion', 'Sampling the active scaly edge can support the diagnosis before treatment.', 'A negative or positive result requires technique and context; topical steroid can mask morphology.', { name: 'DermNet tinea corporis', url: 'https://dermnetnz.org/topics/tinea-corporis' }),
    ],
  },

  urticaria: {
    conditionId: 'urticaria', title: 'Mast-cell histamine → H1 vascular permeability → wheal',
    summary: 'Mast-cell degranulation releases histamine and other mediators; H1 signaling on dermal vessels and sensory nerves contributes to edema and itch.',
    normal: 'Stable superficial dermal microvessels without transient mediator-driven leakage.', abnormal: 'Superficial dermal edema forms transient itchy wheals with little epidermal scale.', caveat: 'Chronic spontaneous urticaria often has no single food trigger. Anaphylaxis is a systemic emergency and can occur without skin findings.',
    sources: [dn('urticaria-dermnet', 'urticaria-an-overview')],
    nodes: [
      N('urticaria-trigger', 'IgE, non-IgE or\nspontaneous trigger', 'trigger', 0, 0, 'Triggers vary; many chronic spontaneous episodes have no identifiable external allergen.', 'Avoids implying every wheal is an immediate food allergy.', 'Skin / immune system'),
      N('mast-cell', 'Dermal mast cell', 'producer', 1, 0, 'Mast cells release preformed and newly generated inflammatory mediators.', 'The producing cell sits in dermis near vessels and nerves.', 'Superficial dermis'),
      N('histamine', 'Histamine', 'mediator', 2, 0, 'Histamine is a major pruritic and vasoactive mediator; other mediators also participate.', 'It is an extracellular ligand, not the H1 receptor itself.', 'Extracellular superficial dermis'),
      N('h1', 'H1 receptor on vessels\nand sensory nerves', 'receptor', 3, 0, 'Histamine H1 receptors on endothelium and sensory pathways contribute to leakage and itch.', 'H1 antihistamines target the receptor, not mast-cell histamine synthesis.', 'Endothelial / sensory-nerve membrane'),
      N('gq', 'Gq → PLC → Ca²⁺\nvascular / neural signaling', 'signal', 3, 1, 'H1 is a G-protein-coupled receptor linked to endothelial and neural responses.', 'An intracellular second-messenger route, not JAK–STAT.', 'Endothelial / nerve cytoplasm'),
      N('permeability', 'Vasodilation +\nincreased permeability', 'tissue', 2, 1, 'Endothelial contraction and vascular changes permit plasma leakage into superficial dermis.', 'Fluid location explains a wheal without epidermal scale.', 'Superficial dermal microvasculature'),
      N('dermal-edema', 'Transient superficial\ndermal edema', 'tissue', 1, 1, 'Local fluid collects and then resorbs as mediator activity subsides.', 'Individual ordinary wheals are transient rather than fixed plaques.', 'Superficial dermis'),
      N('wheal', 'Itchy transient wheal', 'morphology', 0, 1, 'A raised, often pale-centered wheal with surrounding flare appears and fades.', 'Persistent painful purpuric lesions suggest vasculitis or another diagnosis.', 'Skin surface'),
      N('ige', 'Allergen-specific IgE\n(selected reactions)', 'mediator', 0, 2, 'In IgE-mediated episodes, allergen crosslinks receptor-bound IgE; this is not required for all urticaria.', 'Omalizumab binds IgE and is used in selected chronic spontaneous urticaria, not every acute wheal.', 'Extracellular / mast-cell surface'),
    ],
    edges: [E('urticaria-trigger', 'mast-cell', 'activates'), E('mast-cell', 'histamine', 'degranulation'), E('histamine', 'h1', 'binds'), E('h1', 'gq', 'GPCR signaling'), E('gq', 'permeability', 'endothelial response'), E('permeability', 'dermal-edema', 'plasma leakage'), E('dermal-edema', 'wheal', 'raised lesion'), E('ige', 'mast-cell', 'FcεRI crosslinking in selected cases')],
    medications: [
      M('h1-antihistamine', 'Second-generation H1 antihistamine', 'h1', 'Cell-surface receptor', 'Guideline-standard symptomatic therapy for urticaria', 'Antagonizes histamine H1 signaling and reduces itch/wheal expression.', 'Agent-specific sedation, interactions, pregnancy/renal/hepatic considerations and escalation rules require current guidance.', 'cetirizine'),
      M('omalizumab-urticaria', 'Omalizumab', 'ige', 'Extracellular IgE ligand', 'FDA-approved for selected chronic spontaneous urticaria populations', 'Binds free IgE and reduces FcεRI-related activation; it does not directly block H1 receptors.', 'Hypersensitivity/anaphylaxis warnings and specialist assessment apply; not a substitute for emergency anaphylaxis care.', 'omalizumab'),
      nonDrug('anaphylaxis-assessment', 'Assess airway/systemic symptoms urgently', 'urticaria-trigger', 'A multisystem allergic reaction requires emergency assessment even if wheals are absent.', 'Do not delay emergency treatment because an antihistamine was taken or skin findings are mild.', { name: 'DermNet urticaria overview', url: 'https://dermnetnz.org/topics/urticaria-an-overview' }),
    ],
  },

  'lichen-planus': {
    conditionId: 'lichen-planus', title: 'Cytotoxic interface injury of basal keratinocytes',
    summary: 'Autoreactive T cells accumulate at the dermoepidermal interface and injure basal keratinocytes, producing a band-like lichenoid reaction and pigment incontinence.',
    normal: 'Intact basal keratinocytes and a stable dermoepidermal interface without a dense band-like cytotoxic infiltrate.', abnormal: 'Basal-cell apoptosis, band-like inflammation, saw-toothing/interface change and pigment incontinence.', caveat: 'Lichenoid drug eruptions and other interface dermatoses can look similar; not all are driven by one cytokine.',
    sources: [dn('lp-dermnet', 'lichen-planus')],
    nodes: [
      N('lp-trigger', 'Idiopathic, drug or\nother trigger', 'trigger', 0, 0, 'Antigenic triggers vary and often remain unidentified.', 'Medication review matters because lichenoid drug reactions can mimic idiopathic disease.', 'Basal epidermis / interface'),
      N('apc-lp', 'Antigen-presenting\ncell / basal antigen', 'producer', 1, 0, 'Antigen presentation supports activation of skin-directed T cells.', 'Connects a variable trigger to the cytotoxic response without assigning one universal antigen.', 'Dermoepidermal interface'),
      N('cd8-lp', 'Cytotoxic CD8+\nT cells', 'cell', 2, 0, 'T cells form a band-like infiltrate along the interface.', 'The effector cell directly targets basal keratinocytes.', 'Dermoepidermal interface'),
      N('tcr-lp', 'TCR / target-cell\nrecognition', 'receptor', 3, 0, 'Antigen-specific and costimulatory interactions activate cytotoxic programs.', 'Receptor-mediated recognition is distinct from downstream cytotoxic granule release.', 'T-cell / keratinocyte interface'),
      N('granzyme-lp', 'Perforin / granzyme\nand death signals', 'mediator', 3, 1, 'Cytotoxic mediators and death-receptor pathways promote basal-cell apoptosis.', 'Explains direct interface injury rather than spongiosis alone.', 'Basal epidermis'),
      N('apoptosis-signal', 'Caspase-associated\ncytotoxic program', 'signal', 2, 1, 'Target-cell death pathways produce basal keratinocyte apoptosis.', 'This is a cytotoxic effector program, not an IL-17R or JAK–STAT cascade.', 'Basal keratinocyte'),
      N('interface-change', 'Basal injury + band-like\ninfiltrate + pigment drop', 'tissue', 1, 1, 'Interface dermatitis damages basal cells and releases melanin into the upper dermis.', 'Explains Wickham striae, tissue architecture and persistent pigment change.', 'Basal epidermis / papillary dermis'),
      N('lp-morphology', 'Polygonal flat-topped\npapules ± striae', 'morphology', 0, 1, 'Pruritic papules, fine white surface lines and later pigment reflect interface injury.', 'Mucosal, nail and scarring scalp disease require site-specific assessment.', 'Skin / mucosal surface'),
    ],
    edges: [E('lp-trigger', 'apc-lp', 'antigen formation / presentation'), E('apc-lp', 'cd8-lp', 'activates'), E('cd8-lp', 'tcr-lp', 'recognition'), E('tcr-lp', 'granzyme-lp', 'cytotoxic release'), E('granzyme-lp', 'apoptosis-signal', 'target-cell death'), E('apoptosis-signal', 'interface-change', 'basal injury'), E('interface-change', 'lp-morphology', 'clinical morphology'), E('interface-change', 'cd8-lp', '+ persistent interface recruitment', 'feedback', 100)],
    medications: [
      M('topical-steroid-lp', 'Site-appropriate corticosteroid', 'apoptosis-signal', 'Intracellular glucocorticoid receptor → inflammatory transcription', 'Common first-line anti-inflammatory class for selected cutaneous/mucosal disease', 'Broadly reduces inflammatory activation and symptoms; it does not remove a single proven antigen.', 'Atrophy, mucosal/site formulation, infection and prolonged-use monitoring matter; scarring/mucosal disease needs specialist follow-up.', 'clobetasol propionate'),
      nonDrug('drug-review-lp', 'Review possible lichenoid drug triggers', 'lp-trigger', 'Identify clinically plausible exposures and distinguish a drug reaction from idiopathic disease.', 'Withdrawal/rechallenge decisions require clinical supervision; severe mucosal or systemic features change urgency.', { name: 'DermNet lichen planus', url: 'https://dermnetnz.org/topics/lichen-planus' }),
    ],
  },

  exanthem: {
    conditionId: 'exanthem', title: 'Drug-specific delayed immune activation with important mimics',
    summary: 'An uncomplicated morbilliform drug eruption can involve drug-specific T-cell responses, but antigen processing and effector pathways vary by medication and host.',
    normal: 'No drug-provoked immune activation or widespread inflammatory exanthem.', abnormal: 'Symmetric macules/papules with superficial dermal and epidermal inflammation.', caveat: 'Viral exanthems use virus- and host-specific routes; they cannot be assigned this drug pathway. Pain, blisters, mucosal erosions, facial edema or organ symptoms demand a severe-reaction assessment.',
    sources: [dn('exanthem-dermnet', 'morbilliform-drug-reaction'), dn('viral-exanthem-dermnet', 'exanthems')],
    nodes: [
      N('drug-trigger', 'Medication exposure', 'trigger', 0, 0, 'A temporally plausible medication or metabolite triggers an immune response in a susceptible host.', 'Timing helps but does not prove causality; multiple exposures can coexist.', 'Systemic exposure / skin'),
      N('drug-apc', 'Antigen-processing\nimmune cells', 'producer', 1, 0, 'Drug, metabolite or altered peptide is processed/presented through agent-specific mechanisms.', 'Avoids claiming one universal hapten mechanism for every drug.', 'Immune system / skin'),
      N('drug-tcell', 'Drug-reactive\nT cells', 'cell', 2, 0, 'Delayed T-cell responses are implicated in many morbilliform eruptions.', 'Different T-cell subsets and mechanisms can produce different severe phenotypes.', 'Dermis / epidermis'),
      N('drug-tcr', 'TCR and costimulatory\ntarget-cell interactions', 'receptor', 3, 0, 'Antigen recognition activates drug-reactive lymphocytes.', 'Receptor activation is drug- and host-specific rather than a common cytokine receptor.', 'Immune-cell membrane'),
      N('exanthem-mediators', 'Variable cytokines /\ncytotoxic mediators', 'mediator', 3, 1, 'Effector mediators differ across agents and clinical severity.', 'A simple shared IL-23 or histamine explanation would be misleading.', 'Dermis / epidermis'),
      N('exanthem-signal', 'T-cell / keratinocyte\ninflammatory programs', 'signal', 2, 1, 'Lymphocyte and tissue-cell signaling produce a widespread inflammatory reaction.', 'Broad downstream inflammation is not proof of an uncomplicated course.', 'Immune cell / keratinocyte'),
      N('exanthem-histology', 'Superficial dermal /\ninterface inflammation', 'tissue', 1, 1, 'Histology is variable and often nonspecific in uncomplicated exanthem.', 'Severe reactions require separate mechanisms and urgent evaluation.', 'Superficial dermis / epidermis'),
      N('morbilliform', 'Symmetric macules\nand papules', 'morphology', 0, 1, 'A widespread measles-like eruption can follow medication exposure.', 'Viral exanthem and early severe drug reactions can look similar.', 'Skin surface'),
      N('viral-comparison', 'Viral exanthem\n(comparison only)', 'trigger', 0, 2, 'Different viruses cause exanthems through direct cytopathic, immune and vascular mechanisms.', 'There is no single viral-exanthem pathway; this node prevents false generalization.', 'Virus- and host-dependent', ['viral-exanthem-dermnet']),
      N('h1-symptom', 'Histamine / H1 itch\n(symptom branch)', 'receptor', 2, 2, 'Histamine may contribute to itch, but H1 blockade does not establish or reverse the drug-specific immune mechanism.', 'Symptom relief must not delay assessment for DRESS or SJS/TEN.', 'Sensory nerve / skin'),
    ],
    edges: [E('drug-trigger', 'drug-apc', 'agent-specific processing'), E('drug-apc', 'drug-tcell', 'presents'), E('drug-tcell', 'drug-tcr', 'recognition'), E('drug-tcr', 'exanthem-mediators', 'activates'), E('exanthem-mediators', 'exanthem-signal', 'tissue response'), E('exanthem-signal', 'exanthem-histology', 'inflammation'), E('exanthem-histology', 'morbilliform', 'clinical morphology'), E('viral-comparison', 'morbilliform', 'different causes can mimic')],
    medications: [
      nonDrug('medication-review', 'Medication review + severity assessment', 'drug-trigger', 'Identify plausible exposures and assess mucosal, facial, systemic and organ-warning features before attributing a simple exanthem.', 'Withdrawal and future avoidance/rechallenge require clinical judgment; painful, blistering or systemic eruptions need urgent assessment.', { name: 'DermNet morbilliform drug reaction', url: 'https://dermnetnz.org/topics/morbilliform-drug-reaction' }),
      M('h1-exanthem', 'H1 antihistamine for itch only', 'h1-symptom', 'Cell-surface receptor', 'Symptom-directed option, not disease-eradicating therapy', 'May reduce histamine-mediated itch; it does not prove histamine caused the exanthem.', 'Sedation and patient-specific precautions vary; symptom relief must not mask progression or delay severe-reaction evaluation.', 'cetirizine'),
    ],
  },
};

export const getDermatologyPathway = (conditionId: string) => DERMATOLOGY_PATHWAYS[conditionId];
