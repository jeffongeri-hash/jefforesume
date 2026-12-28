import { ArrowUpRight, BookOpen, HeartPulse, Syringe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EMERGENCY_RESOURCES, LONGITUDINAL_RESOURCES, PAIN_RESOURCES, type ClinicalResource } from '@/data/clinicalResources';

function ResourceCard({ resource, emergency = false }: { resource: ClinicalResource; emergency?: boolean }) {
  return (
    <Link
      to={resource.path}
      className={`group flex h-full flex-col rounded-xl border bg-card p-5 text-card-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${resource.featured ? 'md:col-span-2' : ''} ${emergency ? 'border-destructive/35 hover:border-destructive' : 'border-primary/25 hover:border-primary'}`}
    >
      <div className="flex items-start justify-between gap-4">
        <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${emergency ? 'text-destructive' : 'text-primary'}`}>{resource.eyebrow}</p>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
      <h3 className={`mt-3 font-serif ${resource.featured ? 'text-2xl md:text-3xl' : 'text-xl'}`}>{resource.title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{resource.description}</p>
      <span className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold ${emergency ? 'text-destructive' : 'text-primary'}`}>
        Open resource <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

export default function ClinicalResourceSections() {
  return (
    <div className="border-y border-border bg-background" aria-label="Clinical learning resources">
      <section aria-labelledby="emergency-medicine-heading" className="container-blog scroll-mt-28 py-10 md:py-12">
        <div className="flex items-start gap-4">
          <span className="rounded-lg bg-destructive/10 p-3 text-destructive"><HeartPulse className="h-6 w-6" aria-hidden="true" /></span>
          <div>
            <p className="kicker text-destructive">Acute care · independent collection</p>
            <h2 id="emergency-medicine-heading" className="mt-1 font-serif text-3xl text-foreground md:text-4xl">Emergency Medicine</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">A separate home for time-sensitive pathophysiology, resuscitation concepts, trauma, toxicology and emergency imaging. Original lesson addresses and animations are preserved.</p>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {EMERGENCY_RESOURCES.map(resource => <ResourceCard key={resource.path} resource={resource} emergency />)}
        </div>
      </section>

      <section aria-labelledby="pain-regional-heading" className="container-blog scroll-mt-28 border-t border-border py-10 md:py-12">
        <div className="flex items-start gap-4">
          <span className="rounded-lg bg-primary/10 p-3 text-primary"><Syringe className="h-6 w-6" aria-hidden="true" /></span>
          <div>
            <p className="kicker text-primary">Analgesia · nerve blocks · dental</p>
            <h2 id="pain-regional-heading" className="mt-1 font-serif text-3xl text-foreground md:text-4xl">Pain &amp; Regional Anesthesia</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">Three interactive atlases for clinician education: facial blocks, acute pain drugs and oral anesthesia.</p>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {PAIN_RESOURCES.map(resource => <ResourceCard key={resource.path} resource={resource} />)}
        </div>
      </section>

      <section aria-labelledby="clinical-anatomy-disease-heading" className="container-blog scroll-mt-28 border-t border-border py-10 md:py-12">
        <div className="flex items-start gap-4">
          <span className="rounded-lg bg-primary/10 p-3 text-primary"><BookOpen className="h-6 w-6" aria-hidden="true" /></span>
          <div>
            <p className="kicker text-primary">Anatomy · development · longitudinal care</p>
            <h2 id="clinical-anatomy-disease-heading" className="mt-1 font-serif text-3xl text-foreground md:text-4xl">Clinical Anatomy &amp; Disease Atlases</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">Non-emergency anatomy, outpatient disease, genetics, congenital development and foundational physiology resources, organized separately from acute-care lessons.</p>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LONGITUDINAL_RESOURCES.map(resource => <ResourceCard key={resource.path} resource={resource} />)}
        </div>
      </section>
    </div>
  );
}
