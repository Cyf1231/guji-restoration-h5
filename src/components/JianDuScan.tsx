import type { Dispatch } from 'react';
import { assets } from '../assets';
import { ComparisonSlider } from './ComparisonSlider';
import type { JianDuAction } from '../jianDuState';
export function JianDuScan({ scan, position, active, saved, dispatch }: { scan: number; position: number; active: boolean; saved: boolean; dispatch: Dispatch<JianDuAction> }) {
  return <div className="jd-scan jd-scan-pair">
    <ComparisonSlider comparison={{
      leftImage: { src: active ? assets.jianDuInfraredSimulation : assets.jianDuNormalSimulation, width: 1448, height: 1086, alt: '用户提供的红外增强模拟影像，非真实文物红外检测结果' },
      rightImage: { src: assets.jianDuNormalSimulation, width: 1448, height: 1086, alt: '普通影像：十条简牍与测量尺，保留原始排列及墨迹' },
      leftLabel: '红外增强模拟影像', rightLabel: '普通影像', title: '影像采集体验', hint: scan === 100 ? '左右拖动对照' : active ? '从左向右拖动分割线' : '普通影像 · 待采集',
      ariaLabel: '模拟扫描分割线', value: position, onChange: value => dispatch({ type: 'scan', value, continuous: true }),
      disabled: !active, handleOnly: true, showControls: false, showDivider: active, hideEmptyLabels: true,
    }} />
    {active && <><div className="jd-operation-caption"><span>{saved ? '已保存 · 可继续拖动对照' : '扫描进度'}</span><span>{scan}%</span></div>
      <div className="progress-track" role="progressbar" aria-label="模拟影像采集进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={scan}><span style={{ width: scan + '%' }} /></div></>}
    {active && scan < 100 && <p className="jd-operation-tip">将分割线拖至右端，逐步查看红外增强模拟影像。</p>}
  </div>;
}
