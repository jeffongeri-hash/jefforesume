/** Every source cited by the Vascular Access & Catheter Care Atlas. Checked 27 December 2026. */
export type Source = { label: string; url: string };

export const ASRA_ARTICLE = {
  authors: 'Mehra C, Dhar P.',
  title: 'POCUS Spotlight: Peripherally Inserted Central Catheter (PICC) Insertion',
  journal: 'ASRA Pain Medicine News 2026;51',
  date: '8 May 2026',
  url: 'https://asra.com/news-publications/asra-newsletter/newsletter-item/asra-news/2026/05/08/pocus-spotlight--peripherally-inserted-central-catheter-(picc)-insertion',
  doi: 'https://doi.org/10.52211/asra050126.009',
};

export const SOURCES = {
  asra: { label: 'ASRA Pain Medicine News 2026 · Mehra & Dhar, PICC POCUS Spotlight (with video clips)', url: ASRA_ARTICLE.url },
  acr: { label: 'ACR Appropriateness Criteria · Central Venous Access Device and Site Selection (document marked new 2022)', url: 'https://acsearch.acr.org/docs/3094281/Narrative/' },
  acrPdf: { label: 'ACR Appropriateness Criteria · same topic, full PDF', url: 'https://gravitas.acr.org/ACPortal/TopicNarrativePdf?topicId=222' },
  magic: { label: 'MAGIC: Michigan Appropriateness Guide for Intravenous Catheters (Ann Intern Med 2015)', url: 'https://doi.org/10.7326/M15-0744' },
  midlineCohort: { label: 'PICC vs midline cohort, 10 863 patients (Michigan registry, JAMA Intern Med 2022)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8630646/' },
  ins: { label: 'INS Infusion Therapy Standards of Practice, 9th ed. (2024)', url: 'https://doi.org/10.1097/NAN.0000000000000532' },
  cdc: { label: 'CDC catheter-related infection recommendations (2011, with 2017 dressing update)', url: 'https://www.cdc.gov/infection-control/hcp/intravascular-catheter-related-infections/summary-recommendations.html' },
  who24: { label: 'WHO 2024 · peripheral catheters and PICCs (part 1)', url: 'https://www.who.int/publications/i/item/9789240093829' },
  who26: { label: 'WHO 2026 · central venous catheters (part 2)', url: 'https://www.who.int/publications/i/item/9789240121805' },
  ssc: { label: 'Surviving Sepsis Campaign adult guidelines 2026', url: 'https://sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-management-of-sepsis-and-septic-shock-2026' },
  kdoqi: { label: 'KDOQI vascular access guideline, 2019 update', url: 'https://doi.org/10.1053/j.ajkd.2019.12.001' },
  acep: { label: 'ACEP Sonoguide · Vascular access', url: 'https://www.acep.org/sonoguide/procedures/vascular-access' },
  shm: { label: 'Society of Hospital Medicine ultrasound-guided vascular access statement (J Hosp Med 2019)', url: 'https://onlinelibrary.wiley.com/doi/full/10.12788/jhm.3287' },
  aium: { label: 'AIUM practice parameter · ultrasound-guided vascular access', url: 'https://www.aium.org/resources/practice-parameters/vascular-access' },
  mskTunneled: { label: 'Memorial Sloan Kettering · About your tunneled catheter', url: 'https://www.mskcc.org/cancer-care/patient-education/about-your-tunneled-catheter' },
  mskPort: { label: 'Memorial Sloan Kettering · About your implanted port', url: 'https://www.mskcc.org/cancer-care/patient-education/your-implanted-port' },
  arterialInjury: { label: 'Guilbert et al. Arterial trauma during central venous catheter insertion (J Vasc Surg 2008)', url: 'https://doi.org/10.1016/j.jvs.2008.04.046' },
  airEmbolism: { label: 'StatPearls · Venous gas embolism', url: 'https://www.ncbi.nlm.nih.gov/books/NBK482249/' },
  idsa: { label: 'IDSA guideline · diagnosis and management of catheter-related infection (2009)', url: 'https://doi.org/10.1086/599376' },
  cathflo: { label: 'DailyMed · Cathflo Activase (alteplase) label', url: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cathflo' },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export const ALL_SOURCES: Source[] = [...Object.values(SOURCES), { label: 'BodyParts3D / Z-Anatomy model licence (CC BY-SA)', url: '/anatomy-models/License.txt' }];
