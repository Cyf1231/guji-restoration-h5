import { usePrepare } from '../imageReady';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { assets } from '../assets';
import { ModuleHomeNav } from '../components/ModuleHomeNav';
import { PrimaryButton } from '../components/Layout';
import { SILK_WIDTH, SILK_HEIGHT, silkPieces, shuffleSilk, type SilkPiece } from '../silkPuzzle';
import '../silk-puzzle.css';

type Drag = { id: number; startX: number; startY: number };
type ActivePointer = { id: number; pointerId: number; offsetX: number; offsetY: number };
export function SilkPuzzle({ onHome }: { onHome: () => void }) {
  const [back, setBack] = useState(false);
  const [order, setOrder] = useState(() => shuffleSilk());
  const [placed, setPlaced] = useState<number[]>([]), [drag, setDrag] = useState<Drag | null>(null), [hint, setHint] = useState('');
  const arena = useRef<HTMLDivElement>(null), board = useRef<HTMLDivElement>(null), active = useRef<ActivePointer | null>(null);

  usePrepare(...assets.silkFragments);
  usePrepare(...(placed.length ? [assets.silkFront, assets.silkBack] : []));
  const complete = placed.length === silkPieces.length;
  function begin(event: PointerEvent<HTMLButtonElement>, piece: SilkPiece) {
    if (placed.includes(piece.id) || active.current || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    const r = event.currentTarget.getBoundingClientRect();
    const pointer = { id: piece.id, pointerId: event.pointerId, offsetX: event.clientX - r.left - r.width / 2, offsetY: event.clientY - r.top - r.height / 2 };
    active.current = pointer; event.currentTarget.setPointerCapture(event.pointerId); setHint(''); setDrag({ id: piece.id, startX: event.clientX, startY: event.clientY });
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    if (active.current?.pointerId !== event.pointerId || !drag) return;
    event.preventDefault();
    event.currentTarget.style.transform = `translate(-50%, -50%) translate3d(${event.clientX - drag.startX}px,${event.clientY - drag.startY}px,0)`;
  }
  function release(event: PointerEvent<HTMLButtonElement>) {
    const pointer = active.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    const piece = silkPieces[pointer.id], r = board.current!.getBoundingClientRect();
    const targetX = r.left + (piece.x + piece.width / 2) / SILK_WIDTH * r.width;
    const targetY = r.top + (piece.y + piece.height / 2) / SILK_HEIGHT * r.height;
    const correct = Math.abs(event.clientX - pointer.offsetX - targetX) <= Math.max(18,r.width*.075) && Math.abs(event.clientY - pointer.offsetY - targetY) <= Math.max(18,r.height*.06);
    event.currentTarget.style.removeProperty('transform');
    active.current = null; setDrag(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (correct) { setPlaced(previous => previous.includes(piece.id) ? previous : [...previous,piece.id]); setHint(''); }
    else setHint('位置还不太对，再试一次。');
  }
  function cancel(event: PointerEvent<HTMLButtonElement>) {
    if (active.current?.pointerId !== event.pointerId) return;
    event.currentTarget.style.removeProperty('transform');
    active.current = null; setDrag(null);
  }
  function restart() { active.current = null; setPlaced([]); setHint(''); setDrag(null); setOrder(previous => shuffleSilk(previous)); setBack(false); requestAnimationFrame(() => arena.current?.scrollIntoView({ block: 'center' })); }
  return <div className="app-shell silk-shell">
    <ModuleHomeNav onHome={onHome} moduleName="敦煌残卷缀合" />
    <header className="site-header"><span>敦煌残卷缀合</span><span>文献缀合 / 03</span></header>
    <main className="silk-main">
      <section className="section-heading">
        <h1>拼回孟姜女的故事</h1>
        <p>请拖动三块文字残片，根据破损边缘与文字线索，将它们重新拼合。</p>
      </section>
      <p className="silk-progress" aria-live="polite">拼合进度：{placed.length}/3</p>
      {complete ? <><h2>拼合完成！</h2>
      <figure className="scroll-study" style={{backgroundImage:'url('+assets.silkTexture+')'}}>
        <div className={'scroll-faces'+(back?' show-back':'')}>
          <img src={assets.silkFront} alt="正面文字缀合图" aria-hidden={back}/>
          <img src={assets.silkBack} alt="背面图画缀合图" aria-hidden={!back}/>
        </div>
      </figure>
      <div className="silk-controls"><span aria-live="polite">{back?'背面图画 · 伯5019、北敦11731、俄敦11018':'正面文字 · 俄敦11018、北敦11731、伯5019'}</span>
        <PrimaryButton onClick={()=>setBack(value=>!value)}>{back?'返回正面':'查看背面'}</PrimaryButton><PrimaryButton onClick={restart}>重新拼合</PrimaryButton></div>
      </> : <>
        <div ref={arena} className="silk-arena manuscript-arena" style={{backgroundImage:`url("${assets.silkTexture}")`}}>
          <div ref={board} className="silk-board manuscript-board">
            {silkPieces.map(piece => <img key={piece.id} data-slot={piece.id} alt="" draggable={false}
              className={placed.includes(piece.id) ? '' : 'empty-silhouette'} src={assets.silkFragments[piece.id]}
              style={{left:piece.x/SILK_WIDTH*100+'%',top:piece.y/SILK_HEIGHT*100+'%',width:piece.width/SILK_WIDTH*100+'%'}} />)}
          </div>
          {order.map((id,index) => {
            if(placed.includes(id)) return null;
            const piece = silkPieces[id], moving = drag?.id === id;
            const style = {'--piece-ratio':piece.width/SILK_WIDTH,'--piece-angle':'0deg',left:[18,50,82][index]+'%',top:'76%'} as CSSProperties;
            return <button key={id} type="button" data-piece={id} aria-label={`文字残片 ${index+1}`} style={style}
              className={`silk-fragment ${moving?'is-dragging':''}`} onPointerDown={event=>begin(event,piece)}
              onPointerMove={move} onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={cancel}>
              <img src={assets.silkFragments[id]} alt="" draggable={false}/></button>;
          })}
        </div><p className="silk-placement-hint" role="status">{hint}</p>
      </>}
    </main>
    <footer className="site-footer">本体验以真实敦煌文献缀合研究为基础，属于数字互动模拟，不代表实际文物修复操作。</footer>
  </div>;
}
