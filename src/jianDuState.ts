import { BRUSH_STEPS } from './jianDuBrushPaths';
export type JianDuPage = 'intro' | 'overview' | 'consolidate' | 'imaging';
export type JianDuWorkPage = JianDuPage | 'cleaning' | 'dehydration';
export type Judgement = { selected: number | null; feedback: 'idle' | 'wrong' | 'correct' };
export type JianDuState = {
  cleaning: { step: 'separate' | 'wash'; separate: Judgement; wash: Judgement };
  dehydration: Judgement & { played: boolean };
  observed: boolean;
  consolidation: Judgement & { started: boolean; covered: number[] };
  imaging: Judgement & { started: boolean; scan: number; position: number; saved: boolean };
};
export const initialJianDuState: JianDuState = {
  cleaning: { step: 'separate', separate: { selected: null, feedback: 'idle' }, wash: { selected: null, feedback: 'idle' } },
  dehydration: { selected: null, feedback: 'idle', played: false },
  observed: false,
  consolidation: { selected: null, feedback: 'idle', started: false, covered: [] },
  imaging: { selected: null, feedback: 'idle', started: false, scan: 0, position: 0, saved: false },
};
export const isConsolidated = (state: JianDuState) => state.consolidation.covered.length === BRUSH_STEPS;
export const isCleaned = (state: JianDuState) => state.cleaning.separate.feedback === 'correct' && state.cleaning.wash.feedback === 'correct';
export const completedJianDuTasks = (state: JianDuState) => Number(isConsolidated(state)) + Number(state.imaging.saved) + Number(isCleaned(state)) + Number(state.dehydration.played);
export function accessibleJianDuPage(page: unknown, state: JianDuState): JianDuWorkPage {
  if (page === 'dehydration') return isCleaned(state) ? 'dehydration' : accessibleJianDuPage('cleaning', state);
  if (page === 'cleaning') return state.imaging.saved ? 'cleaning' : accessibleJianDuPage('imaging', state);
  if (page === 'imaging') return isConsolidated(state) ? 'imaging' : 'consolidate';
  return page === 'overview' || page === 'consolidate' ? page : 'intro';
}
export type JianDuAction =
  | { type: 'select-cleaning' | 'select-dehydration'; value: number }
  | { type: 'confirm-cleaning' | 'next-cleaning' | 'confirm-dehydration' | 'finish-dehydration' }
  | { type: 'observe' | 'confirm-consolidation' | 'start-consolidation' | 'confirm-imaging' | 'start-imaging' | 'save-imaging' | 'reset' }
  | { type: 'select-consolidation' | 'select-imaging'; value: number }
  | { type: 'cover'; cells: number[] }
  | { type: 'scan'; value: number; continuous?: boolean };
export function jianDuReducer(state: JianDuState, action: JianDuAction): JianDuState {
  switch (action.type) {
    case 'reset': return initialJianDuState;
    case 'observe': return state.observed ? state : { ...state, observed: true };
    case 'select-consolidation':
      if (!state.observed || state.consolidation.feedback === 'correct' || ![0, 1, 2].includes(action.value)) return state;
      return { ...state, consolidation: { ...state.consolidation, selected: action.value, feedback: 'idle' } };
    case 'confirm-consolidation':
      if (!state.observed || state.consolidation.selected === null || state.consolidation.feedback === 'correct') return state;
      return { ...state, consolidation: { ...state.consolidation, feedback: state.consolidation.selected === 0 ? 'correct' : 'wrong' } };
    case 'start-consolidation':
      if (state.consolidation.feedback !== 'correct') return state;
      return { ...state, consolidation: { ...state.consolidation, started: true } };
    case 'cover': {
      if (!state.consolidation.started || isConsolidated(state)) return state;
      const covered = [...new Set([...state.consolidation.covered, ...action.cells.filter(n => Number.isInteger(n) && n >= 0 && n < BRUSH_STEPS)])];
      return covered.length === state.consolidation.covered.length ? state : { ...state, consolidation: { ...state.consolidation, covered } };
    }
    case 'select-imaging':
      if (!isConsolidated(state) || state.imaging.feedback === 'correct' || ![0, 1, 2].includes(action.value)) return state;
      return { ...state, imaging: { ...state.imaging, selected: action.value, feedback: 'idle' } };
    case 'confirm-imaging':
      if (!isConsolidated(state) || state.imaging.selected === null || state.imaging.feedback === 'correct') return state;
      return { ...state, imaging: { ...state.imaging, feedback: state.imaging.selected === 0 ? 'correct' : 'wrong' } };
    case 'start-imaging':
      if (!isConsolidated(state) || state.imaging.feedback !== 'correct') return state;
      return { ...state, imaging: { ...state.imaging, started: true } };
    case 'scan': {
      if (!state.imaging.started || !Number.isFinite(action.value)) return state;
      const scan = Math.max(0, Math.min(100, Math.round(action.value)));
      // Large track clicks cannot replace the continuous left-to-right scan.
      if (!action.continuous && Math.abs(scan - state.imaging.position) > 12) return state;
      return scan === state.imaging.position ? state : { ...state, imaging: { ...state.imaging, position: scan, scan: Math.max(state.imaging.scan, scan) } };
    }
    case 'save-imaging':
      if (!state.imaging.started || state.imaging.scan !== 100 || state.imaging.saved) return state;
      return { ...state, imaging: { ...state.imaging, saved: true } };
    case 'select-cleaning': {
      const step = state.cleaning.step, task = state.cleaning[step];
      if (!state.imaging.saved || task.feedback === 'correct' || ![0, 1, 2].includes(action.value)) return state;
      return { ...state, cleaning: { ...state.cleaning, [step]: { selected: action.value, feedback: 'idle' } } };
    }
    case 'confirm-cleaning': {
      const step = state.cleaning.step, task = state.cleaning[step];
      if (!state.imaging.saved || task.selected === null || task.feedback === 'correct') return state;
      return { ...state, cleaning: { ...state.cleaning, [step]: { ...task, feedback: task.selected === 0 ? 'correct' : 'wrong' } } };
    }
    case 'next-cleaning':
      return state.cleaning.separate.feedback === 'correct' ? { ...state, cleaning: { ...state.cleaning, step: 'wash' } } : state;
    case 'select-dehydration':
      if (!isCleaned(state) || state.dehydration.feedback === 'correct' || ![0, 1, 2].includes(action.value)) return state;
      return { ...state, dehydration: { ...state.dehydration, selected: action.value, feedback: 'idle' } };
    case 'confirm-dehydration':
      if (!isCleaned(state) || state.dehydration.selected === null || state.dehydration.feedback === 'correct') return state;
      return { ...state, dehydration: { ...state.dehydration, feedback: state.dehydration.selected === 0 ? 'correct' : 'wrong' } };
    case 'finish-dehydration':
      if (!isCleaned(state) || state.dehydration.feedback !== 'correct' || state.dehydration.played) return state;
      return { ...state, dehydration: { ...state.dehydration, played: true } };
    default: return state;
  }
}
