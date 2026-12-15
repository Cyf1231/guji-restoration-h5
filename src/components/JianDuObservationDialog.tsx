import { useEffect, useRef } from 'react';
import { assets } from '../assets';
export function JianDuObservationDialog({ onClose, onContinue }: { onClose: () => void; onContinue: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!, previousFocus = document.activeElement as HTMLElement | null, scrollY = window.scrollY;
    const previous = { overflow: document.body.style.overflow, position: document.body.style.position, top: document.body.style.top, width: document.body.style.width };
    document.body.style.overflow = 'hidden'; document.body.style.position = 'fixed'; document.body.style.top = `-${scrollY}px`; document.body.style.width = '100%';
    el.showModal();
    return () => { el.close(); Object.assign(document.body.style, previous); window.scrollTo(0, scrollY); previousFocus?.focus({ preventScroll: true }); };
  }, []);
  return <dialog ref={dialog} className="damage-dialog jd-observation-dialog" aria-labelledby="jd-observation-title" aria-describedby="jd-observation-description"
    onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose();
    }}>
    <div className="dialog-content"><div className="dialog-top"><span className="eyebrow">简牍材料观察 / 01</span><button className="close-button" aria-label="关闭简牍观察" onClick={onClose} autoFocus>×</button></div>
      <h2 id="jd-observation-title">糟朽与粘连</h2>
      <figure><div className="jd-observation-crop"><img src={assets.jianDuConsolidationSimulation} alt="用户提供的糟朽简牍教学素材局部放大" /></div><figcaption>原图局部放大 · 用户提供的教学模拟素材</figcaption></figure>
      <p id="jd-observation-description">简牍纤维严重受损，简条之间相互粘连。直接揭取可能造成新的断裂与残缺。</p>
      <button className="dialog-continue jd-begin-judgement" onClick={onContinue}>开始判断<span aria-hidden="true">→</span></button>
    </div>
  </dialog>;
}
