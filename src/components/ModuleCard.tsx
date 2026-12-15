import type { ReactNode } from 'react';
export function ModuleCard({ id, number, title, subtitle, description, media, button, onEnter, note, children }: {
  id: string; number: string; title: string; subtitle: string; description: string;
  media: ReactNode; button: string; onEnter: () => void; note?: string; children?: ReactNode;
}) {
  return <article className={`module-card module-card-${id}`} aria-labelledby={`module-title-${id}`}>
    <div className="module-card-media">{media}</div>
    <div className="module-card-content"><div className="module-card-number"><span>{number}</span><span>{id === 'silk' ? '待开放' : id === 'paper' ? '纸张文献' : '竹木文献'}</span></div>
      <h2 id={`module-title-${id}`}>{title}</h2><p className="module-card-subtitle">{subtitle}</p><p className="module-card-description">{description}</p>
      <button type="button" className="primary-button module-enter" onClick={onEnter}>{button}<span aria-hidden="true">{id === 'silk' ? '—' : '→'}</span></button>
      <div className="module-card-session">{note && <p>{note}</p>}{children}</div>
    </div>
  </article>;
}
