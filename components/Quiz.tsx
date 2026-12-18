'use client';
import {useState} from 'react';
import type {Item} from '@/lib/db';
import {art} from '@/lib/art';
import Link from 'next/link';
type M='Calm'|'Romantic'|'Bold'|'Cosy';
const qs:[string,[string,M][]][]=[
 ['What is your evening pour?',[['Smoked Old Fashioned','Bold'],['Deep Burgundy Wine','Romantic'],['Espresso Martini','Bold'],['Lavender Herbal Tea','Calm']]],
 ['Choose your evening atmosphere',[['Single Flickering Candle','Romantic'],['Curling Incense Smoke','Calm'],['Smoked Glass Diffuser','Calm'],['Brushed Brass Oil Burner','Cosy']]],
 ['Choose your wind-down texture',[['Plum Mulberry Silk','Romantic'],['Wine Velvet Cushion','Cosy'],['Burgundy Linen and Brass','Cosy'],['Warm Brass Glow','Calm']]],
 ['What completes your midnight ritual?',[['Smoked Glass Parfum','Bold'],['Signature Gift Box','Romantic'],['Crystal Tumblers for Two','Romantic'],['Matte Black Mug','Cosy']]],
];
const picks:Record<M,string[]>={
 Calm:['candle-02','lifestyle-04','lifestyle-10','lifestyle-06','lifestyle-01'],
 Romantic:['candle-01','candle-03','clothing-04','lifestyle-08','accessory-02'],
 Bold:['accessory-09','clothing-03','lifestyle-03','accessory-06','clothing-07'],
 Cosy:['candle-06','clothing-05','lifestyle-09','clothing-08','lifestyle-02']};
const persona:Record<M,string>={Calm:'result-minimalist',Cosy:'result-dreamer',Romantic:'result-nocturnal',Bold:'result-icon'};
const why:Record<M,string>={Calm:'for a slow, quiet wind-down',Romantic:'for candlelit, unhurried nights',Bold:'for nights that run past midnight',Cosy:'for soft layers and staying in'};
export default function Quiz({items}:{items:Item[]}){
 const [a,setA]=useState<M[]>([]),[max,setMax]=useState<number>();
 const step=a.length;
 const score=(m:M)=>a.filter(x=>x===m).length;
 const top=(Object.keys(picks) as M[]).filter(m=>score(m)>0).sort((x,y)=>score(y)-score(x));
 const moodOf=(id:string)=>top.find(m=>picks[m].includes(id));
 const results=top.flatMap(m=>picks[m]).map(id=>items.find(p=>p.id===id)!).filter(p=>p&&p.stock>0&&p.category!=='combo'&&p.inr<=(max??0)).slice(0,4);
 return <section id="quiz" className="mx-auto max-w-6xl px-5 py-20" aria-live="polite">
  {step<4?<><p className="text-sm">Question {step+1} of 4</p><h2 className="mt-2 text-4xl">{qs[step][0]}</h2>
   <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">{qs[step][1].map(([label,m],i)=>{const id=`q${step+1}-${'abcd'[i]}`;return <button key={id} onClick={()=>setA([...a,m])} className="group border border-brass/50 text-left hover:border-brass">
    <span aria-hidden style={art(id)} className="block aspect-[4/5] bg-cover bg-center"/><span className="block p-3 font-display text-xl group-hover:text-brass">{label}</span></button>})}</div></>
  :max===undefined?<><h2 className="text-4xl">What is your budget per piece?</h2><div className="mt-6 flex flex-wrap gap-3">{([['Up to ₹2,000',2000],['Up to ₹3,000',3000],['No limit',Infinity]] as const).map(([t,v])=><button key={t} className="btn" onClick={()=>setMax(v)}>{t}</button>)}</div></>
  :<><h2 className="text-4xl">Your night is {top.slice(0,2).join(' and ')}</h2><p className="mt-2">Your combos, ready to open any time.</p>
   <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{top.slice(0,2).map(m=>items.find(p=>p.id===persona[m])).filter(Boolean).map(p=><li key={p!.id}><Link href={`/product/${p!.id}`}><div role="img" aria-label={p!.title} style={art(p!)} className="aspect-[4/5] bg-cover bg-center"/><h3 className="mt-3 font-display text-2xl underline">{p!.title}</h3><p className="text-sm">Combo, ₹{p!.inr.toLocaleString('en-IN')}</p></Link></li>)}</ul>
   <h3 className="mt-10 text-2xl">Pieces we picked for you</h3>
   <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{results.map(p=><li key={p.id}><Link href={`/product/${p.id}`}><div role="img" aria-label={p.title} style={art(p)} className="aspect-[3/4] bg-cover bg-center"/><h3 className="mt-3 font-display text-xl">{p.title}</h3><p className="text-sm">₹{p.inr.toLocaleString('en-IN')}, {why[moodOf(p.id)!]}</p></Link></li>)}</ul>
   {!results.length&&<p className="mt-4">Nothing in stock at this budget. Retake the quiz with a higher one.</p>}</>}
  {step>0&&<button className="mt-6 underline" onClick={()=>{setA([]);setMax(undefined)}}>Start again</button>}
 </section>;
}
