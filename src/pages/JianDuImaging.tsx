import { usePrepare } from '../imageReady';
import { assets } from '../assets';
import type { Dispatch } from 'react';
import { JianDuLayout } from '../components/JianDuLayout';
import { PrimaryButton } from '../components/Layout';
import { JianDuQuestion } from '../components/JianDuQuestion';
import { JianDuScan } from '../components/JianDuScan';
import type { JianDuAction, JianDuState } from '../jianDuState';
export function JianDuImaging({ state, dispatch, onHome, onOverview, onNext }: {
  state: JianDuState; dispatch: Dispatch<JianDuAction>; onHome: () => void; onOverview: () => void; onNext: () => void;
}) {
  const task = state.imaging;
  usePrepare(...(task.started ? [assets.jianDuSeparation] : []));
  return <JianDuLayout onHome={onHome} onBack={onOverview} backLabel="返回任务总览" pageLabel="简牍修护 / 02">
    <main className="jd-task-page jd-imaging">
      {!task.started && <section className="section-heading"><div className="eyebrow">任务 02 · 影像建档</div><h1>02｜留下文字的第一份记录。</h1>
        <div className="jd-task-lead"><p>分阶段记录简牍的形态、位置与墨迹，为后续清理和释读留下依据。</p></div>
      </section>}
      <div className="jd-step-indicator" aria-label="任务02环节"><span className={task.feedback !== 'correct' ? 'is-current' : 'is-done'}>01 判断{task.feedback === 'correct' ? ' ✓' : ''}</span><span className={task.started ? task.scan === 100 ? 'is-done' : 'is-current' : ''}>02 采集{task.scan === 100 ? ' ✓' : ''}</span><span className={task.saved ? 'is-done' : task.scan === 100 ? 'is-current' : ''}>03 记录{task.saved ? ' ✓' : ''}</span></div>
      <div className="jd-work-grid">
        <div className="jd-work-visual"><JianDuScan scan={task.scan} position={task.position} active={task.started} saved={task.saved} dispatch={dispatch} /></div>
        <div className="jd-work-panel">
          {!task.started && <JianDuQuestion id="jd-imaging-question" question="面对数量庞大、文字难以辨认的简牍，应该怎样留存重要信息？"
            options={['结合编号、正射影像记录和红外成像等方式，分阶段采集资料。', '用毛刷反复擦拭，直到文字足够清晰。', '等所有修复工作结束后，再统一记录。']}
            judgement={task} onSelect={value => dispatch({ type: 'select-imaging', value })} onConfirm={() => dispatch({ type: 'confirm-imaging' })}
            error="请先考虑如何分阶段保存简牍的形态与文字信息。">
            <p>编号能对应每条简牍，正射影像记录位置关系，红外成像有时能让淡墨更清晰。</p>
          </JianDuQuestion>}
          {task.feedback === 'correct' && !task.started && <button className="primary-button jd-start-scan" onClick={() => { dispatch({ type: 'start-imaging' }); requestAnimationFrame(() => { document.querySelector<HTMLElement>('.jd-scan')?.scrollIntoView({ block: 'nearest' }); document.querySelector<HTMLElement>('.jd-scan .comparison-slider')?.focus({ preventScroll: true }); }); }}>开始模拟扫描<span aria-hidden="true">→</span></button>}
          {task.started && !task.saved && <section className="jd-save-panel">
            {task.scan === 100 && <div role="status"><h2>模拟影像采集完成</h2>
              <p>红外成像有时能增强墨迹与底材的反差，帮助辨认文字。</p></div>}
            <button className="primary-button jd-save-imaging" disabled={task.scan < 100} onClick={() => dispatch({ type: 'save-imaging' })}>保存数字档案<span aria-hidden="true">→</span></button>
          </section>}
          {task.saved && <section className="jd-digital-record" aria-labelledby="jd-record-title">
            <div className="eyebrow">模拟数字档案 / 已完成</div><h2 id="jd-record-title">简牍数字影像记录</h2>
            <dl><div><dt>记录内容</dt><dd>普通影像与红外增强模拟影像</dd></div><div><dt>采集状态</dt><dd>已完成</dd></div></dl>
            <PrimaryButton onClick={onNext}>进入下一项修护任务</PrimaryButton>
          </section>}
        </div>
      </div>
      <p className="jd-simulation-footer">影像仅作教学模拟，不代表真实红外检测结果，未生成或补全文字。</p>
    </main>
  </JianDuLayout>;
}
