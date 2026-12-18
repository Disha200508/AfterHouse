import Link from 'next/link';
import {find} from '@/lib/db';
import {user} from '@/lib/auth';
import {signIn,signOut,cancelOrder,requestReturn,removeAddress} from '../actions';
import Order from '@/components/Order';
const box='w-full border border-brass/50 bg-night p-3';
export default async function Page({searchParams}:{searchParams:Promise<{error?:string}>}){
 const u=await user(),{error}=await searchParams;
 if(!u)return <main className="mx-auto max-w-sm px-5 pb-20 pt-28"><h1 className="font-display text-4xl">Log in</h1>
  {error&&<p role="alert" className="mt-3">{error==='3'?'Too many attempts. Try again in 15 minutes.':error==='1'?'Wrong email or password.':'Use a new, valid email and at least 8 characters.'}</p>}
  <form action={signIn} className="mt-5 space-y-3"><input name="email" type="email" required aria-label="Email" placeholder="Email" className={box}/><input name="password" type="password" required aria-label="Password" placeholder="Password" className={box}/>
   <button className="btn w-full bg-burgundy">Log in</button><button name="mode" value="register" className="btn w-full">Create account</button><Link href="/account/forgot" className="block text-center underline">Forgot password?</Link></form></main>;
 const orders=u.admin?[]:await find('orders',{email:u.email});
 const [ud]=u.admin?[]:await find('users',{email:u.email}),addrs:any[]=ud?.addrs||(ud?.addr?[ud.addr]:[]);
 return <main className="mx-auto max-w-2xl px-5 pb-20 pt-28"><h1 className="font-display text-4xl">{u.admin?'Admin':'Your orders'}</h1><p>{u.email}</p>
  {!u.admin&&(()=>{const pts=Math.floor(orders.filter(o=>!['Cancelled','Returned'].includes(o.status)).reduce((t,o)=>t+o.total,0)/100);return <p className="mt-3 text-brass">{pts} reward points{pts>=200?', Insider badge':pts>=50?', Night Owl badge':''}</p>})()}
  {u.admin?<Link href="/owner" className="btn mt-5">Open dashboard</Link>:orders.length?orders.reverse().map(o=><div key={o.id}><Order o={o}/>{['Placed','Confirmed','Packed'].includes(o.status)&&<form action={cancelOrder}><input type="hidden" name="id" value={o.id}/><button className="btn mt-2 !py-1">Cancel order</button></form>}{o.status==='Delivered'&&!o.returnRequested&&Date.now()-new Date(o.deliveredAt||o.createdAt).getTime()<7*864e5&&<form action={requestReturn}><input type="hidden" name="id" value={o.id}/><button className="btn mt-2 !py-1">Request a return</button></form>}{o.returnRequested&&o.status!=='Returned'&&<p className="mt-2 text-sm">Return requested. We will contact you.</p>}</div>):<p className="mt-5">No orders yet.</p>}
  {!u.admin&&<><h2 className="mt-10 font-display text-3xl">Saved addresses</h2>{addrs.length?addrs.map((a,k)=><form key={k} action={removeAddress} className="mt-3 flex items-start justify-between gap-3 border border-brass/40 p-3 text-sm"><span>{a.name}, {a.phone}<br/>{a.flat}, {a.area}{a.landmark?`, near ${a.landmark}`:''}, {a.city}, {a.state} - {a.pin}</span><input type="hidden" name="i" value={k}/><button className="underline">Remove</button></form>):<p className="mt-3 text-sm">Addresses you use at checkout are saved here, up to five.</p>}</>}
  <form action={signOut}><button className="btn mt-8">Log out</button></form></main>;
}
