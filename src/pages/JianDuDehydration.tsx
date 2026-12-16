import { usePrepare } from '../imageReady';
import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import { assets } from '../assets';
import { JianDuLayout } from '../components/JianDuLayout';
import { JianDuQuestion } from '../components/JianDuQuestion';
import { PrimaryButton } from '../components/Layout';
import { jianDuTasks } from '../jianDuTasks';
import type { JianDuAction, JianDuState } from '../jianDuState';

export function JianDuDehydration({ state, dispatch, onHome, onOverview, onSilk }: {
  state: JianDuState; dispatch: Dispatch<JianDuAction>; onHome: () => void; onOverview: () => void; onSilk: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false), [error, setError] = useState(''), [record, setRecord] = useState(false);
  const task = state.dehydration;
  usePrepare(...(playing || task.played ? assets.silkFragments : []));
  useEffect(() => { const el = video.current; return () => el?.pause(); }, []);
  async function playCase() {
    if (!video.current || playing) return;
    setError(''); setPlaying(true);
    try { video.current.currentTime = 0; await video.current.play(); }
    catch { setPlaying(false); setError('视频暂时未能播放，请点击重试。'); }
  }
  return <JianDuLayout onHome={onHome} onBack={onOverview} backLabel="返回任务总览" pageLabel="简牍修护 / 04">
    <main className="jd-simple-main jd-dehydration">
      <section className="section-heading"><div className="eyebrow">任务 04 · 脱水定形</div><h1>04｜让脆弱的简牍保持形态。</h1>
        <p>部分出土简牍长期处于饱水状态，内部结构已经发生变化。如果直接自然干燥，容易出现收缩、变形甚至断裂。</p>
        <p>修护人员需要根据简牍的保存状况，采用适宜的脱水保护技术，尽可能稳定其结构与形态。</p>
      </section>
      <JianDuQuestion id="jd-dehydration-question" question="针对符合处理条件的饱水简牍，可以采用哪种专业技术，降低直接干燥造成的收缩变形风险？"
        options={['乙醇—高级醇填充脱水法。', '将简牍直接放在通风处自然晾干。', '使用高温快速烘干。']}
        judgement={task} onSelect={value => dispatch({ type: 'select-dehydration', value })} onConfirm={() => dispatch({ type: 'confirm-dehydration' })}
        error="直接干燥可能造成简牍收缩或变形，请重新判断。">
        <p>乙醇—高级醇填充脱水法是饱水简牍保护中采用过的一种专业技术。通过溶剂置换与填充处理，可以帮助降低竹木材料在干燥过程中发生收缩和变形的风险。</p>
      </JianDuQuestion>
      <section className="jd-shape-case" aria-labelledby="jd-shape-title"><h2 id="jd-shape-title">简牍形态变化案例</h2>
        <p>动画参考真实保护案例，展示简牍形态变化。不同保护技术的原理和适用条件有所区别。</p>
        <video ref={video} src={assets.jianDuShapeVideo} poster={assets.jianDuShapePoster} width="1280" height="592" preload="none" muted playsInline disablePictureInPicture aria-label="简牍真实形态变化案例，约4.7秒"
          onEnded={() => { setPlaying(false); dispatch({ type: 'finish-dehydration' }); }}
          onError={() => { setPlaying(false); setError('视频暂时未能加载，请刷新后重试。'); }} />
        <p className="jd-shape-caption">真实视频片段 · 约4.7秒，完整播放。它是形态保护补充案例，不是乙醇—高级醇脱水处理的必然结果。</p>
        {task.feedback === 'correct' && <button className="primary-button jd-play-shape" disabled={playing} onClick={playCase}>{playing ? '正在播放形态变化…' : task.played ? '再次查看形态变化' : '查看形态变化'}<span aria-hidden="true">→</span></button>}
        {error && <p className="jd-error" role="alert">{error}</p>}
        <div className="jd-shape-references"><figure><img loading="lazy" decoding="async" src={assets.jianDuCurvedReference} width="697" height="597" alt="用户提供的弯曲脆弱简条形态参考" /><figcaption>弯曲形态参考</figcaption></figure><figure><img loading="lazy" decoding="async" src={assets.jianDuFlatReference} width="1287" height="480" alt="用户提供的带字平直简条独立形态参考" /><figcaption>平直形态参考 · 非同件前后配对</figcaption></figure></div>
        <p className="jd-shape-caption">两张静态素材无法确认是同一根简牍，作为独立形态参考，不用于伪造连续变形。</p>
      </section>
      {task.played && <section className="jd-task-complete jd-final-completion" role="status"><div className="eyebrow">修护进度 4 / 4</div><h2>简牍修护体验完成</h2>
        <p>从临时加固、影像建档，到清理洗简和脱水定形，简牍保护涉及多种专业技术。修护的意义，在于尽可能稳定脆弱的材料，并保存其中的文字与历史信息。</p>
        <PrimaryButton onClick={onSilk}>解锁敦煌残片拼合环节</PrimaryButton>
        <button className="jd-text-button" onClick={() => { setRecord(true); requestAnimationFrame(() => document.querySelector('.jd-complete-record')?.scrollIntoView({ block: 'nearest' })); }}>查看简牍修护档案</button>
      </section>}
      {task.played && record && <section className="jd-digital-record jd-complete-record" aria-label="简牍修护档案"><div className="eyebrow">本次体验记录 / 4项已完成</div><h2>简牍修护档案</h2>
        <dl>{jianDuTasks.map(item => <div key={item.number}><dt>{item.number}</dt><dd>{item.title} · 已完成</dd></div>)}</dl>
        <p>本档案记录数字教学体验，不代表完成了真实文物修复。</p><PrimaryButton onClick={onOverview}>返回任务总览</PrimaryButton>
      </section>}
    </main>
  </JianDuLayout>;
}
