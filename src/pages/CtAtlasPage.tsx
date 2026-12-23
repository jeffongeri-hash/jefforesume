import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import CtAtlas from '@/components/CtAtlas';

const PAGES = {
  ct: {
    path: '/ct-atlas',
    title: 'Head and Trunk CT Atlas',
    description: 'Interactive CT anatomy atlas for emergency clinicians: head, chest and trunk scans in three planes beside a 3D model. For teaching, not diagnosis.',
  },
  abdomen: {
    path: '/abdominal-ct-atlas',
    title: 'Abdominal CT Atlas',
    description: 'Interactive abdominal and pelvic CT anatomy atlas for emergency clinicians, with guided reads and credited open-access cases. For teaching, not diagnosis.',
  },
} as const;

export default function CtAtlasPage({ atlas }: { atlas: keyof typeof PAGES }) {
  const page = PAGES[atlas];
  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
      <Helmet>
        <title>{`${page.title} | Jefney Ongeri, PA-C`}</title>
        <meta name="description" content={page.description} />
        {/* Kept out of search results until the supplied content has had clinical/radiologist review. */}
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <Header />
      <main className="min-h-0 flex-1">
        <CtAtlas key={atlas} atlas={atlas} className="!h-full" />
      </main>
    </div>
  );
}
