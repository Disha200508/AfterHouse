'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {randomBytes,createHash} from 'crypto';
import {vkey,variantsOf} from '@/lib/variants';
import {totals} from '@/lib/totals';
import {add,find,set,stock,statuses,products} from '@/lib/db';
import {user,start,hash,check,sign} from '@/lib/auth';
import {mail} from '@/lib/mail';
import {razorpayConfigured,createRzpOrder,verifyRzpSignature,fetchRzpPayment} from '@/lib/razorpay';
const fails=new Map<string,{n:number;t:number}>();
const s=(f:FormData,k:string)=>String(f.get(k)||'').trim();
const num=(f:FormData,k:string)=>{const n=Number(f.get(k));if(!Number.isInteger(n)||n<0)throw new Error('Whole numbers only');return n};
export async function signIn(f:FormData){
 const email=s(f,'email').toLowerCase(),pw=s(f,'password'),admin=process.env.ADMIN_EMAIL?.toLowerCase();
 const fl=fails.get(email);if(fl&&fl.n>=5&&Date.now()-fl.t<9e5)redirect('/account?error=3');
 const bad=()=>{fails.set(email,{n:(fl&&Date.now()-fl.t<9e5?fl.n:0)+1,t:Date.now()});redirect('/account?error=1')};
 if(email===admin){if(pw!==process.env.OWNER_PASSWORD)bad();await start(email,true);redirect('/owner')}
 const [u]=await find('users',{email});
 if(f.get('mode')==='register'){
  if(u||pw.length<8||!email.includes('@'))redirect('/account?error=2');
  await add('users',{email,password:hash(pw)});
 }else if(!u||!check(pw,u.password))bad();
 await start(email);redirect('/account');
}
export async function subscribe(f:FormData){
 const email=s(f,'email').toLowerCase();
 if(email.includes('@')&&!(await find('subs',{id:email})).length)await add('subs',{id:email,email,createdAt:new Date().toISOString()});
 redirect('/info/subscribed');
}
export async function mystery(){
 const c=await cookies(),old=c.get('mystery')?.value?.split('.');
 if(old&&sign(old[0])===old[1])return +old[0];
 const pct=[10,15,20][Math.floor(Math.random()*3)];
 c.set('mystery',pct+'.'+sign(String(pct)),{httpOnly:true,sameSite:'lax',maxAge:604800});return pct;
}
export async function forgot(f:FormData){
 const email=s(f,'email').toLowerCase(),[u]=await find('users',{email});
 if(u){const tok=randomBytes(24).toString('hex'),link=`${process.env.SITE_URL||'http://localhost:3000'}/account/reset?token=${tok}`;
  await add('resets',{id:createHash('sha256').update(tok).digest('hex'),email,exp:Date.now()+36e5,used:false});
  await mail(email,'Reset your AFTERHOURS password','Open this link within one hour: '+link);
  if(process.env.NODE_ENV!=='production')console.log('Password reset link:',link);}
 redirect('/info/resetsent');
}
export async function resetPassword(f:FormData){
 const id=createHash('sha256').update(s(f,'token')).digest('hex'),[r]=await find('resets',{id}),pw=s(f,'password');
 if(!r||r.used||r.exp<Date.now()||pw.length<8)redirect('/info/resetfailed');
 await set('users',{email:r.email},{password:hash(pw)});await set('resets',{id},{used:true});redirect('/account');
}
export async function signOut(){(await cookies()).delete('session');redirect('/account')}
async function pctFor(code:string){
 const c=String(code||'').trim().toUpperCase(),[d]=c?await find('coupons',{id:c}):[];
 return d?(d.active?d.percent:0):c==='MIDNIGHT10'?10:0;
}
export async function coupon(code:string){return pctFor(code)}
type CheckoutInput={lines:{id:string;size:string;colour?:string;qty:number}[];name:string;email:string;phone:string;flat:string;area:string;landmark:string;city:string;state:string;pin:string;coupon:string;currency:string;useMystery:boolean;method:string;pay?:string;razorpayOrderId?:string;razorpayPaymentId?:string;razorpaySignature?:string};
async function prepareOrder(i:CheckoutInput){
 const email=(await user())?.email||i.email.trim().toLowerCase(),t=(v:string)=>String(v||'').trim(),cur:'inr'|'usd'=i.currency==='usd'?'usd':'inr';
 if(!i.lines.length||!t(i.name)||!t(i.flat)||!t(i.area)||!t(i.city)||!t(i.state)||t(i.phone).length<8||!(cur==='inr'?/^\d{6}$/.test(t(i.pin)):t(i.pin).length>=3)||!email.includes('@')||!['upi','card','netbanking','cod'].includes(i.method))return {error:'Check your details and PIN code (6 digits).'};
 if(i.method==='cod'&&cur==='usd')return {error:'Cash on delivery is available in India only.'};
 const all=await products(),items:any[]=[];
 for(const l of i.lines){
  const p=all.find(x=>x.id===l.id);
  const vk=vkey(l.colour,l.size);
  const hasVariants=!!p?.variants&&Object.keys(p.variants).length>0;
  const available=p?(hasVariants?(p.variants![vk]||0):p.stock):0;
  if(!p||(p.colours?.length&&!p.colours.some(c=>c.name===l.colour))||!Number.isInteger(l.qty)||l.qty<1||available<l.qty){
   return {error:`${p?.title||'An item'} does not have enough stock.`};
  }
  items.push({id:p.id,title:p.title,size:String(l.size),colour:String(l.colour||''),qty:l.qty,price:p[cur]});
 }
 const sub=items.reduce((n,x)=>n+x.price*x.qty,0),mc=(await cookies()).get('mystery')?.value?.split('.'),mp=i.useMystery&&mc&&sign(mc[0])===mc[1]?+mc[0]:0;
 const cp=await pctFor(i.coupon);
 const total=totals(sub,cp||mp,cur).total;
 return {email,cur,items,total,cp,mp,address:`${t(i.flat)}, ${t(i.area)}${t(i.landmark)?', near '+t(i.landmark):''}, ${t(i.city)}, ${t(i.state)} - ${t(i.pin)}`};
}
export async function createRazorpayOrder(i:CheckoutInput){
 if(i.method==='cod')return {error:'Cash on delivery does not require online payment.'};
 if(!razorpayConfigured())return {error:'Online payment is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, or choose Cash on delivery.'};
 const prep=await prepareOrder(i);
 if('error'in prep)return {error:prep.error};
 const amount=Math.round(prep.total*100);
 if(amount<=0)return {error:'Order total must be greater than zero.'};
 try{
  return await createRzpOrder({amount,currency:prep.cur,receipt:'ah_'+randomBytes(6).toString('hex')});
 }catch(e){
  console.error(e);
  return {error:'Could not start Razorpay checkout. Please try again.'};
 }
}
export async function placeOrder(i:CheckoutInput){
 const t=(v:string)=>String(v||'').trim();
 const prep=await prepareOrder(i);
 if('error'in prep)return {error:prep.error};
 const {email,cur,items,total,cp,mp,address}=prep;
 if(i.method!=='cod'){
  if(!i.razorpayOrderId||!i.razorpayPaymentId||!i.razorpaySignature)return {error:'Payment was not completed. Your cart is saved, so you can try again.'};
  if(!verifyRzpSignature(i.razorpayOrderId,i.razorpayPaymentId,i.razorpaySignature))return {error:'Payment verification failed. Your cart is saved.'};
  if((await find('orders',{razorpayPaymentId:i.razorpayPaymentId})).length)return {error:'This payment has already been recorded for an order.'};
  const payment=await fetchRzpPayment(i.razorpayPaymentId);
  if(!payment||payment.order_id!==i.razorpayOrderId||payment.amount!==Math.round(total*100)||payment.currency!==cur.toUpperCase()||!['captured','authorized'].includes(payment.status)){
   return {error:'Could not verify payment amount or status with Razorpay.'};
  }
 }
 const taken:any[]=[];
 for(const l of i.lines){
  if(!(await stock(l.id,-l.qty,vkey(l.colour,l.size)))){
   for(const k of taken)await stock(k.id,k.qty,vkey(k.colour,k.size));
   return {error:i.method!=='cod'?`An item just went out of stock. Contact us with payment ID ${i.razorpayPaymentId} for a full refund.`:'An item does not have enough stock.'};
  }
  taken.push(l);
 }
 if(!cp&&mp)(await cookies()).delete('mystery');
 const id='AH-'+randomBytes(4).toString('hex').toUpperCase();
 await add('orders',{id,name:t(i.name),email,phone:t(i.phone),address,payment:i.method==='cod'?'Cash on delivery':`Paid online (${i.method})`,...(i.method!=='cod'?{razorpayOrderId:i.razorpayOrderId,razorpayPaymentId:i.razorpayPaymentId}:{}),items,total,currency:cur,status:'Placed',createdAt:new Date().toISOString(),eta:new Date(Date.now()+5*864e5).toISOString()});
 const me=await user();if(me&&!me.admin){const [ud]=await find('users',{email:me.email}),a={name:t(i.name),phone:t(i.phone),flat:t(i.flat),area:t(i.area),landmark:t(i.landmark),city:t(i.city),state:t(i.state),pin:t(i.pin)},old:any[]=ud?.addrs||(ud?.addr?[ud.addr]:[]);await set('users',{email:me.email},{addrs:[a,...old.filter(z=>!(z.flat===a.flat&&z.pin===a.pin))].slice(0,5)})}
 const site=process.env.SITE_URL||'http://localhost:3000',amt=`${cur==='inr'?'₹':'$'}${total}`;
 await mail(email,`Your AFTERHOURS order ${id}`,`Thank you, ${t(i.name)}. Order ${id} is placed. Total ${amt}. Track it at ${site}/track with this email.`,
  `<div style="font-family:Georgia,serif;background:#0C080C;color:#EFE6D6;padding:24px"><h2 style="color:#C9A86A;margin:0 0 12px">AFTERHOURS</h2><p>Thank you, ${t(i.name)}.</p><p>Your order <b>${id}</b> has been placed.</p><p>Total: <b>${amt}</b> (${i.method==='cod'?'Cash on delivery':'Paid online'})</p><p><a href="${site}/track" style="color:#C9A86A">Track your order</a> with this email address.</p></div>`);
 revalidatePath('/','layout');return {id};
}
async function admin(){if(!(await user())?.admin)throw new Error('Not allowed')}
export async function saveProduct(f:FormData){
 await admin();
 const id=s(f,'id'),[p]=await find('products',{id});if(!p)return;
 const cat=s(f,'category').toLowerCase().replace(/[^a-z ]/g,'').trim().slice(0,20),category=cat||p.category;
 const colours=parseColours(s(f,'colours')),valid=variantsOf({category,colours}).map(v=>v.key),v:Record<string,number>={};
 if(valid.length>1)for(const k of valid){const n=Number(f.get('v:'+k)??0);if(!Number.isInteger(n)||n<0)throw new Error('Whole numbers only');v[k]=n}
 const total=Object.values(v).reduce((a,b)=>a+b,0),has=valid.length>1,up=await upload(f.get('file'));
 const patch:any={title:s(f,'title'),inr:num(f,'inr'),colours,category,variants:has?v:{},stock:has?total:f.get('stock')===null?p.stock:num(f,'stock')};
 if(up)patch.image=up;else if(s(f,'image'))patch.image=s(f,'image').replace(/\.webp$/,'');
 if(f.get('images')!==null)patch.images=s(f,'images').split(',').map(x=>x.trim().replace(/\.webp$/,'')).filter(Boolean);
 if(f.get('description')!==null)patch.description=s(f,'description');
 await set('products',{id},patch);
 revalidatePath('/','layout');redirect(`/owner?tab=products&edit=${id}&saved=1`);
}
export async function deleteProduct(f:FormData){await admin();await set('products',{id:s(f,'id')},{deleted:true});revalidatePath('/','layout');redirect('/owner?tab=products')}
const parseColours=(v:string)=>v.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const [name,image]=x.split(':').map(y=>y.trim());return image?{name,image:image.replace(/\.webp$/,'')}:{name}}).slice(0,12);
async function upload(file:FormDataEntryValue|null):Promise<string>{
 const u=process.env.CLOUDINARY_URL?.match(/cloudinary:\/\/(\w+):([^@]+)@(.+)/);
 if(!u||!(file instanceof File)||!file.size||!file.type.startsWith('image/')||file.size>5e6)return '';
 const ts=String(Math.floor(Date.now()/1000)),b=new FormData();
 b.set('file',file);b.set('api_key',u[1]);b.set('timestamp',ts);b.set('signature',createHash('sha1').update(`timestamp=${ts}${u[2]}`).digest('hex'));
 const r=await fetch(`https://api.cloudinary.com/v1_1/${u[3]}/image/upload`,{method:'POST',body:b});return r.ok?(await r.json()).secure_url:'';
}
export async function addProduct(f:FormData){
 await admin();
 const cat=s(f,'category').toLowerCase().replace(/[^a-z ]/g,'').trim().slice(0,20);if(!cat)return;
 const up=await upload(f.get('file'));
 await add('products',{id:'item-'+randomBytes(3).toString('hex'),title:s(f,'title'),category:cat,description:s(f,'description'),image:up||s(f,'image').replace(/\.webp$/,''),colours:parseColours(s(f,'colours')),images:s(f,'images').split(',').map(x=>x.trim().replace(/\.webp$/,'')).filter(Boolean),inr:num(f,'inr'),usd:0,stock:num(f,'stock')});
 revalidatePath('/','layout');redirect(`/owner?tab=products&cat=${cat}&saved=1`);
}
export async function setStatus(f:FormData){
 await admin();
 const id=s(f,'id'),status=s(f,'status'),[o]=await find('orders',{id}),closed=['Cancelled','Returned'];
 if(!o||!statuses.includes(status)||closed.includes(o.status))return;
 await set('orders',{id},{status,...(status==='Delivered'?{deliveredAt:new Date().toISOString()}:{})});
 if(closed.includes(status))for(const i of o.items)await stock(i.id,i.qty,vkey(i.colour,i.size));
 if(o.status!==status)await mail(o.email,`Order ${id} update: ${status}`,`Your AFTERHOURS order ${id} is now ${status}. Track it at ${(process.env.SITE_URL||'http://localhost:3000')}/track.`);
 revalidatePath('/','layout');
}
export async function addCoupon(f:FormData){
 await admin();
 const id=s(f,'code').toUpperCase(),percent=num(f,'percent');
 if(!/^[A-Z0-9]{3,20}$/.test(id)||percent<1||percent>90)return;
 if((await find('coupons',{id})).length)await set('coupons',{id},{percent,active:true});else await add('coupons',{id,percent,active:true});
 revalidatePath('/owner');
}
export async function toggleCoupon(f:FormData){
 await admin();
 const id=s(f,'id'),[c]=await find('coupons',{id});if(c)await set('coupons',{id},{active:!c.active});
 revalidatePath('/owner');
}
export async function saveHome(f:FormData){
 await admin();
 const p:any={headline:s(f,'headline'),subline:s(f,'subline'),story:s(f,'story'),end:s(f,'end')};for(const k of ['about','s1t','s1x','s1i','s2t','s2x','s2i'])p[k]=s(f,k);
 if((await find('settings',{id:'home'})).length)await set('settings',{id:'home'},p);else await add('settings',{id:'home',...p});
 revalidatePath('/','layout');
}
export async function cancelOrder(f:FormData){
 const u=await user(),id=s(f,'id'),[o]=await find('orders',{id});
 if(!u||!o||o.email!==u.email||!['Placed','Confirmed','Packed'].includes(o.status))return;
 await set('orders',{id},{status:'Cancelled'});
 for(const i of o.items)await stock(i.id,i.qty,vkey(i.colour,i.size));
 revalidatePath('/','layout');
}
export async function requestReturn(f:FormData){
 const u=await user(),id=s(f,'id'),[o]=await find('orders',{id});
 if(!u||!o||o.email!==u.email||o.status!=='Delivered'||Date.now()-new Date(o.deliveredAt||o.createdAt).getTime()>7*864e5)return;
 await set('orders',{id},{returnRequested:true});revalidatePath('/account');
}
export async function removeAddress(f:FormData){
 const u=await user();if(!u||u.admin)return;
 const [ud]=await find('users',{email:u.email}),old:any[]=ud?.addrs||(ud?.addr?[ud.addr]:[]);
 await set('users',{email:u.email},{addrs:old.filter((_,k)=>k!==Number(f.get('i')))});revalidatePath('/account');
}
export async function loadWish(){
 const u=await user();if(!u||u.admin)return null;
 const [ud]=await find('users',{email:u.email});return (ud?.wish||[]) as string[];
}
export async function saveWish(ids:string[]){
 const u=await user();if(!u||u.admin||!Array.isArray(ids))return;
 await set('users',{email:u.email},{wish:ids.filter(x=>typeof x==='string'&&x.length<80).slice(0,200)});
}
