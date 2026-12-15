import { assets } from './assets';
import { damages } from './damages';

/** Clip geometry is normalized to the whole book (0..1), never to the viewport. */
export const repairSteps = [
  {
    ...damages[0], repairedImage: assets.repairDust,
    question: '书页表面附着了一层浮尘。经过初步评估，确认适合进行表面清洁，你会选择什么？',
    options: ['柔软毛刷', '湿纸巾', '橡皮擦'], answer: 0,
    error: '这种方式可能损伤脆弱纸张，请再试试。',
    explanation: '在适宜条件下，柔软刷具可以用于轻柔清除表面浮尘。古籍纸张脆弱，清洁时需要控制力度，避免新的损伤。',
    summary: '表面浮尘已清理', effect: '纸张原有的色泽与历史痕迹得以保留。',
    maskPath: 'M .025 .025 H .205 V .12 H .105 V .40 H .025 Z',
    holes: [],
  },
  {
    ...damages[1], repairedImage: assets.repairWormholes,
    question: '书页出现了虫蛀孔洞。想要加固破损处，哪一种材料更合适？',
    options: ['透明胶带', '与原纸相适配的修补纸', '普通复印纸'], answer: 1,
    error: '材料不合适，可能影响书页结构和后续保存。请再试试。',
    explanation: '修补材料需要尽量与原纸的纤维、厚度和质地相匹配。适配的修补纸能帮助加固孔洞，减少对原书页的影响。',
    summary: '虫蛀孔洞已修补', effect: '孔洞得到加固，文字结构更加稳定。',
    maskPath: 'M .025 .40 H .127 V 1 H .025 Z',
    holes: [
      [.22,.117,.015,.023], [.205,.46,.023,.023], [.183,.564,.025,.028],
      [.196,.622,.016,.019], [.216,.642,.012,.018], [.199,.73,.023,.026],
      [.156,.901,.022,.027], [.176,.926,.015,.018], [.186,.95,.014,.018],
      [.20,.983,.018,.016], [.453,.638,.015,.020],
    ],
  },
  {
    ...damages[2], repairedImage: assets.repairFold,
    question: '书页折缝处出现裂口。经过评估，需要进行加固处理，你会选择什么？',
    options: ['透明胶带', '订书钉', '适配的溜口纸'], answer: 2,
    error: '这种处理方式不适合当前部位，请再判断一次。',
    explanation: '折缝处的损伤会影响书页稳定性。使用适当的溜口纸进行加固，可以让折缝更牢固，也更便于后续翻阅。',
    summary: '折缝已加固', effect: '书口结构更稳定。',
    maskPath: 'M .489 .04 H .525 L .546 1 H .475 L .478 .78 L .483 .40 Z',
    holes: [],
  },
  {
    ...damages[3], repairedImage: assets.repairBinding,
    question: '原装订线已经松弛或断裂。处理这一问题时，更合适的做法是什么？',
    options: ['直接用订书钉固定', '根据原有装订方式重新整理针线', '用透明胶带整体缠住书册'], answer: 1,
    error: '这样处理会破坏原有结构，请再试试。',
    explanation: '装订修复不仅要考虑牢固，还要尊重原有书册结构。根据原有装订方式重新整理针线，才能让书页连接更稳定。',
    summary: '装订已整理', effect: '整体结构得到恢复。',
    maskPath: 'M .895 .035 H .985 L .995 1 H .895 Z',
    holes: [],
  },
] as const;

export interface RepairState {
  step: number;
  completed: number;
  selected: number | null;
  feedback: 'idle' | 'wrong' | 'correct';
}
export type RepairAction = { type: 'select'; option: number } | { type: 'confirm' | 'next' | 'reset' };
export const initialRepairState: RepairState = { step: 0, completed: 0, selected: null, feedback: 'idle' };

export function repairReducer(state: RepairState, action: RepairAction): RepairState {
  if (action.type === 'reset') return initialRepairState;
  if (action.type === 'select') {
    if (state.feedback === 'correct' || action.option < 0 || action.option > 2) return state;
    return { ...state, selected: action.option, feedback: 'idle' };
  }
  if (action.type === 'confirm') {
    if (state.selected === null || state.feedback === 'correct') return state;
    if (state.selected !== repairSteps[state.step].answer) return { ...state, feedback: 'wrong' };
    return { ...state, completed: state.step + 1, feedback: 'correct' };
  }
  if (state.feedback !== 'correct' || state.step >= repairSteps.length - 1) return state;
  return { step: state.step + 1, completed: state.completed, selected: null, feedback: 'idle' };
}
