import { assets } from '../assets';
import { usePrepare } from '../imageReady';
import { JianDuLayout } from '../components/JianDuLayout';
import { PrimaryButton } from '../components/Layout';
import { jianDuTasks } from '../jianDuTasks';
import { completedJianDuTasks, isConsolidated, isCleaned } from '../jianDuState';
import type { JianDuWorkPage, JianDuState } from '../jianDuState';
const taskPages: JianDuWorkPage[] = ['consolidate', 'imaging', 'cleaning', 'dehydration'];
export function JianDuOverview({ state, onHome, onBack, onTask }: {
  state: JianDuState; onHome: () => void; onBack: () => void; onTask: (page: JianDuWorkPage) => void;
}) {
  const completed = completedJianDuTasks(state), current = Math.min(completed, 3), available = [true, isConsolidated(state), state.imaging.saved, isCleaned(state)];
  usePrepare([assets.jianDuConsolidationSimulation, assets.jianDuNormalSimulation, assets.jianDuSeparation, assets.jianDuShapePoster][current]);
  return <JianDuLayout onHome={onHome} onBack={onBack} overview>
    <main className="jian-du-overview">
      <section className="section-heading"><div className="eyebrow">修护工作台 · 任务总览</div><h1>四项任务，一次修护体验。</h1>
        <div className="jian-du-overview-lead"><p>面对脆弱的出土简牍，不能直接开始清洗或修补。</p><p>从临时加固到脱水定形，每一步都关系着简牍本身以及文字信息的保存。</p><p>请依次完成以下任务。</p></div>
      </section>
      <div className="jian-du-overview-grid">
        <ol className="jian-du-task-list" aria-label="四项简牍修护任务">
          {jianDuTasks.map((task, index) => <li key={task.number} className={'jian-du-task' + (index < completed ? ' is-complete' : index === current ? ' is-current' : '')} aria-current={completed < 4 && index === current ? 'step' : undefined}>
            <span className="jian-du-task-number">{index < completed ? <><span className="jd-done-mark">✓</span><span className="jd-done-number">{task.number}</span></> : task.number}</span><div><h2>{task.title}</h2><p>{task.description}</p>
              {available[index] && <button className="jd-task-link" aria-label={task.title} onClick={() => onTask(taskPages[index])}>{index < completed ? '查看本项记录' : '进入任务'} ↗</button>}
            </div><span className="jian-du-task-state">{index < completed ? '已完成' : index === current ? '当前任务' : '待完成'}</span>
          </li>)}
        </ol>
        <aside className="jian-du-task-aside" aria-label="修护进度与操作提示"><div className="eyebrow">当前状态</div><h2>{completed === 4 ? '四项任务已完成。' : '从保护材料开始。'}</h2>
          <p className="jian-du-current-task">当前任务：{completed === 4 ? '全部已完成' : jianDuTasks[current].title}</p>
          <div className="jian-du-progress-copy"><span>修护进度</span><span>{completed} / 4</span></div>
          <div className="progress-track jian-du-progress" role="progressbar" aria-label="简牍修护进度" aria-valuemin={0} aria-valuemax={4} aria-valuenow={completed}><span style={{ width: completed / 4 * 100 + '%' }} /></div>
          <p className="jian-du-task-tip">先判断材料状态，再了解相应的保护方法。</p>
          <PrimaryButton onClick={() => onTask(taskPages[current])}>{['开始第一项任务', '继续影像建档', '继续剥离与清洗', '继续脱水定形', '查看修护档案'][completed]}</PrimaryButton>
        </aside>
      </div>
    </main>
  </JianDuLayout>;
}
