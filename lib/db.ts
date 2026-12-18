import mongoose from 'mongoose';
import {readFileSync,writeFileSync,existsSync} from 'fs';
import catalog from '@/data/catalog.json';
export type Item={id:string;title:string;category:string;inr:number;usd:number;stock:number;image?:string;images?:string[];colours?:{name:string;image?:string}[];variants?:Record<string,number>;sold?:number;description?:string};
const base:Record<string,[number,number]>={candle:[990,150],clothing:[2490,500],accessory:[1290,400],lifestyle:[990,250]};
const cost=(id:string,c:string)=>base[c][0]+((parseInt(id.split('-')[1])*7)%10)*base[c][1]-10;
const items=(catalog.assets as any[]).filter(a=>base[a.category]).map(a=>({id:a.id,title:a.title,category:a.category,inr:cost(a.id,a.category),usd:Math.round(cost(a.id,a.category)/83),stock:20}));
const combos=(catalog.assets as any[]).filter(a=>a.category==='quiz_result').map(a=>{
 const sum=(String(a.signature_pairings).match(/[a-z]+-\d+/g)||[]).reduce((t,id)=>t+(items.find(i=>i.id===id)?.inr||0),0),inr=Math.round(sum*.9/10)*10-10;
 return {id:a.id,title:a.title,category:'combo',inr,usd:Math.round(inr/83),stock:20};});
export const seed=[...items,...combos];
type C='products'|'orders'|'users'|'subs'|'resets'|'coupons'|'settings';
const uri=()=>process.env.MONGODB_URI,file='.data.json';
const load=():any=>{const d=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{products:[],orders:[],users:[],subs:[]};['subs','resets','coupons','settings'].forEach(k=>d[k]??=[]);seed.forEach(p=>{if(!d.products.some((x:any)=>x.id===p.id))d.products.push(p)});return d};
const save=(d:any)=>writeFileSync(file,JSON.stringify(d));
const match=(f:any)=>(x:any)=>Object.entries(f).every(([k,v])=>x[k]===v);
const g=globalThis as typeof globalThis&{__mongoReady?:Promise<unknown>};
async function model(c:C){
 const m=(n:C):mongoose.Model<any>=>mongoose.models[n]||mongoose.model(n,new mongoose.Schema(n==='users'?{email:{type:String,unique:true}}:{id:{type:String,unique:true}},{strict:false}),n);
 if(mongoose.connection.readyState!==1){
  g.__mongoReady??=mongoose.connect(uri()!,{serverSelectionTimeoutMS:10000}).then(()=>m('products').bulkWrite(seed.map(p=>({updateOne:{filter:{id:p.id},update:{$setOnInsert:p},upsert:true}})))).catch(e=>{g.__mongoReady=undefined;throw e});
  await g.__mongoReady;
 }
 return m(c);
}
export async function find(c:C,f:object={}):Promise<any[]>{
 if(!uri())return load()[c].filter(match(f));
 return JSON.parse(JSON.stringify(await (await model(c)).find(f).lean()));
}
export async function add(c:C,doc:any){
 if(!uri()){const d=load();d[c].push(doc);return save(d)}
 await (await model(c)).create(doc);
}
export async function set(c:C,f:object,patch:object){
 if(!uri()){const d=load();d[c].filter(match(f)).forEach((x:any)=>Object.assign(x,patch));return save(d)}
 await (await model(c)).updateOne(f,{$set:patch});
}
/** Change stock by n (per colour/size when the product has variants), never below zero. */
export async function stock(id:string,n:number,key?:string):Promise<boolean>{
 const [p]=await find('products',{id});if(!p)return false;
 const v=!!key&&!!p.variants&&Object.keys(p.variants).length>0;
 if(!uri()){const d=load(),q=d.products.find((x:any)=>x.id===id),cur=v?(q.variants[key!]||0):q.stock;if(cur+n<0)return false;q.stock+=n;if(v)q.variants[key!]=cur+n;save(d);return true}
 const m=await model('products');
 return !!(await m.findOneAndUpdate(v?{id,[`variants.${key}`]:{$gte:-n}}:{id,stock:{$gte:-n}},{$inc:v?{[`variants.${key}`]:n,stock:n}:{stock:n}}));
}
export const products=async()=>(await find('products')).filter((p:any)=>!p.deleted) as Item[];
export const statuses=['Placed','Confirmed','Packed','Shipped','Out for Delivery','Delivered','Cancelled','Returned'];
