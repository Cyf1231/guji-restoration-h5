import type { ReactNode } from 'react';
import { ModuleHomeNav } from './ModuleHomeNav';

export function BookMark() {
  return <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M5 4h12v20H5zm12 0h6v20h-6M8 9h5m-5 4h5" stroke="currentColor" strokeWidth="1.25" /><path d="M3 8h2m-2 5h2m-2 5h2" stroke="currentColor" /></svg>;
}

export function Layout({ page, onBack, onHome, children }: { page: 1 | 2 | 3 | 4 | 5; onBack: () => void; onHome: () => void; children: ReactNode }) {
  return <div className={`app-shell paper-session page-${page}`}>
    <div className="paper-nav">
    <ModuleHomeNav onHome={onHome} moduleName="纸质古籍修复" />
    <header className="site-header">
      {page === 1 ? <div className="brand"><BookMark /><span>古籍修复工作室</span></div> : <button className="back-button" onClick={onBack}>← <span>{['', '', '返回封面', '返回任务', '返回观察', '返回修复'][page]}</span></button>}
      <div className="page-label">{['', '数字古籍保护互动体验', '任务档案 / 001', '病害观察 / 03', '修复工作台 / 04', '修复结果 / 05'][page]}</div>
    </header></div>
    {children}
    <footer className="site-footer"><span>古籍修复体验记</span><span className="footer-step">{String(page).padStart(2, '0')} <span className="footer-rule" /> 05</span></footer>
  </div>;
}

export function PrimaryButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button className="primary-button" onClick={onClick}>{children}<span aria-hidden="true">→</span></button>;
}
