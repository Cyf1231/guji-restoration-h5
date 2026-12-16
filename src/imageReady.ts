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

// Follow the displayed element across a WebP -> original source change.
export async function decodeImage(image: HTMLImageElement) {
  if (!image.naturalWidth || !image.complete) {
    await new Promise<void>((resolve, reject) => {
      const finish = () => {
        window.clearTimeout(timer);
        image.removeEventListener('load', finish);
        image.removeEventListener('error', fail);
        if (image.naturalWidth) resolve();
        else reject(new Error('Image unavailable'));
      };
      const fail = () => {
        // The capture handler can already have started the original file.
        if (image.complete && !image.naturalWidth) finish();
      };
      const timer = window.setTimeout(finish, 24000);
      image.addEventListener('load', finish);
      image.addEventListener('error', fail);
      if (image.complete) finish();
    });
  }
  if (!image.decode) return;
  let timer: number | undefined;
  try {
    await Promise.race([image.decode(), new Promise(resolve => { timer = window.setTimeout(resolve, 1500); })]);
  } catch (error) {
    if (!image.naturalWidth) throw error;
  } finally { window.clearTimeout(timer); }
}

export function usePrepare(...sources: string[]) {
  // Avoid joining and splitting multi-megabyte data URLs on every render.
  const keys = sources.map(src => src.slice(-80)).join('|');
  useEffect(() => {
    sources.forEach(src => { void prepare(src); });
  }, [keys]);
}
