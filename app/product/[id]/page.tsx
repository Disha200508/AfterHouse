import Link from 'next/link';
import {notFound} from 'next/navigation';
import catalog from '@/data/catalog.json';
import {products} from '@/lib/db';
import {art,rs} from '@/lib/art';
import Grid from '@/components/Grid';
import Buy from './Buy';
import Gallery from './Gallery';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params,p=(await products()).find(x=>x.id===id);return {title:p?`${p.title} | AFTERHOURS`:'AFTERHOURS'}}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params,all=await products(),p=all.find(x=>x.id===id);if(!p)notFound();
 const info=Object.entries({...((catalog.assets as any[]).find(a=>a.id===id)||{}),...(p.description?{description:p.description}:{})}).filter(([k,v])=>v&&!['id','category','title','filename','composition','aspect_ratio','signature_pairings','copy_space'].includes(k));
 return <main className="mx-auto max-w-6xl px-5 pb-20 pt-28"><div className="grid gap-8 md:grid-cols-2">
  <Gallery p={p}/>
  <div><h1 className="font-display text-5xl">{p.title}</h1><p className="mt-3 text-xl">{rs(p.inr)}</p>
   <Buy id={p.id} stock={p.stock} variants={p.variants||{}} colours={p.colours||[]} sizes={p.category==='clothing'?['S','M','L','XL']:[]}/>
   {p.category==='combo'&&<div className="mt-8 border-t border-brass/40 py-3"><h2 className="font-display text-xl">Includes</h2><ul className="text-sm leading-7">{(String((catalog.assets as any[]).find(a=>a.id===id)?.signature_pairings).match(/[a-z]+-\d+/g)||[]).map(i=><li key={i}><Link href={`/product/${i}`} className="underline">{all.find(x=>x.id===i)?.title||i}</Link></li>)}</ul></div>}
   <dl className="mt-8">{info.map(([k,v])=><div key={k} className="border-t border-brass/40 py-3"><dt className="font-display text-xl capitalize">{k.replace(/_/g,' ')}</dt><dd className="text-sm leading-7">{String(v)}</dd></div>)}</dl></div></div>
  <h2 className="mt-16 text-4xl">You may also like</h2><Grid items={all.filter(x=>x.category===p.category&&x.id!==id).slice(0,4)}/></main>;
}
