/* Pencarian lewat instance publik Piped (pihak ketiga, tanpa API key). Pemutaran tetap lewat YouTube IFrame Player. */
export type Track={id:string;title:string;artist:string;art:string;at:number};
export type List={id:string;title:string;artist:string;art:string};
/* Ubah daftar ini bila ada instance yang mati: https://github.com/TeamPiped/documentation/blob/main/content/docs/public-instances/index.md */
export const INSTANCES=['https://api.piped.private.coffee','https://pipedapi.kavin.rocks','https://pipedapi.leptons.xyz','https://pipedapi.nosebs.ru','https://pipedapi.adminforge.de','https://pipedapi.reallyaweso.me','https://pipedapi.drgns.space','https://api.piped.yt'];
async function api(path:string,valid:(d:any)=>boolean){
  const cached=sessionStorage.getItem('piped:'+path);if(cached)return JSON.parse(cached);
  const last=localStorage.getItem('sonora:instance');
  for(const base of [...INSTANCES].sort((a,b)=>Number(b===last)-Number(a===last))){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);
    try{
      const r=await fetch(base+path,{signal:c.signal});if(!r.ok)continue;
      const d=await r.json();if(!valid(d))continue;
      localStorage.setItem('sonora:instance',base);sessionStorage.setItem('piped:'+path,JSON.stringify(d));return d;
    }catch{/* coba instance berikutnya */}finally{clearTimeout(t)}
  }
  throw new Error('Semua server pencarian sedang tidak bisa dihubungi.');
}
const videoId=(url:string)=>url?.match(/[?&]v=([\w-]{11})/)?.[1];
const clean=(s:string)=>(s??'').replace(/ - Topic$/,'');
const tracks=(items:any[]):Track[]=>items.flatMap(x=>{const id=videoId(x.url);return id&&!x.isShort?[{id,title:x.title,artist:clean(x.uploaderName),art:x.thumbnail??`https://i.ytimg.com/vi/${id}/mqdefault.jpg`,at:Date.now()}]:[]});
const search=(q:string,filter:string)=>api(`/search?q=${encodeURIComponent(q)}&filter=${filter}`,d=>Array.isArray(d.items)&&d.items.length>0);
export async function searchSongs(q:string):Promise<Track[]>{
  const term=q||'lagu populer Indonesia';
  try{return tracks((await search(term,'music_songs')).items)}catch{return tracks((await search(term,'videos')).items)}
}
export async function searchLists(q:string):Promise<List[]>{
  const d=await search(q||'lagu populer','playlists');
  return d.items.flatMap((x:any)=>{const id=x.url?.match(/[?&]list=([\w-]+)/)?.[1];return id?[{id,title:x.name,artist:clean(x.uploaderName),art:x.thumbnail??''}]:[]});
}
export async function listTracks(id:string):Promise<Track[]>{
  return tracks((await api('/playlists/'+encodeURIComponent(id),d=>Array.isArray(d.relatedStreams))).relatedStreams);
}
