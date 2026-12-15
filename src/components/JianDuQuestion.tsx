import { useEffect, useState } from 'react';
import { AnswerExpression } from './AnswerExpression';
import type { Judgement } from '../jianDuState';
export function JianDuQuestion({ id, question, options, judgement, onSelect, onConfirm, error, children }: {
  id: string; question: string; options: readonly string[]; judgement: Judgement;
  onSelect: (value: number) => void; onConfirm: () => void; error: string; children: React.ReactNode;
}) {
  const correct = judgement.feedback === 'correct';
  const [attempt, setAttempt] = useState(0);
  const [expression, setExpression] = useState<{ correct: boolean; key: number } | null>(null);
  // A new explicit confirmation triggers a sticker, even for the same wrong answer.
  // Selecting another option leaves the current one-second timeout intact.
  useEffect(() => {
    if (!attempt || judgement.feedback === 'idle') return;
    setExpression({ correct: judgement.feedback === 'correct', key: attempt });
    const timer = setTimeout(() => setExpression(null), 1000);
    return () => clearTimeout(timer);
  }, [attempt]);
  function confirmAnswer() {
    if (judgement.selected === null || correct) return;
    onConfirm();
    setAttempt(previous => previous + 1);
  }
  return <section className="jd-question" aria-labelledby={id}>
    {expression && <AnswerExpression key={expression.key} correct={expression.correct} />}
    <div className="eyebrow">先判断，再操作</div><h2 id={id}>{question}</h2>
    <fieldset disabled={correct}><legend className="jd-sr-only">{question}</legend>
      {options.map((option, index) => <label key={option} className={judgement.selected === index ? 'is-selected' : ''}>
        <input type="radio" name={id} value={index} checked={judgement.selected === index} onChange={() => onSelect(index)} />
        <span className="jd-option-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>
      </label>)}
    </fieldset>
    {!correct && <button className="primary-button jd-confirm" disabled={judgement.selected === null} onClick={confirmAnswer}>确认选择<span aria-hidden="true">→</span></button>}
    {judgement.feedback === 'wrong' && <p className="jd-error" role="alert">{error}</p>}
    {correct && <div className="jd-feedback" role="status"><h3>判断正确。</h3>{children}</div>}
  </section>;
}
