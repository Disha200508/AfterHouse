'use client';
import {useEffect,useState} from 'react';
export default function Countdown({end}:{end:string}){
 const [t,setT]=useState<number|null>(null);
 useEffect(()=>{const f=()=>setT(Math.max(0,+new Date(end)-Date.now()));f();const i=setInterval(f,1000);return()=>clearInterval(i)},[end]);
 if(t===null)return null;if(!t)return <p>This collection has closed.</p>;
 const d=Math.floor(t/864e5),h=Math.floor(t/36e5)%24,m=Math.floor(t/6e4)%60,s=Math.floor(t/1e3)%60;
 return <p role="timer" className="font-display text-3xl text-brass">{d}d {h}h {m}m {s}s left</p>;
}
