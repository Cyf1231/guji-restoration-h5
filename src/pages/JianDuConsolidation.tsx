import { usePrepare } from '../imageReady';
import { useState } from 'react';
import type { Dispatch } from 'react';
import { assets } from '../assets';
import { JianDuLayout } from '../components/JianDuLayout';
import { PrimaryButton } from '../components/Layout';
import { JianDuObservationDialog } from '../components/JianDuObservationDialog';
import { JianDuQuestion } from '../components/JianDuQuestion';
import { JianDuBrush } from '../components/JianDuBrush';
import { isConsolidated } from '../jianDuState';
import type { JianDuAction, JianDuState } from '../jianDuState';
export function JianDuConsolidation({ state, dispatch, onHome, onOverview, onNext }: {
  state: JianDuState; dispatch: Dispatch<JianDuAction>; onHome: () => void; onOverview: () => void; onNext: () => void;
}) {
  const [observing, setObserving] = useState(false), task = state.consolidation, done = isConsolidated(state);
  usePrepare(assets.answerCorrect, assets.answerWrong);
  usePrepare(...(task.started ? [assets.jianDuNormalSimulation, assets.jianDuInfraredSimulation] : []));
  return <JianDuLayout onHome={onHome} onBack={onOverview} backLabel="返回任务总览" pageLabel="简牍修护 / 01">
    <main className="jd-task-page jd-consolidation">
      {!state.observed && <section className="section-heading"><div className="eyebrow">任务 01 · 临时加固</div><h1>01｜修复之前，先保护。</h1>
        <div className="jd-task-lead"><p>这批出土简牍长期处于地下环境中，部分竹木纤维已经严重糟朽。</p><p>简条之间相互粘连，有些甚至轻轻触碰就可能断裂。</p><p>在清理和剥离之前，修护人员需要先判断材料状态，并采取适宜的保护措施。</p></div>
      </section>}
      <div className="jd-step-indicator" aria-label="任务01环节"><span className={!state.observed ? 'is-current' : 'is-done'}>01 观察{state.observed ? ' ✓' : ''}</span><span className={state.observed && task.feedback !== 'correct' ? 'is-current' : task.feedback === 'correct' ? 'is-done' : ''}>02 判断{task.feedback === 'correct' ? ' ✓' : ''}</span><span className={task.started ? done ? 'is-done' : 'is-current' : ''}>03 模拟{done ? ' ✓' : ''}</span></div>
      <div className="jd-work-grid">
        <div className="jd-work-visual">
          {task.started ? <JianDuBrush covered={task.covered} dispatch={dispatch} /> : <figure className="jd-observe-figure"><div className="jd-observe-photo"><img src={assets.jianDuConsolidationSimulation} width="1448" height="1086" alt="糟朽简牍教学素材，点击编号热点观察局部" /><button className="hotspot jd-material-hotspot" style={{ left: '55%', top: '52%' }} aria-label="查看糟朽与粘连局部" onClick={() => setObserving(true)}><span>01</span></button></div><figcaption>点击 01 放大观察 · 用户提供的教学模拟素材</figcaption></figure>}
          {state.observed && !task.started && <button className="jd-text-button" onClick={() => setObserving(true)}>再次观察糟朽与粘连 ↗</button>}
        </div>
        <div className="jd-work-panel">
          {!state.observed ? <section className="jd-observe-invite"><div className="eyebrow">材料状态观察</div><h2>先看清脆弱之处。</h2><p>点击照片上的编号，放大观察简条之间的糟朽与粘连，再开始判断。</p></section>
            : <JianDuQuestion id="jd-consolidation-question" question="面对糟朽严重、触碰易碎的出土简牍，在分层揭取之前，应该优先采取哪种措施？"
              options={['使用经过评估的专用加固溶液进行预加固。', '将简牍直接放在空气中晾干。', '使用普通胶水把所有简条粘在一起。']}
              judgement={task} onSelect={value => dispatch({ type: 'select-consolidation', value })} onConfirm={() => dispatch({ type: 'confirm-consolidation' })}
              error="这种处理可能加剧材料损伤。请考虑怎样在揭取之前提高简牍的稳定性。">
              <p>针对严重糟朽的简牍，修护人员会根据材料状况选择适宜的加固方案。</p>
              <p>在部分真实案例中，修护人员将加固程序前置，通过专用材料改善简牍强度，再逐层揭取，降低操作过程中的断裂风险。</p>
            </JianDuQuestion>}
          {task.feedback === 'correct' && !task.started && <button className="primary-button jd-start-brush" onClick={() => { dispatch({ type: 'start-consolidation' }); requestAnimationFrame(() => { const area = document.querySelector<HTMLElement>('.jd-brush-surface'); area?.focus({ preventScroll: true }); area?.scrollIntoView({ block: 'center' }); }); }}>开始操作<span aria-hidden="true">→</span></button>}
          {task.started && !done && <p className="jd-panel-tip">判断已完成。请在照片的标记区域进行模拟操作，完成后再进入下一项任务。</p>}
          {done && <section className="jd-task-complete" role="status"><div className="eyebrow">任务 01 · 已完成</div><h2>预加固模拟完成</h2><p>临时加固主要是为了改善严重糟朽简牍的稳定性，降低后续揭取时的断裂风险。实际处理方式需要根据文物状态进行专业评估。</p><PrimaryButton onClick={onNext}>进入影像建档</PrimaryButton></section>}
        </div>
      </div>
      <p className="jd-simulation-footer">本环节为数字交互模拟，不代表完整的专业修复流程。</p>
    </main>
    {observing && <JianDuObservationDialog onClose={() => setObserving(false)} onContinue={() => { dispatch({ type: 'observe' }); setObserving(false); if (!state.observed) window.scrollTo(0, 0); }} />}
  </JianDuLayout>;
}
