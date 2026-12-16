import { decodeImage } from '../imageReady';
import { useEffect, useRef } from 'react';
import type { Damage } from '../damages';

export function DamageDialog({ damage, onReady, onClose }: { damage: Damage; onReady: () => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const fallback = useRef<number | undefined>(undefined);
  function dismiss() {
    const element = dialog.current;
    if (!element || fallback.current !== undefined) return;
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return onClose();
    element.classList.add('is-closing');
    // Also release the modal if a browser cancels the exit animation.
    fallback.current = window.setTimeout(onClose, 220);
  }

  useEffect(() => {
    const element = dialog.current!;
    let cancelled = false;
    const previousFocus = document.activeElement as HTMLElement | null;
    let restore: (() => void) | undefined;
    const show = () => {
      if (cancelled) return;
      const scrollY = window.scrollY;
      const { overflow, position, top, width } = document.body.style;
      Object.assign(document.body.style, { overflow: 'hidden', position: 'fixed', top: -scrollY + 'px', width: '100%' });
      restore = () => {
        Object.assign(document.body.style, { overflow, position, top, width });
        window.scrollTo(0, scrollY);
        previousFocus?.focus({ preventScroll: true });
      };
      element.showModal();
      onReady();
    };
    const image = element.querySelector('img')!;
    decodeImage(image).then(show, () => {
      if (cancelled) return;
      image.src = damage.image;
      decodeImage(image).then(show, () => { if (!cancelled) onClose(); });
    });
    return () => {
      cancelled = true;
      window.clearTimeout(fallback.current);
      element.close();
      restore?.();
    };
  }, []);
  return <dialog ref={dialog} className="damage-dialog" aria-labelledby="damage-title" aria-describedby="damage-description"
    onAnimationEnd={event => {
      if (event.target === event.currentTarget && event.animationName === 'detail-out') {
        window.clearTimeout(fallback.current);
        onClose();
      }
    }}
    onCancel={(event) => { event.preventDefault(); dismiss(); }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
    }}>
    <div className="dialog-content">
      <div className="dialog-top"><span className="eyebrow">病害档案 / {damage.number}</span><button className="close-button" aria-label="关闭病害详情" onClick={dismiss} autoFocus>×</button></div>
      <h2 id="damage-title">{damage.title}</h2>
      <figure className="detail-figure"><img src={damage.image} alt={`${damage.title}的修复前局部细节`} /><figcaption>《长物志》 · 修复前局部</figcaption></figure>
      <p id="damage-description">{damage.description}</p>
      <button className="dialog-continue" onClick={dismiss}>继续观察其他位置 <span aria-hidden="true">↗</span></button>
    </div>
  </dialog>;
}
