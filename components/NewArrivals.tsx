'use client';
import {useState} from 'react';
import {products} from '@/lib/products';
export default function NewArrivals(){
 const [c,setC]=useState<'inr'|'usd'>('inr');
 return <section id="new" className="mx-auto max-w-6xl px-5 py-24">
  <div className="flex items-end justify-between border-b border-brass/50 pb-4"><h2 className="text-4xl">New arrivals</h2>
   <button className="btn" onClick={()=>setC(c==='inr'?'usd':'inr')}>{c==='inr'?'Show USD':'Show INR'}</button></div>
  <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{products.map(p=><li key={p.name}>
   <div className="aspect-[3/4] rounded-sm bg-gradient-to-b from-plum to-night" aria-hidden/>
   <h3 className="mt-3 font-display text-xl">{p.name}</h3><p className="text-sm">{c==='inr'?`₹${p.inr.toLocaleString('en-IN')}`:`$${p.usd}`}</p></li>)}</ul>
 </section>;
}
