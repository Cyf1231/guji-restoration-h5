import { assets } from '../assets';
import { usePrepare } from '../imageReady';
import { useEffect, useRef, useState, type Dispatch } from 'react';
import { AnswerExpression } from '../components/AnswerExpression';
import { repairSteps, type RepairState, type RepairAction } from '../repairs';
import { RepairBook } from '../components/RepairBook';
import { PrimaryButton } from '../components/Layout';

export function RepairChallenge({ state, dispatch, onResult }: { state: RepairState; dispatch: Dispatch<RepairAction>; onResult: () => void }) {
  const item = repairSteps[state.step];
  usePrepare(assets.interiorDamaged, assets.interiorRepaired, item.image, item.repairedImage,
    assets.answerCorrect, assets.answerWrong);
  const next = repairSteps[state.step + 1];
  usePrepare(...(state.feedback === 'correct' && next ? [next.repairedImage] : []));
  const complete = state.completed === 4;
  const [expression, setExpression] = useState<{ correct: boolean; key: number } | null>(null);
  const expressionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expressionSequence = useRef(0);
  useEffect(() => () => { if (expressionTimer.current !== null) clearTimeout(expressionTimer.current); }, []);
  function confirmAnswer() {
    if (state.selected === null || state.feedback === 'correct') return;
    if (expressionTimer.current !== null) clearTimeout(expressionTimer.current);
    setExpression({ correct: state.selected === item.answer, key: ++expressionSequence.current });
    expressionTimer.current = setTimeout(() => setExpression(null), 1000);
    dispatch({ type: 'confirm' });
  }
  const question = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const query = matchMedia('(max-width: 700px)');
    const update = () => setCompact(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const lastStep = useRef(state.step);
  useEffect(() => {
    if (lastStep.current === state.step) return;
    lastStep.current = state.step;
    if (compact) window.scrollTo(0, 0);
    question.current?.focus({ preventScroll: true });
  }, [state.step, compact]);
  const record = (<div className="repair-record"><div className="eyebrow">修复记录</div><ol className="inspection-list">{repairSteps.map((record, index) => <li className={index < state.completed ? 'checked' : ''} key={record.id} aria-current={index === state.step && !complete ? 'step' : undefined}><span className="item-number">{record.number}</span><span>{record.title}<small>{index < state.completed ? '已完成' : index === state.step ? '进行中' : '待修复'}</small></span><span className="check-sign" aria-hidden="true">{index < state.completed ? '✓' : '—'}</span></li>)}</ol><p className="notes-tip">先判断问题，再选择工具。<br />每一步都只处理一处损伤。</p></div>);
  return <main className="repair-main">
    {expression && <AnswerExpression key={expression.key} correct={expression.correct} />}
    <div className="section-heading observation-heading"><div><div className="eyebrow">修复挑战 / 04</div><h1>开始修复。</h1><p>根据不同的问题，选择合适的工具与处理方式。</p></div><div className="observation-tag"><span className="status-dot" /> {complete ? '四处修复已完成' : '修复进行中'}</div></div>
    <p className="repair-intro">每一步都对应这本书上的一处损伤。请先判断，再动手。</p>
    <div className="repair-grid">
      <section className="repair-book-column" aria-label="逐步修复古籍"><div className="figure-toolbar"><span>{compact ? '《长物志》' : '《长物志》 · 同一册待修古籍'}</span><span>{complete ? '四处问题已处理' : `当前：${item.number} ${item.title}`}</span></div>
        <div className="repair-window"><RepairBook completed={state.completed} step={state.step} /></div>
        <div className="image-caption"><span>仅显现已完成部位的修复后状态。</span><span>简化模拟体验</span></div>
        <div className="inspection-progress" aria-live="polite"><span>修复进度 <strong>{state.completed} / 4</strong></span><div className="progress-track" role="progressbar" aria-label="修复进度" aria-valuemin={0} aria-valuemax={4} aria-valuenow={state.completed}><span style={{ width: `${state.completed * 25}%` }} /></div></div>
        {state.feedback === 'correct' && <section className="repair-local-result" aria-label="当前部位修复前后细节"><div className="local-result-heading"><span className="eyebrow">{item.summary}</span><p>{item.effect}</p></div><div className="repair-local-pair"><figure><img src={item.image} alt={`${item.title}修复前局部`} /><figcaption>修复前局部</figcaption></figure><figure><img src={item.repairedImage} alt={`${item.title}修复后局部`} /><figcaption>修复后局部</figcaption></figure></div></section>}
      </section>
      <aside className="repair-work-panel" ref={question} tabIndex={-1} aria-label="当前修复题目">
        <div className="eyebrow">当前步骤 / {item.number}</div><h2>{item.number} {item.title}</h2>
        <fieldset className="repair-question" disabled={state.feedback === 'correct'}><legend>{item.question}</legend><div className="repair-options">{item.options.map((option, index) => <label className={`repair-option ${state.selected === index ? 'selected' : ''}`} key={option}><input type="radio" name={`repair-${state.step}`} value={index} checked={state.selected === index} onChange={() => dispatch({ type: 'select', option: index })} /><span className="option-letter">{['A', 'B', 'C'][index]}</span><span>{option}</span><span className="option-indicator" aria-hidden="true" /></label>)}</div></fieldset>
        <div className={`repair-feedback ${state.feedback}`} aria-live="polite" aria-atomic="true">{state.feedback === 'wrong' && <p>{item.error}</p>}{state.feedback === 'correct' && <><h3>修复正确</h3><p>{item.explanation}</p></>}</div>
        {state.feedback !== 'correct' ? <button type="button" className="primary-button confirm-repair" disabled={state.selected === null} onClick={confirmAnswer}>确认选择<span aria-hidden="true">→</span></button> : !complete && <button type="button" className="primary-button next-repair" onClick={() => dispatch({ type: 'next' })}>下一步<span aria-hidden="true">→</span></button>}
        {!compact && record}
      </aside>
    </div>
    {complete && <section className="completion repair-completion"><div className="completion-icon" aria-hidden="true">✓</div><div className="completion-text"><div className="eyebrow">修复记录已完成</div><h2>四处问题都已处理。</h2>{!compact && <p>你完成了一次简化的古籍修复模拟。接下来，可以看看这本《长物志》修复前后的整体变化。</p>}</div><div className="completion-action"><PrimaryButton onClick={onResult}>查看修复结果</PrimaryButton></div></section>}
    {compact && <details key={state.step} className="paper-log"><summary>修复记录与操作说明</summary>{complete && <p>你完成了一次简化的古籍修复模拟。接下来，可以看看这本《长物志》修复前后的整体变化。</p>}{record}</details>}
  </main>;
}

