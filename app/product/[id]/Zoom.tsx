'use client';
import {useState} from 'react';
import {art} from '@/lib/art';
export default function Zoom({p}:{p:{id:string;title:string;image?:string}}){
 const [z,setZ]=useState(false),[pos,setPos]=useState('50% 50%');
 return <button aria-label={z?'Zoom out':`Zoom in on ${p.title}`} onClick={()=>setZ(!z)} onMouseMove={e=>{const r=e.currentTarget.getBoundingClientRect();setPos(`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`)}}
  style={{...art(p),backgroundSize:z?'250%':'cover',backgroundPosition:z?pos:'center'}} className={`aspect-[4/5] w-full ${z?'cursor-zoom-out':'cursor-zoom-in'}`}/>;
}
