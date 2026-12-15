import { useEffect, useReducer, useRef, useState } from 'react';
import { Layout } from './components/Layout';
import { Cover } from './pages/Cover';
import { Assignment } from './pages/Assignment';
import { Observation } from './pages/Observation';
import { RepairChallenge } from './pages/RepairChallenge';
import { RepairResult } from './pages/RepairResult';
import { ModuleHub } from './pages/ModuleHub';
import { SilkPuzzle } from './pages/SilkPuzzle';
import { JianDuEntry } from './pages/JianDuEntry';
import { JianDuOverview } from './pages/JianDuOverview';
import { JianDuConsolidation } from './pages/JianDuConsolidation';
import { JianDuImaging } from './pages/JianDuImaging';
import { JianDuCleaning } from './pages/JianDuCleaning';
import { JianDuDehydration } from './pages/JianDuDehydration';
import { initialRepairState, repairReducer } from './repairs';
import { accessibleJianDuPage, completedJianDuTasks, initialJianDuState, jianDuReducer } from './jianDuState';
import type { JianDuWorkPage as JianDuPage } from './jianDuState';

type Page = 1 | 2 | 3 | 4 | 5;
type View = 'home' | 'paper' | 'jian-du' | 'silk';
const paperTitles = ['作品封面', '接收古籍任务', '观察病害', '修复挑战', '修复完成'];
const jianDuTitles = { intro: '简牍修护体验', overview: '简牍修护任务总览', consolidate: '临时加固', imaging: '影像建档', cleaning: '剥离与清洗', dehydration: '脱水定形' };

