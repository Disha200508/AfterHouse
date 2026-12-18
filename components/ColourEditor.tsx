'use client';
import {useState} from 'react';
const box='border border-brass/50 bg-night p-2';
type Row={n:string;i:string};
export default function ColourEditor({defaultValue=''}:{defaultValue?:string}){
 const [rows,setRows]=useState<Row[]>(()=>defaultValue.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const [n,i]=x.split(':');return {n,i:i||''}}));
 const set=(k:number,p:Partial<Row>)=>setRows(rows.map((r,j)=>j===k?{...r,...p}:r));
 const clean=(v:string)=>v.replace(/[,:]/g,'');
 return <div className="w-full space-y-2"><input type="hidden" name="colours" value={rows.filter(r=>r.n.trim()).map(r=>r.i.trim()?`${r.n.trim()}:${r.i.trim()}`:r.n.trim()).join(', ')}/>
  {rows.map((r,k)=><div key={k} className="flex gap-2"><input aria-label="Colour name" placeholder="Colour" value={r.n} onChange={e=>set(k,{n:clean(e.target.value)})} className={box}/>
   <input aria-label="Image name for this colour (optional)" placeholder="Image name (optional)" value={r.i} onChange={e=>set(k,{i:clean(e.target.value)})} className={`${box} flex-1`}/>
   <button type="button" aria-label="Remove colour" onClick={()=>setRows(rows.filter((_,j)=>j!==k))} className="btn !px-3 !py-1">×</button></div>)}
  <button type="button" className="btn !py-1" onClick={()=>setRows([...rows,{n:'',i:''}])}>+ Add colour</button></div>;
}
