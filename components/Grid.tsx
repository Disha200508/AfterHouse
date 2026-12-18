import Link from 'next/link';
import type {Item} from '@/lib/db';
import {art,rs} from '@/lib/art';
export default function Grid({items}:{items:Item[]}){
 return <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{items.map(p=><li key={p.id}><Link href={`/product/${p.id}`} className="group block">
  <div role="img" aria-label={p.title} style={art(p)} className="aspect-[3/4] bg-cover bg-center"/><h3 className="mt-3 font-display text-xl group-hover:text-brass">{p.title}</h3><p className="text-sm">{rs(p.inr)}{p.stock===0&&' (sold out)'}</p></Link></li>)}</ul>;
}