export default function App() {
  const [view, setView] = useState<View>('home');
  const [jianDuPage, setJianDuPage] = useState<JianDuPage>('intro');
  const [jianDu, dispatchJianDu] = useReducer(jianDuReducer, initialJianDuState);
  // Both modules keep their own session state while changing views.
  const [page, setPage] = useState<Page>(1);
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  const [repair, dispatchRepair] = useReducer(repairReducer, initialRepairState);
  const progress = useRef({ observed: 0, repaired: 0, jianDu: initialJianDuState });
  progress.current = { observed: visited.size, repaired: repair.completed, jianDu };
  useEffect(() => {
    window.history.replaceState({ view: 'home' }, '');
    const onPop = (event: PopStateEvent) => {
      const state = event.state;
      if (state?.view === 'silk') { setView('silk'); return; }
      if (state?.view === 'jian-du') {
        const next = accessibleJianDuPage(state.jianDuPage, progress.current.jianDu);
        if (next !== state.jianDuPage) window.history.replaceState({ ...state, jianDuPage: next }, '');
        setJianDuPage(next); setView('jian-du'); return;
      }
      if (state?.view === 'home' || ![1, 2, 3, 4, 5].includes(state?.h5Page)) { setView('home'); return; }
      let next: Page = state.h5Page;
      if (next === 5 && progress.current.repaired < 4) next = 4;
      if (next === 4 && progress.current.observed < 4) next = 3;
      if (next !== state.h5Page || state.view !== 'paper') window.history.replaceState({ ...state, view: 'paper', h5Page: next }, '');
      setPage(next); setView('paper');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    const title = view === 'home' ? '作品主界面' : view === 'silk' ? '敦煌残卷缀合' : view === 'jian-du' ? jianDuTitles[jianDuPage] : paperTitles[page - 1];
    document.title = `${title} · 古籍修复体验记`;
    window.scrollTo(0, 0);
  }, [view, page, jianDuPage]);

  function switchView(next: 'home' | 'jian-du' | 'silk') {
    if (next === view) return;
    window.history.pushState({ view: next, jianDuPage: next === 'jian-du' ? jianDuPage : undefined, fromView: view, fromPage: view === 'paper' ? page : undefined }, '');
    setView(next);
  }
  function navigateJianDu(requested: JianDuPage) {
    const next = accessibleJianDuPage(requested, jianDu);
    if (view === 'jian-du' && next === jianDuPage) return;
    window.history.pushState({ view: 'jian-du', jianDuPage: next, fromView: view }, '');
    setJianDuPage(next); setView('jian-du');
  }
  function restartJianDu() {
    dispatchJianDu({ type: 'reset' });
    window.history.pushState({ view: 'jian-du', jianDuPage: 'intro', fromView: view }, '');
    setJianDuPage('intro'); setView('jian-du');
  }
  function navigate(next: Page, replace = false) {
    if (next === page && view === 'paper') return;
    if ((next === 4 && visited.size < 4) || (next === 5 && repair.completed < 4)) return;
    const state = { view: 'paper', h5Page: next, fromView: view, fromPage: view === 'paper' ? page : undefined };
    if (replace) window.history.replaceState(state, '');
    else window.history.pushState(state, '');
    setPage(next); setView('paper');
  }
  function paperBack() {
    if (page === 1) { switchView('home'); return; }
    const state = window.history.state;
    if (state?.fromView === 'paper' && state.fromPage === page - 1) window.history.back();
    else navigate((page - 1) as Page, true);
  }
  function restartPaper() { setVisited(new Set()); dispatchRepair({ type: 'reset' }); navigate(1); }
  if (view === 'silk') return <SilkPuzzle onHome={() => switchView('home')} />;
  if (view === 'home') return <ModuleHub onSilk={() => switchView('silk')} jianDuPage={jianDuPage === 'cleaning' || jianDuPage === 'dehydration' ? 'overview' : jianDuPage} jianDuCompleted={completedJianDuTasks(jianDu)} onRestartJianDu={restartJianDu} paperPage={page} observed={visited.size} repaired={repair.completed} onPaper={() => navigate(page)} onRestartPaper={restartPaper} onJianDu={() => { if (jianDuPage === 'cleaning' || jianDuPage === 'dehydration') navigateJianDu('overview'); else switchView('jian-du'); }} />;
  if (view === 'jian-du') {
    const onHome = () => switchView('home'), onOverview = () => navigateJianDu('overview');
    if (jianDuPage === 'intro') return <JianDuEntry onHome={onHome} onEnter={onOverview} />;
    if (jianDuPage === 'overview') return <JianDuOverview state={jianDu} onHome={onHome} onBack={() => navigateJianDu('intro')} onTask={navigateJianDu} />;
    if (jianDuPage === 'consolidate') return <JianDuConsolidation state={jianDu} dispatch={dispatchJianDu} onHome={onHome} onOverview={onOverview} onNext={() => navigateJianDu('imaging')} />;
    if (jianDuPage === 'cleaning') return <JianDuCleaning state={jianDu} dispatch={dispatchJianDu} onHome={onHome} onOverview={onOverview} onNext={() => navigateJianDu('dehydration')} />;
    if (jianDuPage === 'dehydration') return <JianDuDehydration onSilk={() => switchView('silk')} state={jianDu} dispatch={dispatchJianDu} onHome={onHome} onOverview={onOverview} />;
    return <JianDuImaging state={jianDu} dispatch={dispatchJianDu} onHome={onHome} onOverview={onOverview} onNext={() => navigateJianDu('cleaning')} />;
  }
  return <Layout page={page} onBack={paperBack} onHome={() => switchView('home')}>
    {page === 1 && <Cover onStart={() => navigate(2)} />}
    {page === 2 && <Assignment onObserve={() => navigate(3)} />}
    {page === 3 && <Observation visited={visited} onVisit={id => setVisited(previous => new Set(previous).add(id))} onRepair={() => navigate(4)} />}
    {page === 4 && <RepairChallenge state={repair} dispatch={dispatchRepair} onResult={() => navigate(5)} />}
    {page === 5 && <RepairResult onJianDu={() => navigateJianDu('overview')} onReplay={() => { dispatchRepair({ type: 'reset' }); navigate(4, true); }} />}
  </Layout>;
}
