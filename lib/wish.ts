'use client';
import {useEffect,useState} from 'react';
import {loadWish,saveWish} from '@/app/actions';
const read=():string[]=>{try{return JSON.parse(localStorage.getItem('wish')||'[]')}catch{return []}};
const put=(l:string[])=>{localStorage.setItem('wish',JSON.stringify(l));dispatchEvent(new Event('wish'))};
export function useWish(){
 const [ids,setIds]=useState<string[]>([]);
 useEffect(()=>{
  const f=()=>setIds(read());f();addEventListener('wish',f);
  loadWish().then(s=>{if(!s)return;const m=[...new Set([...read(),...s])];if(m.length!==s.length)saveWish(m);if(m.length!==read().length)put(m)}).catch(()=>{});
  return()=>removeEventListener('wish',f);
 },[]);
 return {ids,toggle:(id:string)=>{const l=read(),n=l.includes(id)?l.filter(x=>x!==id):[...l,id];put(n);saveWish(n).catch(()=>{})}};
}
