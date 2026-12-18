import Link from 'next/link';
import {redirect} from 'next/navigation';
import {products,find,statuses} from '@/lib/db';
import {user} from '@/lib/auth';
import {rs,art} from '@/lib/art';
import {variantsOf} from '@/lib/variants';
import ColourEditor from '@/components/ColourEditor';
import {saveProduct,addProduct,setStatus,addCoupon,toggleCoupon,saveHome,deleteProduct} from '../actions';
export const dynamic='force-dynamic';
const box='w-full border border-brass/50 bg-night p-2';
const tabs=[['overview','Overview'],['add','Add new item'],['products','Stock and products'],['orders','Orders'],['customers','Customers'],['coupons','Coupons'],['home','Home page']];
const Field=({label,children}:{label:string;children:React.ReactNode})=><label className="grid gap-1 text-sm">{label}{children}</label>;
type SP={range?:string;tab?:string;cat?:string;edit?:string;saved?:string};
export default async function Owner({searchParams}:{searchParams:Promise<SP>}){
 if(!(await user())?.admin)redirect('/account');
 const q=await searchParams,tab=q.tab||'overview',year=q.range==='year',now=new Date(),from=new Date(now.getFullYear(),year?0:now.getMonth(),1);
 const all=await products(),orders=(await find('orders')).reverse(),coupons=await find('coupons'),users=await find('users'),h:any=(await find('settings',{id:'home'}))[0]||{};
 const cats=[...new Set(all.map(p=>p.category))],img=(id:string)=>art(all.find(p=>p.id===id)||id);
 const sales=orders.filter(o=>!['Cancelled','Returned'].includes(o.status)&&new Date(o.createdAt)>=from).flatMap(o=>o.items.map((i:any)=>({...i,createdAt:o.createdAt,currency:o.currency||'inr'})));
 const bars=Array(year?12:new Date(now.getFullYear(),now.getMonth()+1,0).getDate()).fill(0);
 sales.forEach(s=>{const d=new Date(s.createdAt);bars[year?d.getMonth():d.getDate()-1]+=s.qty});
 const max=Math.max(1,...bars),sum=(c:boolean)=>sales.filter(x=>(x.currency==='usd')===c).reduce((t,x)=>t+x.price*x.qty,0);
 const stats=[['Units sold',sales.reduce((t,x)=>t+x.qty,0)],['INR revenue',rs(sum(false))],['USD revenue','$'+sum(true)],['Units in stock',all.reduce((t,p)=>t+p.stock,0)],['Low stock items',all.filter(p=>p.stock<=5).length]];
 const low=all.flatMap(p=>{const has=!!p.variants&&Object.keys(p.variants).length>0;return has?variantsOf(p).filter(v=>(p.variants![v.key]||0)<=5).map(v=>`${p.title} ${[v.c,v.s].filter(Boolean).join(' ')}: ${p.variants![v.key]||0} left`):p.stock<=5?[`${p.title}: ${p.stock} left`]:[]});
 const AddForm=({cat}:{cat:string})=><form action={addProduct} className="grid max-w-2xl gap-4">
  {cat==='new'?<Field label="New category name"><input name="category" required placeholder="for example home" className={box}/></Field>:<input type="hidden" name="category" value={cat}/>}
  <Field label="Name"><input name="title" required className={box}/></Field>
  <div className="grid grid-cols-2 gap-4"><Field label="Price in ₹"><input name="inr" type="number" min="0" required className={box}/></Field><Field label="Stock"><input name="stock" type="number" min="0" required className={box}/></Field></div>
  {cat==='clothing'&&<p className="text-sm">Sizes S to XL: after saving, set the stock for each size on the product page.</p>}
  <Field label="Colours (optional)"><ColourEditor/></Field>
  <Field label="Photo: upload (needs Cloudinary)"><input name="file" type="file" accept="image/*" className={box}/></Field>
  <Field label="Or the name of a file in public/images/products"><input name="image" placeholder="for example candle-11" className={box}/></Field>
  <Field label="Extra photos (names, separated by commas)"><input name="images" className={box}/></Field>
  <Field label="Description"><textarea name="description" rows={4} className={box}/></Field>
  <button className="btn bg-burgundy">Add item</button></form>;
 const p=tab==='products'&&q.edit?all.find(x=>x.id===q.edit):undefined,vs=p?variantsOf(p):[],listCat=q.cat&&q.cat!=='all'?q.cat:'';
 return <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-20 pt-24 md:flex-row">
  <aside className="md:w-56 md:shrink-0"><nav aria-label="Dashboard" className="flex gap-2 overflow-x-auto md:sticky md:top-24 md:flex-col">{tabs.map(([k,t])=><Link key={k} href={`/owner?tab=${k}`} aria-current={tab===k?'page':undefined} className={`whitespace-nowrap border px-4 py-3 ${tab===k?'border-brass bg-burgundy':'border-brass/30 hover:border-brass'}`}>{t}</Link>)}
   <Link href="/shop" className="whitespace-nowrap px-4 py-3 underline">View shop</Link></nav></aside>
  <main className="min-w-0 flex-1">
   {q.saved&&<p role="status" className="mb-4 border border-brass p-3">Saved.</p>}
   {tab==='overview'&&<><h1 className="font-display text-4xl">Overview</h1>
    <nav className="mt-4 flex gap-3"><Link className={`btn ${year?'':'bg-burgundy'}`} href="/owner">This month</Link><Link className={`btn ${year?'bg-burgundy':''}`} href="/owner?range=year">This year</Link></nav>
    <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">{stats.map(([k,v])=><div key={k} className="border border-brass/50 p-3"><dt className="text-xs">{k}</dt><dd className="font-display text-3xl">{v}</dd></div>)}</dl>
    <h2 className="mt-10 font-display text-3xl">Units sold per {year?'month':'day'}</h2>
    <div className="mt-4 flex h-52 items-end gap-1 border-b border-brass">{bars.map((v,i)=><div key={i} role="img" aria-label={`${year?'Month':'Day'} ${i+1}: ${v}`} title={`${i+1}: ${v}`} className="flex-1 bg-brass" style={{height:`${v/max*100}%`}}/>)}</div>
    <p className="mt-1 flex justify-between text-xs"><span>1</span><span>Highest: {max} units</span><span>{bars.length}</span></p>
    <h2 className="mt-10 font-display text-3xl">Running low</h2>{low.length?<ul className="mt-3 text-sm">{low.map(t=><li key={t}>{t}</li>)}</ul>:<p className="mt-3 text-sm">Nothing is running low.</p>}</>}
   {tab==='add'&&<><h1 className="font-display text-4xl">Add new item</h1>
    {!q.cat?<><p className="mt-3">What type of item do you want to add?</p><ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">{[...cats,'new'].map(c=><li key={c}><Link href={`/owner?tab=add&cat=${c}`} className="block border border-brass/40 hover:border-brass">
     {c==='new'?<div className="grid aspect-[4/3] place-items-center font-display text-6xl text-brass">+</div>:<div role="img" aria-label={c} style={img(all.find(p=>p.category===c)!.id)} className="aspect-[4/3] bg-cover bg-center"/>}
     <p className="p-3 font-display text-2xl capitalize">{c==='new'?'New category':c}</p></Link></li>)}</ul></>
    :<><Link href="/owner?tab=add" className="mt-3 inline-block underline">← Choose a different type</Link><h2 className="mb-5 mt-3 font-display text-3xl capitalize">New {q.cat==='new'?'category':q.cat} item</h2><AddForm cat={q.cat}/></>}</>}
   {tab==='products'&&!p&&<><h1 className="font-display text-4xl">Stock and products</h1><p className="mt-2 text-sm">Pick a product to change its stock, price, photos or details.</p>
    <nav className="mt-4 flex flex-wrap gap-2">{['all',...cats].map(c=><Link key={c} href={`/owner?tab=products&cat=${c}`} className={`btn !px-4 !py-2 capitalize ${(listCat||'all')===c?'bg-burgundy':''}`}>{c}</Link>)}</nav>
    <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{all.filter(x=>!listCat||x.category===listCat).map(x=><li key={x.id}><Link href={`/owner?tab=products&cat=${listCat||'all'}&edit=${x.id}`} className="block border border-brass/30 hover:border-brass"><div role="img" aria-label={x.title} style={art(x)} className="aspect-[3/4] bg-cover bg-center"/><div className="p-3 text-sm"><p className="font-display text-lg">{x.title}</p><p>{rs(x.inr)}, {x.stock} in stock{x.stock<=5&&<b className="text-brass"> (low)</b>}</p></div></Link></li>)}</ul></>}
   {p&&<><Link href={`/owner?tab=products&cat=${q.cat||'all'}`} className="underline">← Back to products</Link><h1 className="mt-3 font-display text-4xl">{p.title}</h1>
    <div className="mt-6 grid gap-6 md:grid-cols-[220px_1fr]"><div role="img" aria-label={p.title} style={art(p)} className="aspect-[3/4] bg-cover bg-center"/>
     <div><form action={saveProduct} className="grid max-w-2xl gap-4"><input type="hidden" name="id" value={p.id}/>
      <Field label="Name"><input name="title" defaultValue={p.title} className={box}/></Field>
      <Field label="Price in ₹"><input name="inr" type="number" min="0" defaultValue={p.inr} className={box}/></Field>
      <Field label="Colours"><ColourEditor key={JSON.stringify(p.colours)} defaultValue={(p.colours||[]).map((c:any)=>c.image?`${c.name}:${c.image}`:c.name).join(', ')}/></Field>
      {vs.length>1?<fieldset><legend className="text-sm">Stock for each colour and size ({p.stock} in total)</legend><div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">{vs.map(v=><Field key={v.key} label={[v.c,v.s].filter(Boolean).join(' ')}><input name={`v:${v.key}`} type="number" min="0" defaultValue={p.variants&&Object.keys(p.variants).length?(p.variants[v.key]||0):Math.floor(p.stock/vs.length)} className={box}/></Field>)}</div></fieldset>
       :<Field label="Stock"><input name="stock" type="number" min="0" defaultValue={p.stock} className={box}/></Field>}
      <Field label="Category"><input name="category" defaultValue={p.category} className={box}/></Field>
      <Field label="Main photo name"><input name="image" defaultValue={p.image||''} placeholder={p.id} className={box}/></Field>
      <Field label="Extra photos (names, separated by commas)"><input name="images" defaultValue={(p.images||[]).join(', ')} className={box}/></Field>
      <Field label="Upload a new photo (needs Cloudinary)"><input name="file" type="file" accept="image/*" className={box}/></Field>
      <Field label="Description"><textarea name="description" rows={4} defaultValue={p.description||''} className={box}/></Field>
      <button className="btn bg-burgundy">Save changes</button></form>
      <form action={deleteProduct} className="mt-8"><input type="hidden" name="id" value={p.id}/><details><summary className="cursor-pointer underline">Delete this item</summary><button className="btn mt-2">Yes, delete {p.title}</button></details></form></div></div></>}
   {tab==='orders'&&<><h1 className="font-display text-4xl">Orders ({orders.length})</h1><div className="mt-5 grid gap-4">{orders.map(o=><form key={o.id+o.status} action={setStatus} className="border border-brass/30 p-4"><input type="hidden" name="id" value={o.id}/>
    <div className="flex flex-wrap justify-between gap-2"><b>{o.id}{o.returnRequested&&o.status!=='Returned'&&<span className="text-brass"> RETURN REQUESTED</span>}</b><span className="text-sm">{new Date(o.createdAt).toLocaleDateString('en-IN')}</span></div>
    <div className="mt-3 flex flex-wrap gap-3">{o.items.map((i:any)=><div key={i.id+i.size+i.colour} className="w-20 text-xs"><div role="img" aria-label={i.title} style={img(i.id)} className="aspect-[3/4] bg-cover bg-center"/>{i.title}<br/>{[i.size,i.colour].filter(Boolean).join(' ')} × {i.qty}</div>)}</div>
    <p className="mt-3 text-sm">{o.name}, {o.phone}, {o.email}<br/>{o.address}<br/>{o.payment}. Total {o.currency==='usd'?'$':'₹'}{o.total}</p>
    <div className="mt-3 flex gap-2"><select name="status" aria-label="Order status" defaultValue={o.status} className={`${box} w-auto`}>{statuses.map(x=><option key={x}>{x}</option>)}</select><button className="btn !py-1">Update status</button></div></form>)}</div></>}
   {tab==='customers'&&<><h1 className="font-display text-4xl">Customers ({users.length})</h1><ul className="mt-5 grid gap-3">{users.map(u=>{const mine=orders.filter(o=>o.email===u.email);return <li key={u.email} className="border border-brass/30 p-3 text-sm"><b>{u.email}</b><br/>{mine.length} orders, {rs(mine.filter(o=>o.currency!=='usd'&&!['Cancelled','Returned'].includes(o.status)).reduce((t,o)=>t+o.total,0))} spent</li>})}</ul></>}
   {tab==='coupons'&&<><h1 className="font-display text-4xl">Coupons</h1><form action={addCoupon} className="mt-5 flex flex-wrap items-end gap-3"><Field label="Code"><input name="code" required placeholder="NIGHT15" className={box}/></Field><Field label="Percent off"><input name="percent" type="number" min="1" max="90" required className={box}/></Field><button className="btn">Save coupon</button></form>
    {coupons.map(c=><form key={c.id+c.active} action={toggleCoupon} className="mt-3 flex gap-4 text-sm"><input type="hidden" name="id" value={c.id}/><span>{c.id}, {c.percent}% off, {c.active?'active':'off'}</span><button className="underline">{c.active?'Turn off':'Turn on'}</button></form>)}</>}
   {tab==='home'&&<><h1 className="font-display text-4xl">Home page</h1><form action={saveHome} className="mt-5 grid max-w-2xl gap-4">
    <Field label="Headline"><input name="headline" defaultValue={h.headline} className={box}/></Field><Field label="Line under the headline"><input name="subline" defaultValue={h.subline} className={box}/></Field>
    <Field label="Short description of the store (front page)"><textarea name="about" rows={3} defaultValue={h.about} className={box}/></Field><Field label="Brand story"><textarea name="story" rows={3} defaultValue={h.story} className={box}/></Field><Field label="Combo countdown ends (for example 2027-01-31T23:59:59)"><input name="end" defaultValue={h.end} className={box}/></Field>
    {[1,2].map(n=><fieldset key={n} className="grid gap-3 border border-brass/30 p-3"><legend className="px-2 text-sm">Story {n}</legend><Field label="Title"><input name={`s${n}t`} defaultValue={h[`s${n}t`]} className={box}/></Field><Field label="Photo name (for example banner-01)"><input name={`s${n}i`} defaultValue={h[`s${n}i`]} className={box}/></Field><Field label="Text"><input name={`s${n}x`} defaultValue={h[`s${n}x`]} className={box}/></Field></fieldset>)}
    <button className="btn bg-burgundy">Save home page</button></form></>}
  </main></div>;
}
