import type {Track} from '../services/youtube';
import type {Sonora} from '../contexts/useSonora';
const P:Record<string,string>={play:'M7 4l13 8-13 8z',pause:'M7 4v16M17 4v16',next:'M5 4l10 8-10 8zM19 5v14',prev:'M19 4L9 12l10 8zM5 5v14',heart:'M12 21C-4 11 5-2 12 7c7-9 16 4 0 14z',shuffle:'M3 6h4l10 12h4M3 18h4L17 6h4M18 3l3 3-3 3M18 15l3 3-3 3',repeat:'M4 11V8h15l-3-3M20 13v3H5l3 3',home:'M3 11l9-8 9 8v10H3z',search:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',library:'M5 4v16M10 4v16M15 5l5 15'};
export const Icon=({n}:{n:string})=><svg viewBox="0 0 24 24" width="20" height="20" fill={n==='play'?'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={P[n]}/></svg>;
export const Btn=({n,label,on,onClick}:{n:string;label:string;on?:boolean;onClick:()=>void})=><button className={on?'ic on':'ic'} aria-label={label} title={label} onClick={onClick}><Icon n={n}/></button>;
export function Tracks({list,s,empty,remove}:{list:Track[];s:Sonora;empty:string;remove?:(t:Track)=>void}){
  if(!list.length)return <p className="empty">{empty}</p>;
  return <ul>{list.map((t,i)=><li key={t.id+i} className={s.track?.id===t.id?'now':''}>
    <button className="row" onClick={()=>s.play(list,i)}><img src={t.art} alt="" loading="lazy"/><span><b>{t.title}</b><small>{t.artist}</small></span></button>
    <Btn n="heart" label="Favorit" on={s.favs.some(f=>f.id===t.id)} onClick={()=>s.fav(t)}/>
    <select aria-label="Tambah" value="" onChange={e=>{const v=e.target.value;if(v==='q')s.setQueue(q=>[...q,t]);else s.setLists(l=>l.map(p=>p.id===v&&!p.tracks.some(x=>x.id===t.id)?{...p,tracks:[...p.tracks,t]}:p))}}>
      <option value="">＋</option><option value="q">Ke antrean</option>{s.lists.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
    {remove&&<button className="ic" aria-label="Hapus dari playlist" onClick={()=>remove(t)}>×</button>}
  </li>)}</ul>;
}
const mm=(s:number)=>isFinite(s)?`${s/60|0}:${String(s%60|0).padStart(2,'0')}`:'0:00';
/* Video harus tetap terlihat (minimal 200x200) dan tidak boleh ditutupi elemen lain */
export function Player({s,big,setBig}:{s:Sonora;big:boolean;setBig:(v:boolean)=>void}){
  const t=s.track;
  return <footer className={`glass player${t?'':' idle'}${big?' big':''}`}>
    {t&&<div className="bar"><button onClick={()=>setBig(!big)}>{big?'Kecilkan':'Perbesar'}</button><button onClick={()=>{setBig(false);s.stop()}}>Tutup</button></div>}
    <div className="video" ref={s.host}/>
    {t&&<>
      <div className="title"><div className="meta"><b>{t.title}</b><small>{s.error||t.artist}</small></div><Btn n="heart" label="Favorit" on={s.favs.some(f=>f.id===t.id)} onClick={()=>s.fav(t)}/></div>
      <label className="seek">{mm(s.time)}<input type="range" aria-label="Posisi lagu" min="0" max={s.duration||0} step="1" value={s.time} onChange={e=>s.seek(+e.target.value)}/>{mm(s.duration)}</label>
      <div className="ctl"><Btn n="shuffle" label="Acak" on={s.shuffle} onClick={()=>s.setShuffle(!s.shuffle)}/><Btn n="prev" label="Sebelumnya" onClick={()=>s.step(-1)}/>
        <Btn n={s.playing?'pause':'play'} label="Putar atau jeda" onClick={s.toggle}/><Btn n="next" label="Berikutnya" onClick={()=>s.step(1)}/><Btn n="repeat" label="Ulangi" on={s.repeat} onClick={()=>s.setRepeat(!s.repeat)}/></div>
      {big&&<><label className="seek">Volume<input type="range" min="0" max="1" step="0.01" value={s.volume} onChange={e=>s.setVolume(+e.target.value)}/></label>
        <h3>Berikutnya</h3><Tracks list={s.queue.slice(s.index+1,s.index+9)} s={s} empty="Tidak ada lagu berikutnya."/></>}
    </>}
  </footer>;
}
