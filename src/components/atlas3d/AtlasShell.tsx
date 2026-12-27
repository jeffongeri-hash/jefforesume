import type { ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { cn } from '@/lib/utils';
import { References, type Reference } from './ui';

export type AtlasTab = { id: string; label: string };

/** Shared frame for the nerve and circulation atlases; the active tab lives in ?view=. */
export default function AtlasShell({ path, title, heading, description, intro, links, tabs, references, referenceNote, children }: {
  path: string; title: string; heading: string; description: string; intro: string; links: { to: string; label: string }[]; tabs: AtlasTab[]; references: Reference[]; referenceNote: string;
  children: (view: string) => ReactNode;
}) {
  const [search, setSearch] = useSearchParams();
  const view = tabs.some((t) => t.id === search.get('view')) ? (search.get('view') as string) : tabs[0].id;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{`${title} | Jefney Ongeri, PA-C`}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`https://jeffongeri.com${path}`} />
      </Helmet>
      <Header />
      <main id="main-content" className="mx-auto w-full max-w-[1400px] px-3 pb-16 pt-24 sm:px-6">
        <header className="mb-4">
          <nav aria-label="Related atlases" className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <Link to="/professional" className="text-muted-foreground hover:text-primary">Professional</Link>
            {links.map((l) => <Link key={l.to} to={l.to} className="text-primary underline-offset-2 hover:underline">{l.label}</Link>)}
          </nav>
          <h1 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">{heading}</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{intro}</p>
        </header>
        <div role="tablist" aria-label={`${heading} sections`} className="-mx-3 mb-4 flex gap-1 overflow-x-auto border-b border-border px-3 sm:mx-0 sm:flex-wrap sm:px-0">
          {tabs.map((tab) => (
            <button key={tab.id} type="button" role="tab" id={`tab-${tab.id}`} aria-selected={view === tab.id} aria-controls="atlas-panel"
              onClick={() => setSearch({ view: tab.id }, { replace: false })}
              className={cn('whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring', view === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground')}>
              {tab.label}
            </button>
          ))}
        </div>
        <div id="atlas-panel" role="tabpanel" aria-labelledby={`tab-${view}`}>{children(view)}</div>
        <div className="mt-8"><References items={references} note={referenceNote} /></div>
      </main>
      <Footer />
    </div>
  );
}
