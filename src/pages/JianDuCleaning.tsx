import { usePrepare } from '../imageReady';
import type { Dispatch } from 'react';
import { assets } from '../assets';
import { JianDuLayout } from '../components/JianDuLayout';
import { JianDuQuestion } from '../components/JianDuQuestion';
import { PrimaryButton } from '../components/Layout';
import type { JianDuAction, JianDuState } from '../jianDuState';

export function JianDuCleaning({ state, dispatch, onHome, onOverview, onNext }: {
  state: JianDuState; dispatch: Dispatch<JianDuAction>; onHome: () => void; onOverview: () => void; onNext: () => void;
}) {
  const washing = state.cleaning.step === 'wash';
  usePrepare(washing ? assets.jianDuShapePoster : assets.jianDuWashing);
  const task = washing ? state.cleaning.wash : state.cleaning.separate;
  return <JianDuLayout onHome={onHome} onBack={onOverview} backLabel="返回任务总览" pageLabel={washing ? '简牍修护 / 03B' : '简牍修护 / 03A'}>
    <main key={state.cleaning.step} className="jd-simple-main jd-cleaning">
      <section className="section-heading"><div className="eyebrow">{washing ? '03B 轻柔洗简' : '03A 清理剥离'}</div>
        <h1>{washing ? '03｜轻轻清理，让文字重新显现。' : '03｜小心分离，避免新的损伤。'}</h1>
        <p>{washing ? '淤泥可能遮住墨迹。观察刷具与简条接触的位置。' : '长期埋藏会使简条粘连、纤维脆弱。观察粘连处，判断如何分离。'}</p>
      </section>
      <figure className="jd-simple-figure"><img src={washing ? assets.jianDuWashing : assets.jianDuSeparation} width="1448" height="1086" alt={washing ? '用户提供的清洗场景：柔软刷具轻柔清理简条表面' : '用户提供的剥离场景：借助辅助工具谨慎处理粘连简条'} /></figure>
      <JianDuQuestion key={state.cleaning.step} id={washing ? 'jd-washing-question' : 'jd-separation-question'}
        question={washing ? '简牍表面附着淤泥，怎样清理才能尽可能保护原有墨迹？' : '面对相互粘连、容易断裂的简牍，应该采用哪种处理方式？'}
        options={washing ? ['使用适宜的柔软工具，分次轻柔清洗。', '使用强力水流一次性冲净。', '使用硬质工具直接刮除附着物。'] : ['使用适宜的辅助工具，经过必要的保护处理后逐步分离。', '直接用手将简条掰开。', '使用硬质工具快速撬开。']}
        judgement={task} onSelect={value => dispatch({ type: 'select-cleaning', value })} onConfirm={() => dispatch({ type: 'confirm-cleaning' })}
        error={washing ? '过大的清洗力度可能损伤简牍表面及文字，请重新选择。' : '这种处理可能造成新的损伤，请重新判断。'}>
        <p>{washing ? '根据简牍的保存状态，用柔软工具分次轻洗，减少对表面和墨迹的损伤。' : '先做必要的保护处理，再根据粘连程度用适宜工具逐步分离，避免损伤纤维和文字。'}</p>
      </JianDuQuestion>
      {task.feedback === 'correct' && <div className="jd-simple-action"><PrimaryButton onClick={() => { if (washing) onNext(); else { dispatch({ type: 'next-cleaning' }); window.scrollTo(0, 0); } }}>{washing ? '完成清理，进入脱水定形' : '继续：轻柔洗简'}</PrimaryButton></div>}
    </main>
  </JianDuLayout>;
}
