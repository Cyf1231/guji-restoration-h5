import { usePrepare } from '../imageReady';
import { useState } from 'react';
import { assets } from '../assets';
import { damages, type Damage } from '../damages';
import { DamageDialog } from '../components/DamageDialog';
import { PrimaryButton } from '../components/Layout';

const leaders = [
  { desktop: '128,94 70,94 -20,94', mobile: '128,94 128,-47 50,-47' },
  { desktop: '183,564 90,490 -20,490', mobile: '183,564 100,910 100,1070' },
  { desktop: '503,619 545,730 580,730', mobile: '503,619 560,970 620,1070' },
  { desktop: '935,618 980,650 1020,650', mobile: '935,618 980,200 950,-47' },
];

export function Observation({ visited, onVisit, onRepair }: { visited: Set<string>; onVisit: (id: string) => void; onRepair: () => void }) {
  usePrepare(...damages.map(d => d.image));
  usePrepare(...(visited.size > 0 ? [assets.interiorRepaired, assets.repairDust, assets.answerCorrect, assets.answerWrong] : []));
  const [active, setActive] = useState<Damage | null>(null);
  const complete = visited.size === damages.length;
  return <main className="observation-main book-centered-observation">
    <div className="section-heading observation-heading"><div><div className="eyebrow">观察书页 / 03</div><h1>先观察，再修复。</h1><p>点击书页上的标记，查看你发现的问题。</p></div><div className="observation-tag"><span className="status-dot" /> 修复前 · 待检查</div></div>
    <section className="book-view" aria-label="古籍病害观察区">
      <div className="observation-stage"><div className="hotspot-image">
        <img src={assets.interiorDamaged} width="1445" height="1089" alt="《长物志》打开后的完整破损内页，左页有积尘和虫洞，中缝开裂，右侧装订松脱" />
        <svg className="observation-leaders" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">{leaders.map((l,i) => <g key={i}><polyline className="leader-desktop" points={l.desktop} /><polyline className="leader-mobile" points={l.mobile} /></g>)}</svg>
        {damages.map(d => <button key={d.id} className={`hotspot ${visited.has(d.id) ? 'is-visited' : ''}`} style={{ left: `${d.x}%`, top: `${d.y}%` }} aria-label={`${d.number} ${d.title}${visited.has(d.id) ? '，已检查' : '，未检查'}`} aria-haspopup="dialog" onClick={() => setActive(d)}><span>{d.number}</span></button>)}
        {damages.map(d => <span key={d.id} className={`observation-label label-${d.id} ${visited.has(d.id) ? 'is-checked' : ''}`} aria-hidden="true">{d.title}</span>)}
      </div></div>
      <div className="inspection-progress" aria-live="polite"><span>已检查 <strong>{visited.size} / 4</strong> 处病害</span><div className="progress-track" role="progressbar" aria-label="病害检查进度" aria-valuemin={0} aria-valuemax={4} aria-valuenow={visited.size}><span style={{ width: `${visited.size * 25}%` }} /></div></div>
    </section>
    {complete && <section className="completion" aria-labelledby="completion-title"><div className="completion-icon" aria-hidden="true">✓</div><div className="completion-text"><div className="eyebrow">观察记录已完成</div><h2 id="completion-title">病害检查完成</h2><p>你已经找到了这本古籍需要关注的四处问题。</p><p>下一步，我们将根据不同的损伤，选择合适的工具与处理方法。</p></div><div className="completion-action"><PrimaryButton onClick={onRepair}>开始修复</PrimaryButton></div></section>}
    {active && <DamageDialog key={active.id} damage={active} onReady={() => onVisit(active.id)} onClose={() => setActive(null)} />}
  </main>;
}
