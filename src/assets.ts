/** All image paths are managed here. Source images are retained under their supplied names. */
import fast from './fastImages.json';
import mobile from './mobileImages.json';
import thumbs from './thumbImages.json';
declare const __COVER__: string;
const images: Record<string,string> = { ...fast, ...(window.innerWidth <= 540 ? {...mobile,...thumbs} : {}) };
const base = import.meta.env.BASE_URL + 'assets/';
const direct = (file: string) => base + 'fast/' + file + '?view=2';
const asset = (name: string) => name === 'silk/fragment-1.png' ? __COVER__
  : images[name] ? direct(images[name]) : base + name;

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

// Keep the full-resolution book pair aligned across HTML and SVG layers.
export function watchImages(root: HTMLElement) {
  const alternatives = new Map(Object.keys(images).map(name => [asset(name),base + name]));
  for (const [src, file] of [[assets.interiorDamaged, '27cc2a1df92d415a.webp'], [assets.interiorRepaired, 'cc1d8c7df51c7144.webp']]) {
    alternatives.set(direct(file), alternatives.get(src)!);
    alternatives.set(src, direct(file));
  }
  const failed = new Set<string>();
  function retry(node: Element) {
    const attr = node instanceof HTMLImageElement ? 'src' : 'href';
    let url = node.getAttribute(attr) || '';
    if (!alternatives.has(url)) return;
    failed.add(url);
    while (failed.has(url) && alternatives.has(url)) url = alternatives.get(url)!;
    node.setAttribute(attr, url);
  }
  root.addEventListener('error', event => {
    const node = event.target;
    if (node instanceof HTMLImageElement || node instanceof SVGImageElement) retry(node);
  }, true);
  function watch(node: Element) {
    const url = node.getAttribute('src') || node.getAttribute('href') || '';
    if (!alternatives.has(url)) return;
    if (failed.has(url)) return retry(node);
    if (!(node instanceof HTMLImageElement) || node.complete || node.loading === 'lazy') return;
    const timer = window.setTimeout(() => {
      if (node.isConnected && !node.complete && node.getAttribute('src') === url) retry(node);
    }, 8000);
    node.addEventListener('load', () => window.clearTimeout(timer), {once:true});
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
  }).observe(root, { childList:true, subtree:true, attributeFilter:['src','href'] });
}
