import type { ReactNode } from 'react';
import { BookMark } from './Layout';
import { ModuleHomeNav } from './ModuleHomeNav';
export function JianDuLayout({ onHome, onBack, children, overview = false, backLabel = '返回简牍导入', pageLabel }: {
  onHome: () => void; onBack?: () => void; children: ReactNode; overview?: boolean; backLabel?: string; pageLabel?: string;
}) {
  return <div className="app-shell jian-du-shell"><ModuleHomeNav onHome={onHome} moduleName="简牍修复" />
    <header className="site-header">{onBack ? <button className="back-button" onClick={onBack}>← <span>{backLabel}</span></button> : <div className="brand"><BookMark /><span>简牍保护修复</span></div>}<span className="page-label">{pageLabel ?? (overview ? '修护任务 / 002' : '修复档案 / 002')}</span></header>
    {children}<footer className="site-footer"><span>古籍修复体验记</span><span>简牍修护体验</span></footer>
  </div>;
}
