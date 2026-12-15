import { assets } from '../assets';
import { PrimaryButton } from '../components/Layout';

export function Cover({ onStart }: { onStart: () => void }) {
  return <main className="cover-main">
    <div className="cover-copy">
      <div className="eyebrow"><span className="small-line" /> 一次关于纸与时间的相遇</div>
      <h1>古籍修复<br />体验记</h1>
      <div className="cover-description"><p>一册旧书，几处破损。<br />今天，换你来守护它。</p></div>
      <div className="cover-action"><PrimaryButton onClick={onStart}>开始修书</PrimaryButton><p className="microcopy">一次从观察到修复的古籍保护体验</p></div>
      <div className="cover-note"><span>01</span><p>从观察开始<br /><span>让每一次动手，都有依据。</span></p></div>
    </div>
    <figure className="cover-figure"><img src={assets.coverDamaged} width="941" height="1672" alt="《长物志》破损封面，书册置于修复工作台上" fetchPriority="high" /><figcaption><span>《长物志》 · 修复前</span><span>修复档案 / 001</span></figcaption></figure>
  </main>;
}
