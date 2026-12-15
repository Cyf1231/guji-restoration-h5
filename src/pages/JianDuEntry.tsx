import { assets } from '../assets';
import { JianDuLayout } from '../components/JianDuLayout';
import { PrimaryButton } from '../components/Layout';

export function JianDuEntry({ onHome, onEnter }: { onHome: () => void; onEnter: () => void }) {
  return <JianDuLayout onHome={onHome}>
    <main className="jian-du-intro">
      <section className="section-heading">
        <div className="eyebrow">竹木文献 · 保护与记录</div>
        <h1>简牍修护体验</h1>
        <p>让沉睡的文字重新被看见。</p>
      </section>
      <div className="jian-du-intro-grid">
        <figure className="jian-du-documentary">
          <img src={assets.jianDuFragileBundle} width="2556" height="1179" alt="深色成捆简牍的真实纪录片截图，可见糟朽与粘连状态，保留原始台标、字幕和边缘" />
          <figcaption><span>糟朽简牍 · 材料状态观察</span><span>纪录片截图 · 用户提供</span></figcaption>
        </figure>
        <section className="jian-du-intro-copy" aria-label="简牍修护情境介绍">
          <p>在纸张广泛使用之前，竹木也是重要的书写材料。</p>
          <p>历经漫长岁月，部分出土简牍出现糟朽、粘连、变形和墨迹模糊等问题。</p>
          <p>这些脆弱的文字载体，需要经过细致的记录与专业保护，才能继续保存和研究。</p>
          <p className="jian-du-intro-invitation">接下来，你将参与四项简牍修护工作。</p>
          <PrimaryButton onClick={onEnter}>进入修护工作台</PrimaryButton>
        </section>
      </div>
      <p className="jian-du-simulation-note">本作品参考真实简牍保护案例设计，操作环节为数字交互模拟，不代表完整的专业修复流程。</p>
    </main>
  </JianDuLayout>;
}
