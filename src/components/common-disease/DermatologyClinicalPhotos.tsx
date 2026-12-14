import { useState } from 'react';
import { ExternalLink, ImageOff } from 'lucide-react';
import { DERMATOLOGY_CLINICAL_PHOTOS, DERMATOLOGY_EXTERNAL_REFERENCES } from '@/data/dermatologyClinicalPhotos';
import type { ClinicalPhoto } from '@/types/dermatologyPhotos';

function PhotoFigure({ photo, index }: { photo: ClinicalPhoto; index: number }) {
  const [failed, setFailed] = useState(false);
  return <figure className="overflow-hidden rounded-xl border border-border bg-card" data-photo-index={index} data-photo-failed={failed}>
    <div className="flex min-h-48 items-center justify-center bg-muted/20">
      {failed ? <div className="flex flex-col items-center gap-3 p-8 text-center text-sm text-muted-foreground"><ImageOff className="h-8 w-8" aria-hidden="true" /><span>The self-hosted photo could not load. The verified source remains available below.</span></div> : <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="max-h-[30rem] w-full object-contain" onError={() => setFailed(true)} />}
    </div>
    <figcaption className="space-y-3 p-4">
      <p className="text-sm leading-relaxed text-foreground">{photo.caption}</p>
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer font-medium text-foreground">Source, license & modifications</summary>
        <div className="mt-2 space-y-1.5 leading-relaxed">
          <p><cite>{photo.sourceTitle}</cite> — {photo.creator}.</p>
          <p><a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{photo.license}</a> · {photo.sourceRevision}.</p>
          <p>{photo.modifications}</p>
          <p><a href={photo.versionUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">Exact Wikimedia Commons source version <ExternalLink className="h-3 w-3" aria-hidden="true" /></a></p>
        </div>
      </details>
    </figcaption>
  </figure>;
}

export default function DermatologyClinicalPhotos({ condition }: { condition: string }) {
  const photos = DERMATOLOGY_CLINICAL_PHOTOS[condition] ?? [];
  const reference = DERMATOLOGY_EXTERNAL_REFERENCES[condition];
  return <section className="mt-8 rounded-2xl border border-border bg-background/60 p-4 sm:p-6" aria-labelledby={`clinical-photos-${condition}`} data-dermatology-photos={condition} data-embedded-count={photos.length}>
    <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Clinical morphology</p><h3 id={`clinical-photos-${condition}`} className="mt-1 font-serif text-2xl text-foreground">Verified clinical photographs</h3></div>
      <p className="max-w-md text-xs leading-relaxed text-muted-foreground">Educational examples, not a diagnostic matcher. Skin tone, site and severity represented are limited by licensed source availability.</p>
    </div>
    <div className="grid gap-5 md:grid-cols-2">{photos.map((photo, index) => <PhotoFigure key={photo.versionUrl} photo={photo} index={index} />)}</div>
    <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">{photos.length} self-hosted, license-verified clinical photographs. External atlases are separate reference links—not embedded images. {reference && <a href={reference.url} target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center gap-1 font-medium text-primary underline underline-offset-2">{reference.label}<ExternalLink className="h-3 w-3" aria-hidden="true" /></a>}</p>
  </section>;
}
