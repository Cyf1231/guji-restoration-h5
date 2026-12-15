import { memo, useId } from 'react';
import { assets } from '../assets';
import { repairSteps } from '../repairs';
import { repairRegions } from '../repairRegions';

/** SVG masks reveal unchanged photo pixels only; no book text is drawn here. */
export const RepairBook = memo(function RepairBook({ completed, step }: { completed: number; step: number }) {
  const uid = useId().replace(/:/g, '');
  return <div className="repair-book-frame refined-repair-book" data-completed={completed}>
    <img className="book-base" src={assets.interiorDamaged} width="1445" height="1089" alt="同一本《长物志》的破损内页，随着修复步骤逐步显现修复后状态" />
    {repairRegions.map((region, i) => <svg className={`repair-photo-region ${i < completed ? 'is-revealed' : ''}`} key={region.id} viewBox="0 0 1445 1089" aria-hidden="true" data-region={region.id}>
      <defs>
        <filter id={`${uid}-edge-${i}`} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="1.8" /></filter>
        <mask id={`${uid}-region-${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1445" height="1089" style={{ maskType: 'luminance' }}>
          <g fill="white" filter={`url(#${uid}-edge-${i})`}><path d={region.path} />{region.holes.map(([cx,cy,rx,ry], n) => <ellipse key={n} cx={cx} cy={cy} rx={rx} ry={ry} />)}</g>
        </mask>
      </defs>
      <g mask={`url(#${uid}-region-${i})`}><image href={assets.interiorRepaired} width="1445" height="1088" preserveAspectRatio="xMinYMin meet" transform={`translate(${region.dx} ${region.dy})`} /></g>
    </svg>)}
    {repairSteps.map((item, i) => <span key={item.id} className={`repair-marker ${i < completed ? 'done' : i === step ? 'current' : ''}`} style={{ left: `${item.x}%`, top: `${item.y}%` }} aria-label={`${item.number} ${item.title}，${i < completed ? '已完成' : i === step ? '进行中' : '待修复'}`}><span>{i < completed ? '✓' : item.number}</span></span>)}
  </div>;
});
