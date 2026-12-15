import { assets } from './assets';

export const damages = [
  {
    id: 'dust', number: '01', title: '表面积尘', image: assets.damageDust,
    description: '书页表面附着灰尘与污渍，长期积累会影响纸张韧性，也可能遮蔽文字。',
    // Coordinates checked against the supplied 1445 × 1089 damaged interior.
    x: 12.8, y: 9.4,
  },
  {
    id: 'wormholes', number: '02', title: '虫蛀孔洞', image: assets.damageWormholes,
    description: '纸张出现不规则的虫蛀空洞，严重时会造成文字缺损和结构脆弱。',
    x: 18.3, y: 56.4,
  },
  {
    id: 'fold', number: '03', title: '书口开裂', image: assets.damageFold,
    description: '书页折缝处出现撕裂，可能导致书页分离，影响保存和翻阅。',
    x: 50.3, y: 61.9,
  },
  {
    id: 'binding', number: '04', title: '装订松脱', image: assets.damageBinding,
    description: '原装订线松弛或断裂，书页连接不稳，容易散落，影响整体结构。',
    x: 93.5, y: 61.8,
  },
] as const;

export type Damage = typeof damages[number];
