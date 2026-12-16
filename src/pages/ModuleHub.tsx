import { usePrepare } from '../imageReady';
import {useState,useEffect,useRef} from 'react';
import type { JianDuPage } from '../jianDuState';
import {assets} from '../assets';
import '../exhibit.css';

let opened = false;
const titles = ['纸质古籍修复','简牍修复','敦煌残卷拼合'];

function Arrow(){
  return <svg viewBox="0 0 60 24" aria-hidden="true"><path d="M1 12 H57 M46 2 Q50 10 58 12 Q50 14 46 22" stroke="currentColor" strokeWidth="1.2" fill="none"/></svg>
}
export function ModuleHub({ jianDuPage, jianDuCompleted, onRestartJianDu, paperPage, observed, repaired, onPaper, onRestartPaper, onJianDu, onSilk }: {
  jianDuPage: JianDuPage; jianDuCompleted: number; onRestartJianDu: () => void; paperPage: number; observed: number; repaired: number; onPaper: () => void; onRestartPaper: () => void; onJianDu: () => void; onSilk: () => void;
}) {
  const [inside,setInside]=useState(opened);
  const [selected,setSelected]=useState(-1);
  const start=useRef<HTMLButtonElement>(null);
  const first=useRef<HTMLButtonElement>(null);
  usePrepare(...(selected === 0 && paperPage <= 2 ? [assets.coverDamaged]
    : selected === 1 && jianDuPage === 'intro' ? [assets.jianDuFragileBundle]
    : selected === 2 ? assets.silkFragments : []));
  const callbacks=[onPaper,onJianDu,onSilk];
  useEffect(()=>{
    if(selected<0) return;
    const timer=setTimeout(callbacks[selected],matchMedia('(prefers-reduced-motion: reduce)').matches?0:380);
    return ()=>clearTimeout(timer);
  },[selected]);
  function change(next:boolean){
    opened=next;
    setInside(next);
    requestAnimationFrame(()=> (next?first:start).current?.focus({preventScroll:true}));
  }
  return <main className={'folio'+(inside?' unfolded':'')+(selected>=0?' leaving':'')} onKeyDown={e=>{if(e.key==='Escape'&&inside&&selected<0)change(false)}}>
    <section className="folio-cover" aria-hidden={inside}>
      <img fetchPriority="high" className="folio-leaf" alt="" src={assets.silkFragments[1]} draggable={false}/>
      <div className="folio-title">
        <h1 aria-label="古籍修复体验记"><b aria-hidden="true">古籍</b><b aria-hidden="true">修复</b><span aria-hidden="true">体验记</span></h1>

      </div>
      <button ref={start} tabIndex={inside?-1:0} className="folio-start" onClick={()=>change(true)}>开始体验<Arrow/></button>
    </section>
    <section className="folio-index" aria-hidden={!inside} aria-label="修护档案">
      <button className="folio-back" tabIndex={inside?0:-1} onClick={()=>change(false)}><Arrow/>返回封面</button>
      <nav aria-label="选择修护体验">{titles.map((name,index)=>
        <div key={name} className="folio-row">
          <button ref={index===0?first:undefined} tabIndex={inside?0:-1} aria-label={name} className={selected===index?'chosen':''}
            onClick={()=>{if(selected<0)setSelected(index)}}>
            <small aria-hidden="true">{["壹","贰","叁"][index]}</small>{Array.from(name,(char,i)=><span key={i} aria-hidden="true" style={{transitionDelay:i*26+'ms'}}>{char}</span>)}<Arrow/>
          </button>
          {((index===0&&(paperPage>1||observed||repaired))||(index===1&&jianDuPage!=='intro'))?
            <button className="folio-reset" tabIndex={inside?0:-1} onClick={index===0?onRestartPaper:onRestartJianDu}>重新开始</button>:null}
        </div>)}</nav>
    </section>
  </main>
}
