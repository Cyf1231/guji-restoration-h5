import { decodeImage } from '../imageReady';
import { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react';
import { assets } from '../assets';

type ImageSource = { src: string; width: number; height: number; alt: string };
type ComparisonOptions = {
  leftImage: ImageSource; rightImage: ImageSource; leftLabel: string; rightLabel: string;
  title: string; hint: string; ariaLabel: string; value: number; onChange: (value: number) => void;
  disabled?: boolean; handleOnly?: boolean; showControls?: boolean; showDivider?: boolean; hideEmptyLabels?: boolean;
};
/** Default rendering and behavior preserve the approved P5; task02 supplies its own pair and labels. */
export function ComparisonSlider({ comparison }: { comparison?: ComparisonOptions } = {}) {
  const [localSplit, setLocalSplit] = useState(50);
  const bounds = useRef<DOMRect | null>(null);
  const pointerId = useRef<number | null>(null);
  const slider = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const disabled = comparison?.disabled || !ready;
  useEffect(() => {
    let cancelled = false;
    const images = Array.from(slider.current!.querySelectorAll('img'));
    async function enable() {
      await Promise.all(images.map(async image => {
        try { await decodeImage(image); }
        catch {
          if (cancelled) return;
          image.src = image.src;
          await decodeImage(image);
        }
      }));
      if (!cancelled) setReady(true);
    }
    const retry = () => {
      void enable().catch(() => {
        if (!cancelled) window.addEventListener('online', retry, { once: true });
      });
    };
    retry();
    return () => { cancelled = true; window.removeEventListener('online', retry); };
  }, []);
  const split = comparison?.value ?? localSplit;
  const setSplit = (next: number) => { const value = Math.max(0, Math.min(100, next)); if (comparison) Math.round(value) !== comparison.value && comparison.onChange(Math.round(value)); else setLocalSplit(value); };
  const setFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = bounds.current ?? event.currentTarget.getBoundingClientRect();
    setSplit((event.clientX - rect.left) / rect.width * 100);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const increment = event.shiftKey ? 10 : 1;
    const change = ({ ArrowLeft: -increment, ArrowDown: -increment, ArrowRight: increment, ArrowUp: increment } as Record<string, number>)[event.key];
    if (change !== undefined) { event.preventDefault(); setSplit(split + change); }
    else if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); setSplit(event.key === 'Home' ? 0 : 100); }
  };
  const left = comparison?.leftImage ?? { src: assets.interiorDamaged, width: 1445, height: 1089, alt: '《长物志》修复前完整内页' };
  const right = comparison?.rightImage ?? { src: assets.interiorRepaired, width: 1445, height: 1088, alt: '《长物志》修复后完整内页' };
  const leftLabel = comparison?.leftLabel ?? '修复前', rightLabel = comparison?.rightLabel ?? '修复后';
  return <section className="comparison-section" aria-label={comparison?.ariaLabel ?? '古籍修复前后对比'}>
    <div className="figure-toolbar"><span>{comparison?.title ?? '《长物志》 · 整体对比'}</span><span>{comparison?.hint ?? '左右拖动，查看修复前后的变化'}</span></div>
    <div ref={slider} className="comparison-slider" role="slider" tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} aria-label={comparison?.ariaLabel ?? '修复前后对比分割线'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(split)} aria-valuetext={`${leftLabel}显示 ${Math.round(split)}%，${rightLabel}显示 ${Math.round(100 - split)}%`} aria-orientation="horizontal" style={comparison ? { aspectRatio: `${right.width}/${right.height}` } : undefined}
      onKeyDown={onKeyDown} onPointerDown={event => {
        if (disabled || event.button !== 0 || pointerId.current !== null) return;
        const r = event.currentTarget.getBoundingClientRect(), target = (event.clientX - r.left) / r.width * 100;
        if (comparison?.handleOnly && (!event.isPrimary || Math.abs(target - split) > Math.max(6, 24 / r.width * 100))) return;
        bounds.current = r; pointerId.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.focus({ preventScroll: true });
        if (!comparison?.handleOnly) setFromPointer(event);
      }}
      onPointerMove={event => { if (!disabled && pointerId.current === event.pointerId) setFromPointer(event); }}
      onPointerUp={() => { pointerId.current = null; }} onPointerCancel={() => { pointerId.current = null; }} onLostPointerCapture={() => { pointerId.current = null; }}>
      <img className="comparison-repaired" src={right.src} width={right.width} height={right.height} alt={right.alt} draggable={false} />
      <div className="comparison-before" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}><img src={left.src} width={left.width} height={left.height} alt={left.alt} draggable={false} /></div>
      {(!comparison?.hideEmptyLabels || split > 0) && <span className="comparison-label before-label">{leftLabel}</span>}
      {(!comparison?.hideEmptyLabels || split < 100) && <span className="comparison-label after-label">{rightLabel}</span>}
      {comparison?.showDivider !== false && <span className="comparison-divider" style={{ left: `${split}%` }} aria-hidden="true"><span>‹<i />›</span></span>}
    </div>
    {comparison?.showControls !== false && <div className="comparison-controls"><button type="button" disabled={disabled} onClick={() => setSplit(100)}>只看{leftLabel}</button><span>{Math.round(split)}% <span aria-hidden="true"> / </span> {Math.round(100 - split)}%</span><button type="button" disabled={disabled} onClick={() => setSplit(0)}>只看{rightLabel}</button></div>}
    <p className="microcopy comparison-keyboard-tip">也可聚焦对比图后，用方向键调整；Home / End 查看完整单图。</p>
  </section>;
}
