import Link from 'next/link';
import {art} from '@/lib/art';
import CandleHero from '@/components/CandleHero';
import Countdown from '@/components/Countdown';
import Quiz from '@/components/Quiz';
import Grid from '@/components/Grid';
import {products,find} from '@/lib/db';
export const dynamic='force-dynamic';
export default async function Home(){
 const sold:Record<string,number>={};for(const o of await find('orders'))if(!['Cancelled','Returned'].includes(o.status))for(const i of o.items)sold[i.id]=(sold[i.id]||0)+i.qty;
 const h:any=(await find('settings',{id:'home'}))[0]||{},items=await products(),shuffle=<T,>(a:T[])=>a.map(v=>[Math.random(),v] as const).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
 const mix=shuffle(['candle','accessory','clothing'].flatMap((c,i)=>shuffle(items.filter(p=>p.category===c)).slice(0,i?3:2)));
 const shop=items.filter(p=>p.category!=='combo'),fresh=[...shop].reverse().slice(0,4),best=[...shop].sort((a,b)=>(sold[b.id]||0)-(sold[a.id]||0)).slice(0,4);
 const stories=[[h.s1t||'Smoke and silk',h.s1x||'Deep burgundy, warm brass and a single flame. Our candle edit for slow evenings.',h.s1i||'banner-01'],[h.s2t||'The gifting hour',h.s2x||'Boxed, ribboned and ready for the person who stays up late.',h.s2i||'banner-03']];
 return <main><CandleHero headline={h.headline} subline={h.subline} about={h.about}/>
  <section className="mx-auto max-w-6xl px-5 py-20"><h2 className="text-4xl">Found after dark</h2><Grid items={mix}/><Link href="/shop" className="btn mt-8">View all</Link></section>
  <section className="mx-auto max-w-6xl px-5 py-20"><h2 className="text-4xl">New arrivals</h2><Grid items={fresh}/></section>
  <section className="mx-auto max-w-6xl space-y-16 px-5 py-20">{stories.map(([t,x,i],k)=><div key={k} className={`grid items-center gap-8 md:grid-cols-2 ${k%2?'md:[&>*:first-child]:order-2':''}`}><div role="img" aria-label={t} style={art(i)} className="aspect-[16/10] bg-cover bg-center"/><div><h2 className="text-4xl">{t}</h2><p className="mt-4 leading-8">{x}</p><Link href="/shop" className="btn mt-6">Shop the edit</Link></div></div>)}</section>
  <section className="mx-auto max-w-6xl px-5 py-20"><h2 className="text-4xl">Best sellers</h2><Grid items={best}/></section>
  <section className="border-y border-brass/40 px-5 py-20 text-center"><h2 className="text-4xl">Stay up late, earn more</h2><p className="mx-auto mt-4 max-w-xl leading-8">Every ₹100 you spend earns a reward point. Reach 50 points for the Night Owl badge and 200 for Insider. Create an account and your points add up automatically.</p><Link href="/account" className="btn mt-6">Join the rewards</Link></section>
  <section className="bg-plum px-5 py-20"><div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">{[['Light','A candle poured by hand, with a wick that burns slow and clean.'],['Wear','Silk, wool and linen cut for lounging, dining and the walk home.'],['Give','Boxed, ribboned and ready for the person who stays up late.']].map(([t,x])=><div key={t} className="border-t border-brass pt-4"><h3 className="font-display text-3xl">{t}</h3><p className="mt-2 leading-7">{x}</p></div>)}</div></section>
  <section className="mx-auto max-w-6xl px-5 py-20"><h2 className="text-4xl">Curated combos</h2><p className="mt-2">Three pieces, one mood, priced together. Limited collection.</p><Countdown end={h.end||'2027-01-31T23:59:59'}/><Grid items={items.filter(p=>p.category==='combo')}/></section>
  <Quiz items={items}/>
  <section id="story" className="bg-plum px-5 py-24"><div className="mx-auto max-w-xl"><h2 className="text-4xl">For the part of the day that is yours</h2><p className="mt-5 leading-8">The messages stop, the lights go low. {h.story||'We make candles, clothes and small objects for those hours.'}</p></div></section></main>;
}
