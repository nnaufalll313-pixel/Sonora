import {useEffect,useRef,useState} from 'react';
import type {Track} from '../services/youtube';
function useStored<T>(key:string,init:T){
  const [v,set]=useState<T>(()=>{try{return JSON.parse(localStorage.getItem('sonora:yt:'+key)!)??init}catch{return init}});
  useEffect(()=>{localStorage.setItem('sonora:yt:'+key,JSON.stringify(v))},[key,v]);
  return [v,set] as const;
}
export type Playlist={id:string;name:string;tracks:Track[]};
export function useSonora(){
  const [favs,setFavs]=useStored<Track[]>('favs',[]),[history,setHistory]=useStored<Track[]>('history',[]),[lists,setLists]=useStored<Playlist[]>('lists',[]),[volume,setVolume]=useStored('volume',.8);
  const [queue,setQueue]=useState<Track[]>([]),[index,setIndex]=useState(0),[playing,setPlaying]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(0),[shuffle,setShuffle]=useState(false),[repeat,setRepeat]=useState(false),[error,setError]=useState(''),[sleep,setSleep]=useState(0),[ready,setReady]=useState(false);
  const yt=useRef<any>(null),host=useRef<HTMLDivElement>(null),track=queue[index],latest=useRef({onEnd:()=>{},onBad:()=>{}}),bad=useRef(0);
  const resume=()=>yt.current?.playVideo(),pause=()=>yt.current?.pauseVideo(),toggle=()=>playing?pause():resume();
  const step=(d:number)=>{if(!queue.length)return;let n=index+d;if(shuffle&&queue.length>1){do n=Math.floor(Math.random()*queue.length);while(n===index)}n=(n+queue.length)%queue.length;if(n===index){yt.current?.seekTo(0,true);resume()}else setIndex(n)};
  latest.current.onEnd=()=>{if(repeat){yt.current.seekTo(0,true);resume()}else if(shuffle||index<queue.length-1)step(1)};
  latest.current.onBad=()=>{if(++bad.current<4&&index<queue.length-1)setTimeout(()=>step(1),1500)};
  const play=(list:Track[],i:number)=>{if(list[i]?.id===track?.id)toggle();setQueue(list);setIndex(i)};
  useEffect(()=>{const make=()=>{const el=document.createElement('div');host.current!.appendChild(el);
      yt.current=new (window as any).YT.Player(el,{width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,origin:location.origin},events:{
        onReady:()=>setReady(true),
        onStateChange:(e:any)=>{setPlaying(e.data===1);if(e.data===1){bad.current=0;setError('');setDuration(yt.current.getDuration())}if(e.data===0)latest.current.onEnd()},
        onError:()=>{setError('Video ini tidak bisa diputar di luar YouTube.');latest.current.onBad()}}})};
    const w=window as any;if(w.YT?.Player)make();else{w.onYouTubeIframeAPIReady=make;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>setError('Pemutar YouTube gagal dimuat.');document.head.appendChild(s)}
    const timer=setInterval(()=>{const t=yt.current?.getCurrentTime?.();if(t!==undefined)setTime(t)},500);
    /* pemutaran latar belakang tidak diizinkan kebijakan YouTube */
    const hide=()=>{if(document.hidden)pause()};document.addEventListener('visibilitychange',hide);
    return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',hide)}},[]);
  useEffect(()=>{if(!track||!ready)return;setError('');setTime(0);setDuration(0);yt.current.loadVideoById(track.id);setHistory(x=>[track,...x].slice(0,100))},[track?.id,ready]);
  useEffect(()=>{if(ready)yt.current.setVolume(volume*100)},[volume,ready]);
  useEffect(()=>{if(!sleep)return;const t=setTimeout(()=>{pause();setSleep(0)},sleep*60000);return()=>clearTimeout(t)},[sleep]);
  return {favs,history,lists,setLists,volume,setVolume,queue,setQueue,index,track,playing,time,duration,shuffle,setShuffle,repeat,setRepeat,error,sleep,setSleep,play,step,toggle,host,
    seek:(s:number)=>{yt.current?.seekTo(s,true);setTime(s)},stop:()=>{yt.current?.stopVideo();setQueue([]);setIndex(0)},
    fav:(t:Track)=>setFavs(f=>f.some(x=>x.id===t.id)?f.filter(x=>x.id!==t.id):[t,...f])};
}
export type Sonora=ReturnType<typeof useSonora>;
