import {statuses} from '@/lib/db';
import {rs} from '@/lib/art';
export default function Order({o}:{o:any}){
 const days=Math.ceil((+new Date(o.eta)-Date.now())/864e5),at=statuses.indexOf(o.status);
 return <article className="mt-5 border border-brass/50 p-4"><h3 className="font-display text-2xl">{o.id}</h3>
  <p className="text-sm">{o.items.map((i:any)=>`${i.title} ${i.size} ${i.colour||''} × ${i.qty}`).join(', ')}. Total {rs(o.total)}</p>
  <p className="mt-2 text-brass">{at>5?o.status:at===5?'Delivered':days>0?`${o.status}. Arrives in about ${days} day${days>1?'s':''}`:`${o.status}. Running late`}</p>
  {at<6&&<div aria-hidden className="relative mt-4 h-6"><div className="absolute top-3 h-px w-full bg-brass/40"/><span className="absolute top-0 h-6 w-6 -translate-x-1/2 rounded-full bg-ivory shadow-[0_0_14px_#EFE6D6] motion-safe:transition-all motion-safe:duration-1000" style={{left:`${Math.max(4,at/5*96)}%`}}/></div>}
  {at<6&&<ol className="mt-3 flex flex-wrap gap-2 text-xs">{statuses.slice(0,6).map((s,i)=><li key={s} className={`border-t-2 pt-1 ${i<=at?'border-brass':'border-plum opacity-60'}`}>{s}</li>)}</ol>}</article>;
}
