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
  return import.meta.env.BASE_URL + 'assets/' + (webp ? 'fast/' + webp : name);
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
