import { useEffect } from 'react';

// Hold a bounded working set. Browsers can discard decoded pixels under pressure.
const pending = new Map<string, Promise<HTMLImageElement>>();
export function prepare(src: string) {
  const existing = pending.get(src);
  if (existing) {
    pending.delete(src);
    pending.set(src, existing);
    return existing;
  }
  const image = new Image();
  image.decoding = 'async';
  const ready = new Promise<HTMLImageElement>((resolve, reject) => {
    image.onload = () => decodeImage(image).then(() => resolve(image), reject);
    image.onerror = reject;
    image.src = src;
  });
  pending.set(src, ready);
  if (pending.size > 14) pending.delete(pending.keys().next().value!);
  ready.catch(() => { if (pending.get(src) === ready) pending.delete(src); });
  return ready;
}

export async function decodeImage(image: HTMLImageElement) {
  if (image.decode) {
    try { await image.decode(); return; }
    catch (error) { if (!image.naturalWidth) throw error; }
  }
  if (image.complete && image.naturalWidth) return;
  await new Promise<void>((resolve, reject) => {
    image.addEventListener('load', () => resolve(), { once: true });
    image.addEventListener('error', reject, { once: true });
  });
}

export function usePrepare(...sources: string[]) {
  const key = sources.join('\n');
  useEffect(() => {
    if (key) key.split('\n').forEach(src => { void prepare(src); });
  }, [key]);
}
