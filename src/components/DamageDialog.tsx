import { useEffect, useRef } from 'react';
import type { Damage } from '../damages';

export function DamageDialog({ damage, onClose }: { damage: Damage; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const previousFocus = document.activeElement as HTMLElement | null;
    const scrollY = window.scrollY;
    const previous = { overflow: document.body.style.overflow, position: document.body.style.position, top: document.body.style.top, width: document.body.style.width };
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    element.showModal();
    return () => {
      element.close();
      Object.assign(document.body.style, previous);
      window.scrollTo(0, scrollY);
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={dialog} className="damage-dialog" aria-labelledby="damage-title" aria-describedby="damage-description"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    <div className="dialog-content">
      <div className="dialog-top"><span className="eyebrow">病害档案 / {damage.number}</span><button className="close-button" aria-label="关闭病害详情" onClick={onClose} autoFocus>×</button></div>
      <h2 id="damage-title">{damage.title}</h2>
      <figure className="detail-figure"><img src={damage.image} alt={`${damage.title}的修复前局部细节`} /><figcaption>《长物志》 · 修复前局部</figcaption></figure>
      <p id="damage-description">{damage.description}</p>
      <button className="dialog-continue" onClick={onClose}>继续观察其他位置 <span aria-hidden="true">↗</span></button>
    </div>
  </dialog>;
}
