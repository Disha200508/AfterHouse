'use client';
import {useEffect,useState} from 'react';
import Zoom from './Zoom';
export default function Gallery({p}:{p:{id:string;title:string;image?:string;images?:string[]}}){
 const [o,setO]=useState('');
 useEffect(()=>{const f=(e:Event)=>setO((e as CustomEvent).detail||'');addEventListener('colour',f);return()=>removeEventListener('colour',f)},[]);
 const names=[o||p.image||p.id,...(p.images||[])];
 return <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto md:grid">{names.map(n=><div key={n} className="w-full shrink-0 snap-center"><Zoom p={{id:p.id,title:p.title,image:n}}/></div>)}</div>;
}
