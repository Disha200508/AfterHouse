'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Item} from '@/lib/db';
import {useCart} from '@/lib/cart';
import {art} from '@/lib/art';
import {totals,money,type Cur} from '@/lib/totals';
import {placeOrder,createRazorpayOrder,mystery,coupon} from '../actions';
const box='w-full border border-brass/50 bg-night p-3';
const methods=[['upi','UPI'],['card','Debit or credit card'],['netbanking','Net banking'],['cod','Cash on delivery']];
function loadRazorpay():Promise<boolean>{
 if(typeof window==='undefined')return Promise.resolve(false);
 if((window as any).Razorpay)return Promise.resolve(true);
 return new Promise(resolve=>{
  const s=document.createElement('script');
  s.src='https://checkout.razorpay.com/v1/checkout.js';
  s.onload=()=>resolve(true);
  s.onerror=()=>resolve(false);
  document.body.appendChild(s);
 });
}
export default function Cart({items,email,saved}:{items:Item[];email:string;saved:Record<string,string>[]}){
 const {lines,write}=useCart(),[step,setStep]=useState(1),[msg,setMsg]=useState(''),[id,setId]=useState(''),[busy,setBusy]=useState(false),[code,setCode]=useState('');
 const [cur,setCur]=useState<Cur>('inr'),[cp,setCp]=useState(0),[pct,setPct]=useState(0),[useM,setUseM]=useState(false);
 const [d,setD]=useState<Record<string,string>>({method:'upi',...(saved[0]||{})});
 const fmt=(n:number)=>money(n,cur);
 const f=(k:string,label:string,extra:object={})=><input key={k} aria-label={label} placeholder={label} value={d[k]||''} onChange={e=>setD({...d,[k]:e.target.value})} className={box} {...extra}/>;
 const rows=lines.flatMap(l=>{const p=items.find(x=>x.id===l.id);return p?[{...l,p}]:[]});
 const sub=rows.reduce((t,r)=>t+r.p[cur]*r.qty,0),{off,tax,ship,total}=totals(sub,cp||(useM?pct:0),cur);
 if(id)return <main className="mx-auto max-w-lg px-5 pt-32"><h1 className="font-display text-5xl">Order placed</h1><p className="mt-4">Your order ID is <b className="text-brass">{id}</b>. Keep it to track your parcel.</p><Link href="/track" className="btn mt-6">Track order</Link></main>;
 if(!rows.length)return <main className="px-5 pt-32 text-center"><h1 className="font-display text-4xl">Your cart is empty</h1><Link href="/shop" className="btn mt-6">Explore the collection</Link></main>;
 async function pay(e:React.FormEvent){
  e.preventDefault();setBusy(true);setMsg('');
  const payload={name:d.name,email:email||d.email||'',phone:d.phone,flat:d.flat,area:d.area,landmark:d.landmark||'',city:d.city,state:d.state,pin:d.pin,method:d.method,coupon:code,currency:cur,useMystery:useM&&!cp,lines:rows.map(({id,size,colour,qty})=>({id,size,colour,qty}))};
  if(d.method==='cod'){
   try{const r=await placeOrder(payload);if(r.id){write([]);setId(r.id)}else setMsg(r.error!)}catch{setMsg('Something went wrong. Please try again.')}
   setBusy(false);return;
  }
  try{
   const ord=await createRazorpayOrder(payload);
   if('error'in ord&&ord.error){setMsg(ord.error);setBusy(false);return;}
   const ok=await loadRazorpay();
   if(!ok||!(window as any).Razorpay){setMsg('Could not load Razorpay checkout. Check your connection and try again.');setBusy(false);return;}
   const rzpOrd=ord as {orderId:string;amount:number;currency:string;keyId:string};
   const rzp=new (window as any).Razorpay({
    key:rzpOrd.keyId,
    amount:rzpOrd.amount,
    currency:rzpOrd.currency,
    name:'AFTERHOURS',
    description:'Order checkout',
    order_id:rzpOrd.orderId,
    prefill:{name:d.name,email:email||d.email||'',contact:d.phone,method:d.method},
    theme:{color:'#4A182B'},
    handler:async(resp:{razorpay_order_id:string;razorpay_payment_id:string;razorpay_signature:string})=>{
     try{
      const r=await placeOrder({...payload,razorpayOrderId:resp.razorpay_order_id,razorpayPaymentId:resp.razorpay_payment_id,razorpaySignature:resp.razorpay_signature});
      if(r.id){write([]);setId(r.id)}else setMsg(r.error||'Could not confirm order.');
     }catch{setMsg(`Payment succeeded, but order confirmation failed. Contact support with payment ID ${resp.razorpay_payment_id}.`);}
     finally{setBusy(false);}
    },
    modal:{ondismiss:()=>setBusy(false)},
   });
   rzp.on('payment.failed',(resp:any)=>{setMsg(resp?.error?.description||'Payment failed. Your cart is saved, so you can try again.');setBusy(false);});
   rzp.open();
  }catch{setMsg('Something went wrong. Please try again.');setBusy(false);}
 }
 return <main className="mx-auto grid max-w-5xl gap-10 px-5 pb-20 pt-28 md:grid-cols-2"><div aria-hidden className="relative h-8 md:col-span-2"><div className="absolute top-4 h-px w-full bg-brass/40"/><span className="absolute top-0 h-8 w-8 -translate-x-1/2 rounded-full bg-ivory shadow-[0_0_20px_#EFE6D6] motion-safe:transition-all motion-safe:duration-1000" style={{left:`${(step-1)*45+5}%`}}/></div>
  <section><h1 className="font-display text-4xl">Cart</h1>{rows.map(r=><div key={r.id+r.size+r.colour} className="flex gap-4 border-b border-brass/30 py-4"><Link href={`/product/${r.id}`} aria-label={`View ${r.p.title}`} style={art({id:r.id,image:r.p.colours?.find(c=>c.name===r.colour)?.image||r.p.image})} className="aspect-[3/4] w-20 shrink-0 bg-cover bg-center"/><div className="flex flex-1 justify-between gap-3"><span><Link href={`/product/${r.id}`} className="font-display text-xl underline">{r.p.title}</Link><br/><span className="text-sm">{[r.size,r.colour].filter(Boolean).join(', ')} × {r.qty}</span>{step===1&&<button className="ml-3 text-sm underline" onClick={()=>write(lines.filter(l=>l.id!==r.id||l.size!==r.size||l.colour!==r.colour))}>Remove</button>}</span><span>{fmt(r.p[cur]*r.qty)}</span></div></div>)}
   <p className="mt-4 text-sm">Subtotal {fmt(sub)}<br/>Discount {fmt(off)}<br/>GST (18%) {fmt(tax)}<br/>Shipping {fmt(ship)}</p><p className="mt-2 text-2xl">Total {fmt(total)}</p></section>
  <section>
   {step===1&&<div className="space-y-3"><select aria-label="Ship to" value={cur} onChange={e=>{setCur(e.target.value as Cur);setCp(0);if(d.method==='cod')setD({...d,method:'upi'})}} className={box}><option value="inr">Ship to India (₹, GST included)</option><option value="usd">Ship internationally ($)</option></select><input value={code} onChange={e=>setCode(e.target.value)} aria-label="Coupon" placeholder="Coupon code" className={box}/><button className="btn w-full" onClick={async()=>setCp(await coupon(code))}>{cp?`${cp}% coupon applied`:'Apply coupon'}</button><button className="btn w-full" onClick={async()=>{setPct(await mystery());setUseM(true)}}>{pct?`Mystery discount: ${pct}% off applied`:'Reveal my mystery discount'}</button><button className="btn w-full bg-burgundy" onClick={()=>setStep(2)}>Proceed</button></div>}
   {step===2&&<form onSubmit={e=>{e.preventDefault();setStep(3)}} className="space-y-3"><h2 className="text-3xl">Delivery details</h2>{saved.length>0&&<select aria-label="Saved addresses" defaultValue="" onChange={e=>e.target.value!==''&&setD({...d,...saved[+e.target.value]})} className={box}><option value="">Use a saved address</option>{saved.map((a,i)=><option key={i} value={i}>{a.flat}, {a.area}, {a.city}</option>)}</select>}
    {f('name','Full name',{required:true})}{!email&&f('email','Email',{type:'email',required:true})}{f('phone','Phone',{required:true,minLength:8})}
    {f('flat','Flat, house or room number',{required:true})}{f('area','Street, area or next block',{required:true})}{f('landmark','Landmark (optional)')}
    {f('city','City',{required:true})}{f('state','State',{required:true})}{cur==='inr'?f('pin','PIN code',{required:true,pattern:'[0-9]{6}',inputMode:'numeric',title:'6 digit PIN code'}):f('pin','Postal code',{required:true})}
    <div className="flex gap-3"><button type="button" className="btn" onClick={()=>setStep(1)}>Back</button><button className="btn flex-1 bg-burgundy">Continue to payment</button></div></form>}
   {step===3&&<form onSubmit={pay} className="space-y-3"><h2 className="text-3xl">Payment</h2>
    <fieldset className="space-y-2"><legend className="sr-only">Payment method</legend>{methods.filter(([v])=>v!=='cod'||cur==='inr').map(([v,t])=><label key={v} className="flex gap-3 border border-brass/40 p-3"><input type="radio" name="m" checked={d.method===v} onChange={()=>setD({...d,method:v})}/>{t}</label>)}</fieldset>
    {d.method!=='cod'&&<p className="text-sm opacity-80">You will complete your {d.method==='upi'?'UPI':d.method==='card'?'card':'net banking'} payment securely via Razorpay.</p>}
    {d.method==='cod'&&<p className="text-sm">Pay in cash when your parcel arrives.</p>}
    {msg&&<p role="alert" className="border border-brass p-3">{msg}</p>}
    <div className="flex gap-3"><button type="button" className="btn" onClick={()=>setStep(2)}>Back</button><button disabled={busy} className="btn flex-1 bg-burgundy">{busy?'Processing...':d.method==='cod'?'Place order':`Pay ${fmt(total)}`}</button></div>
    <p className="text-xs opacity-70">Online payments are processed securely via Razorpay. Card and UPI details are never stored on our servers.</p></form>}
  </section></main>;
}
