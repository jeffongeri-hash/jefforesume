import { Link } from 'react-router-dom';

export type AtlasCrossLink = { title: string; path: string; description?: string; label?: string };

export default function AtlasCrossLinks({
  kind,
  links,
  title,
}: {
  kind: 'emergency' | 'longitudinal';
  links: AtlasCrossLink[];
  title?: string;
}) {
  const label = kind === 'emergency' ? 'Related emergency lesson' : 'Related longitudinal atlas';
  return (
    <nav aria-label={title ?? label} className="rounded-xl border border-border bg-card p-4">
      <h2 className="font-journal text-xl">{title ?? (kind === 'emergency' ? 'Related emergency learning' : 'Related longitudinal learning')}</h2>
      <p className="mt-1 text-xs text-muted-foreground">Cross-links open the original resource; they do not duplicate it in this atlas.</p>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {links.map(link => (
          <li key={link.path} className="rounded-lg border border-border bg-background p-3">
            <p className={`text-[11px] font-semibold uppercase tracking-wide ${kind === 'emergency' ? 'text-destructive' : 'text-primary'}`}>{link.label ?? label}</p>
            <Link to={link.path} className="mt-1 inline-block text-sm font-semibold underline decoration-border underline-offset-4 hover:text-primary">{link.title} →</Link>
            {link.description && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{link.description}</p>}
          </li>
        ))}
      </ul>
    </nav>
  );
}
