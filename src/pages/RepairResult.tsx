
import { ComparisonSlider } from '../components/ComparisonSlider';
import { PrimaryButton } from '../components/Layout';
import { repairSteps } from '../repairs';

export function RepairResult({ onReplay, onJianDu }: { onJianDu: () => void; onReplay: () => void }) {

  return <main className="result-main">
    <div className="section-heading observation-heading"><div><div className="eyebrow">修复结果 / 05</div><h1>修复完成。</h1><p>这本《长物志》经历了怎样的变化？</p></div><div className="observation-tag"><span className="status-dot" /> 修复记录 / 4 项完成</div></div>
    <p className="result-intro">四处问题已完成处理。现在，你可以从整体上看看修复前后的区别。</p>
    <div className="result-grid"><ComparisonSlider /><aside className="result-note"><div className="eyebrow">留住原貌，延续时间</div><h2>修复的意义，<br />不只是“变新”。</h2><p>修复，不是把古籍变成一本新书。</p><p>真正重要的是在尽可能尊重原貌的前提下，减缓损伤，让书页能够得到更好的保存。</p><div className="result-note-rule" /><p>古籍修复更重要的目标，是稳定结构、延缓损伤，并尽可能保留书页原有的历史痕迹与文献信息。</p><span className="simulation-label">本次体验为简化模拟，<br />实际修复需由专业人员评估与操作。</span></aside></div>
    <ul className="result-summary" aria-label="修复记录摘要">{repairSteps.map(item => <li key={item.id}><span className="item-number">{item.number}</span><span>{item.summary}</span><span aria-hidden="true">✓</span></li>)}</ul>
    <section className="result-actions"><div><PrimaryButton onClick={onJianDu}>解锁简牍修复环节</PrimaryButton></div><button className="replay-button" type="button" onClick={onReplay}>再看一遍修复过程 <span aria-hidden="true">↗</span></button></section>
  </main>;
}
