'use client';
import {useState} from 'react';
import type {Item} from '@/lib/db';
import Grid from './Grid';
const base=['candle','clothing','accessory','lifestyle','combo'];
export default function Shop({items}:{items:Item[]}){
 const [col,setCol]=useState(''),[stockOnly,setStock]=useState(false),[max,setMax]=useState(0),[n,setN]=useState(8),[cat,setCat]=useState('all'),[q,setQ]=useState(''),[sort,setSort]=useState('');
 const cats=[...new Set([...base,...items.map(p=>p.category)])];
 const list=items.filter(p=>p.title.toLowerCase().includes(q.toLowerCase())&&(!stockOnly||p.stock>0)&&(!max||p.inr<=max)&&(!col||(p.title.toLowerCase().includes(col)||!!p.colours?.some(c=>c.name.toLowerCase()===col))));
 if(sort)list.sort((a,b)=>sort==='popular'?(b.sold||0)-(a.sold||0):sort==='low'?a.inr-b.inr:b.inr-a.inr);
 const shown=cats.filter(c=>(cat==='all'||cat===c)&&list.some(p=>p.category===c));
 return <main className="mx-auto max-w-6xl px-5 pb-20 pt-28">
  <input autoFocus value={q} onChange={e=>setQ(e.target.value)} aria-label="Search products" placeholder="Search the collection" className="w-full border-b border-brass bg-night py-3 font-display text-3xl"/>
  <div className="mt-5 flex flex-wrap gap-2">{['all',...cats].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)} className={`btn !px-4 !py-2 capitalize ${cat===c?'bg-burgundy':''}`}>{c}</button>)}
   <select aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)} className="border border-brass/50 bg-night px-3"><option value="">Featured</option><option value="popular">Most popular</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
   <select aria-label="Price" value={max} onChange={e=>setMax(+e.target.value)} className="border border-brass/50 bg-night px-3"><option value={0}>Any price</option><option value={2000}>Up to ₹2,000</option><option value={4000}>Up to ₹4,000</option><option value={8000}>Up to ₹8,000</option></select>
   <select aria-label="Colour" value={col} onChange={e=>setCol(e.target.value)} className="border border-brass/50 bg-night px-3"><option value="">Any colour</option>{['burgundy','plum','black','brass','crystal'].map(c=><option key={c} value={c}>{c}</option>)}</select>
   <label className="flex items-center gap-2"><input type="checkbox" checked={stockOnly} onChange={e=>setStock(e.target.checked)}/>In stock only</label></div>
  {shown.map(c=><section key={c}><h2 className="mt-12 border-b border-brass/50 pb-2 text-4xl capitalize">{c}</h2><Grid items={list.filter(p=>p.category===c).slice(0,n)}/></section>)}
  {shown.some(c=>list.filter(p=>p.category===c).length>n)&&<button className="btn mt-10" onClick={()=>setN(n+8)}>Load more</button>}
  {!shown.length&&<p className="mt-10">No matches. <button className="underline" onClick={()=>{setQ('');setCat('all')}}>Reset filters</button></p>}
 </main>;
}
