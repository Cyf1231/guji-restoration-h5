export function ModuleHomeNav({ onHome, moduleName }: { onHome: () => void; moduleName: string }) {
  return <nav className="module-home-nav" aria-label="模块导航"><button type="button" onClick={onHome}>← 返回主界面</button><span>{moduleName}</span></nav>;
}
