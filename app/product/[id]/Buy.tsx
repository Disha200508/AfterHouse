'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useCart} from '@/lib/cart';
import {useWish} from '@/lib/wish';
import {vkey} from '@/lib/variants';
function fly(b:HTMLElement){
 const c=document.querySelector('a[href="/cart"]')?.getBoundingClientRect();
 if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const r=b.getBoundingClientRect(),d=document.createElement('div');
 d.style.cssText=`position:fixed;z-index:50;width:18px;height:18px;border-radius:50%;background:#C3A368;left:${r.left+r.width/2}px;top:${r.top}px;pointer-events:none`;
 document.body.append(d);
 d.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${c.left-r.left-r.width/2}px,${c.top-r.top}px) scale(.3)`,opacity:.3}],{duration:700,easing:'ease-in'}).onfinish=()=>d.remove();
}
export default function Buy({id,stock,sizes,colours,variants}:{id:string;stock:number;sizes:string[];colours:{name:string;image?:string}[];variants:Record<string,number>}){
 const {add}=useCart(),{ids,toggle}=useWish(),[size,setSize]=useState(sizes[1]||''),[colour,setColour]=useState(colours[0]?.name||''),[qty,setQty]=useState(1),[done,setDone]=useState(false);
 const split=Object.keys(variants).length>0,left=(c:string,s:string)=>split?variants[vkey(c,s)]||0:stock,avail=left(colour,size);
 if(!stock)return <p className="mt-6 border border-brass p-4">Sold out.</p>;
 return <div className="mt-6 space-y-4">
  {!!colours.length&&<div><p className="mb-2 text-sm">Colour: {colour}</p><div className="flex flex-wrap gap-2">{colours.map(c=><button key={c.name} disabled={!(sizes.length?sizes:['']).some(s=>left(c.name,s))} aria-pressed={colour===c.name} onClick={()=>{setColour(c.name);dispatchEvent(new CustomEvent('colour',{detail:c.image||''}))}} className={`btn !px-4 !py-2 disabled:line-through disabled:opacity-40 ${colour===c.name?'bg-burgundy':''}`}>{c.name}</button>)}</div></div>}
  {!!sizes.length&&<div className="flex gap-2">{sizes.map(x=><button key={x} disabled={!left(colour,x)} aria-pressed={size===x} onClick={()=>setSize(x)} className={`btn !px-4 !py-2 disabled:line-through disabled:opacity-40 ${size===x?'bg-burgundy':''}`}>{x}</button>)}</div>}
  <label className="block">Quantity <input type="number" min={1} max={avail||1} value={qty} onChange={e=>setQty(Math.min(avail||1,Math.max(1,Math.floor(+e.target.value)||1)))} className="ml-2 w-20 border border-brass/50 bg-night p-2"/></label>
  <p className="text-sm">{!avail?'Sold out in this choice':avail<=5?`Only ${avail} left`:'In stock'}</p>
  <button disabled={!avail} className="btn w-full bg-burgundy disabled:opacity-40" onClick={e=>{fly(e.currentTarget);add({id,size,colour,qty:Math.min(qty,avail)});setDone(true)}}>Add to cart</button>
  <button className="btn w-full" aria-pressed={ids.includes(id)} onClick={()=>toggle(id)}>{ids.includes(id)?'Saved to wishlist':'Save to wishlist'}</button>
  {done&&<p role="status">Added. <Link href="/cart" className="underline">View cart</Link></p>}</div>;
}
