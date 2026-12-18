'use client';
import {useEffect,useState} from 'react';
export type Line={id:string;size:string;colour?:string;qty:number};
const read=():Line[]=>{try{return JSON.parse(localStorage.getItem('cart')||'[]')}catch{return []}};
export function useCart(){
 const [lines,setLines]=useState<Line[]>([]);
 useEffect(()=>{const f=()=>setLines(read());f();addEventListener('cart',f);return()=>removeEventListener('cart',f)},[]);
 const write=(l:Line[])=>{localStorage.setItem('cart',JSON.stringify(l));dispatchEvent(new Event('cart'))};
 return {lines,write,add:(n:Line)=>{const l=read(),x=l.find(i=>i.id===n.id&&i.size===n.size&&i.colour===n.colour);x?x.qty+=n.qty:l.push(n);write(l)}};
}
