import { usePrepare } from '../imageReady';
import { assets } from '../assets';
import { PrimaryButton } from '../components/Layout';

export function Assignment({ onObserve }: { onObserve: () => void }) {
  usePrepare(assets.interiorDamaged);
  return <main className="assignment-main">
    <div className="section-heading"><div className="eyebrow">接收古籍 / 02</div><h1>一册古籍，一份托付。</h1><p>在修复之前，先认识你将守护的这本书。</p></div>
    <section className="book-profile assignment-profile" aria-labelledby="book-name">
      <img src={assets.coverDamaged} width="941" height="1672" alt="《长物志》破损封面" />
      <div className="book-intro"><div className="eyebrow">待修古籍</div><h2 id="book-name">《长物志》</h2><p className="book-author">明代 · 文震亨</p><p className="book-description">这部古籍记录了传统文人的居室、器物、花木与生活审美。历经岁月，书页留下了不同程度的损伤。</p>
        <div className="observation-invite assignment-action"><PrimaryButton onClick={onObserve}>查看待修书页</PrimaryButton></div>
      </div>
    </section>
  </main>;
}
