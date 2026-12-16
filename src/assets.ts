/** All image paths are managed here. Source images are retained under their supplied names. */
import fastImages from './fastImages.json';
import thumbs from './thumbImages.json';
import mobileImages from './mobileImages.json';
// Keep both sides of the scan on the same pixel grid.
const phone = window.innerWidth <= 540;
const images: Record<string,string> = {
  ...fastImages,
  ...(phone && window.innerWidth * window.devicePixelRatio <= 1080 ? mobileImages : {}),
  ...(phone ? thumbs : {}),
};
const asset = (name: string) => {
  const webp = images[name];
  return import.meta.env.BASE_URL + 'assets/' + (webp ? 'fast/' + webp + '?direct=1' : name);
};

export const assets = {
  silkFragments: [0,1,2].map(id=>asset(`silk/fragment-${id}.png`)),
  silkFront: asset('silk/front.png'),
  silkBack: asset('silk/back.png'),
  silkTexture: asset('silk/linen-texture.png'),
  answerCorrect: asset('feedback-correct.png'),
  answerWrong: asset('feedback-wrong.png'),
  answerExpressions: asset('answer-expressions.png'),
  coverDamaged: asset('《长物志》破损封面图.png'),
  interiorDamaged: asset('《长物志》打开后的破损内页图.png'),
  interiorRepaired: asset('《长物志》打开后的修复内页图.png'),
  damageDust: asset('damage-dust.png'),
  damageWormholes: asset('damage-wormholes.png'),
  damageFold: asset('damage-fold.png'),
  damageBinding: asset('damage-binding.png'),
  repairDust: asset('repair-dust.png'),
  repairWormholes: asset('repair-wormholes.png'),
  repairFold: asset('repair-fold.png'),
  repairBinding: asset('repair-binding.png'),
  repairToolsReference: asset('古籍修复工具参考图.png'),
  detailsOriginal: asset('四张病害局部细节图和修复后细节图.jpeg'),
  jianDuSeparation: asset('jian-du/task-03-separation.png'),
  jianDuWashing: asset('jian-du/task-03-washing.png'),
  jianDuCurvedReference: asset('jian-du/task-04-curved-reference.png'),
  jianDuFlatReference: asset('jian-du/task-04-flat-reference.png'),
  jianDuShapeVideo: asset('jian-du/task-04-shape-case.mp4'),
  jianDuShapePoster: asset('jian-du/task-04-video-poster.png'),
  jianDuConsolidationSimulation: asset('jian-du/task-01-consolidation.png'),
  jianDuNormalSimulation: asset('jian-du/task-02-normal.png'),
  jianDuInfraredSimulation: asset('jian-du/task-02-infrared-simulation.png'),
  jianDuWritingImage: asset('jian-du/02影响建档 红外扫描.jpg'),
  jianDuImagingScreen: asset('jian-du/02影响建档 红外扫描1.jpg'),
  jianDuFragileBundle: asset('jian-du/01临时加固 原始状态.jpg'),
} as const;

// Bypass the previous worker's WebP cache. On failure use the supplied source
// once, including SVG image layers. Never change the layout or mask geometry.
export function watchImages(root: HTMLElement) {
  const originals = new Map(Object.keys(images).map(name => [asset(name), import.meta.env.BASE_URL + 'assets/' + name]));
  const failed = new Set<string>();
  function fallback(node: Element) {
    const attr = node instanceof HTMLImageElement ? 'src' : 'href';
    const src = node.getAttribute(attr) || '';
    const original = originals.get(src);
    if (!original) return;
    failed.add(src);
    node.setAttribute(attr, original);
  }
  root.addEventListener('error', event => {
    const node = event.target;
    if (node instanceof HTMLImageElement || node instanceof SVGImageElement) fallback(node);
  }, true);
  function watch(node: Element) {
    const src = node.getAttribute('src') || node.getAttribute('href') || '';
    if (!originals.has(src)) return;
    if (failed.has(src)) return fallback(node);
    if (!(node instanceof HTMLImageElement) || node.loading === 'lazy' || node.complete) return;
    const timer = window.setTimeout(() => {
      if (node.isConnected && !node.complete && node.getAttribute('src') === src) fallback(node);
    }, 10000);
    node.addEventListener('load', () => window.clearTimeout(timer), { once: true });
  }
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') watch(record.target as Element);
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches('img,image')) watch(node);
        node.querySelectorAll('img,image').forEach(watch);
      }
    }
  }).observe(root, { childList: true, subtree: true, attributeFilter: ['src', 'href'] });
}
