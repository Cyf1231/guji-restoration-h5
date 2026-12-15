import { useId, useRef, useState } from 'react';
import type { Dispatch, PointerEvent } from 'react';
import { assets } from '../assets';
import { brushPaths, brushPathNumbers, brushSegments, completedBrushPaths, segmentsNear, svgPoint } from '../jianDuBrushPaths';
import type { BrushPoint } from '../jianDuBrushPaths';
import type { JianDuAction } from '../jianDuState';

export function JianDuBrush({ covered, dispatch }: { covered: number[]; dispatch: Dispatch<JianDuAction> }) {
  const gesture = useRef<{ pointer: number; point: BrushPoint; stroke: number | null; pathIndex: number | null } | null>(null);
  const [tool, setTool] = useState<BrushPoint | null>(null);
  const completePaths = completedBrushPaths(covered);
  const done = completePaths.size === brushPaths.length, percent = Math.round(completePaths.size / brushPaths.length * 100);
  const [savedCoverage] = useState(() => [...covered]);
  const traces = useRef<string[]>([]);
  const [strokes, setStrokes] = useState<string[]>([]);
  const uid = useId().replace(/:/g, '');
  function point(event: PointerEvent<HTMLDivElement>): BrushPoint {
    const r = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - r.left) / r.width * 100, y: (event.clientY - r.top) / r.height * 100 };
  }
  function stop(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.pointer !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    gesture.current = null; setTool(null);
  }
  return <div className="jd-brush">
    <div className={'jd-brush-surface' + (done ? ' is-complete' : '')} role="group" tabIndex={0} aria-label="预加固模拟操作区域" aria-describedby="jd-brush-tip"
      onPointerDown={event => {
        if (done || gesture.current || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
        event.preventDefault(); event.currentTarget.focus({ preventScroll: true }); event.currentTarget.setPointerCapture(event.pointerId);
        const p = point(event); gesture.current = { pointer: event.pointerId, point: p, stroke: null, pathIndex: null }; setTool(p);
      }}
      onPointerMove={event => {
        const g = gesture.current; if (!g || g.pointer !== event.pointerId || done) return;
        const next = point(event), distance = Math.hypot(next.x - g.point.x, next.y - g.point.y);
        setTool(next);
        if (distance > .15 && distance <= 14) {
          const ids: number[] = [], samples = Math.ceil(distance * 2);
          let painted = false;
          for (let i = 0; i <= samples; i++) {
            const t = i / samples, p = { x: g.point.x + (next.x - g.point.x) * t, y: g.point.y + (next.y - g.point.y) * t };
            const near = segmentsNear(p).filter(id => !completePaths.has(brushSegments[id].pathIndex));
            if (!near.length) { g.stroke = null; g.pathIndex = null; continue; }
            const pathIndex = brushSegments[near[0]].pathIndex;
            if (g.stroke === null || g.pathIndex !== pathIndex) { g.stroke = traces.current.length; g.pathIndex = pathIndex; traces.current.push(''); }
            traces.current[g.stroke] += svgPoint(p) + ' '; ids.push(...near); painted = true;
          }
          if (painted) setStrokes(traces.current.slice());
          if (ids.some(id => !covered.includes(id))) dispatch({ type: 'cover', cells: ids });
        } else if (distance > 14) { g.stroke = null; g.pathIndex = null; }
        g.point = next;
      }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={() => { gesture.current = null; setTool(null); }}
      onKeyDown={event => {
        if (done || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const next = brushSegments.find(segment => !covered.includes(segment.id));
        if (next) { traces.current.push([next.from, next.to].map(svgPoint).join(' ')); setStrokes(traces.current.slice()); dispatch({ type: 'cover', cells: [next.id] }); setTool(next.center); }
      }}>
      <img src={assets.jianDuConsolidationSimulation} width="1448" height="1086" alt="用户提供的糟朽简牍教学素材，保持原始形态和纤维细节" draggable={false} />
      <svg className="jd-brush-moisture" viewBox="0 0 1448 1086" fill="none" aria-hidden="true">
        <defs>
          <filter id={`${uid}-soft`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.8" /></filter>
          <mask id={`${uid}-wet`} maskUnits="userSpaceOnUse" x="0" y="0" width="1448" height="1086" style={{ maskType: 'alpha' }}>
            <g stroke="white" strokeWidth="38" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${uid}-soft)`}>
              {brushPaths.map((path, i) => completePaths.has(i) && <polyline key={`complete-${i}`} data-wet-path={i} points={path.map(svgPoint).join(' ')} />)}
              {brushSegments.filter(segment => savedCoverage.includes(segment.id) && !completePaths.has(segment.pathIndex)).map(segment => <line key={`saved-${segment.id}`} x1={segment.from.x*14.48} y1={segment.from.y*10.86} x2={segment.to.x*14.48} y2={segment.to.y*10.86} />)}
              {strokes.map((stroke, i) => <polyline className="jd-brush-stroke" key={i} points={stroke} />)}
            </g>
          </mask>
        </defs>
        <rect width="1448" height="1086" fill="#563019" mask={`url(#${uid}-wet)`} />
      </svg>
      <svg className="jd-brush-paths" viewBox="0 0 1448 1086" fill="none" aria-hidden="true">
        {brushPaths.map((path, i) => !completePaths.has(i) && <polyline key={i} data-route={i} className="jd-brush-route" points={path.map(svgPoint).join(' ')} />)}
        {brushPaths.map((path, i) => <text key={i} data-path-label={i} data-complete={completePaths.has(i)} x={path[0].x * 14.48} y={path[0].y * 10.86 - 17} textAnchor="middle">{completePaths.has(i) ? '✓' : brushPathNumbers[i]}</text>)}
      </svg>
      {tool && !done && <svg className="jd-brush-tool" style={{ left: tool.x + '%', top: tool.y + '%' }} viewBox="0 0 44 64" fill="none" aria-hidden="true"><path d="M27 4 16 40" stroke="#f6edd8" strokeWidth="9" strokeLinecap="round"/><path d="M27 4 16 40" stroke="#89704d" strokeWidth="6" strokeLinecap="round"/><path d="m13 38 10 3-7 17-13 3 10-23Z" fill="#ddc598" stroke="#6c5535"/><path d="m11 47-6 12m11-11-6 11m10-10-5 9" stroke="#8b704d"/></svg>}
    </div>
    <div className="jd-operation-caption"><span>模拟操作：完成预加固</span><span>{percent}%</span></div>
    <div className="progress-track" role="progressbar" aria-label="预加固模拟进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: percent + '%' }} /></div>
    <p id="jd-brush-tip" className="jd-operation-tip">沿三条虚线轻轻刷过简牍，完成模拟加固。</p>
    <p className="jd-access-tip">按住并移动，逐段完成路径。键盘可聚焦图像后按方向键逐段操作。</p>
    <p className="jd-source-note">用户提供的教学模拟素材。微弱湿润提示仅为网页效果；本操作不代表所有文物预加固工艺都采用刷涂方式。</p>
  </div>;
}
