import {find} from '@/lib/db';
import Order from '@/components/Order';
const box='w-full border border-brass/50 bg-night p-3';
export default async function Page({searchParams}:{searchParams:Promise<{id?:string;email?:string}>}){
 const {id,email}=await searchParams;
 const [o]=id&&email?await find('orders',{id:id.trim().toUpperCase(),email:email.trim().toLowerCase()}):[];
 return <main className="mx-auto max-w-lg px-5 pb-20 pt-28"><h1 className="font-display text-4xl">Track your order</h1>
  <form className="mt-5 space-y-3"><input name="id" required defaultValue={id} aria-label="Order ID" placeholder="Order ID" className={box}/><input name="email" type="email" required defaultValue={email} aria-label="Email" placeholder="Email used to order" className={box}/><button className="btn">Track</button></form>
  {o?<Order o={o}/>:id&&<p className="mt-4">No order matches that ID and email.</p>}</main>;
}
