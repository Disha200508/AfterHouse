export type Cur='inr'|'usd';
export function totals(sub:number,pct:number,cur:Cur){
 const off=Math.round(sub*pct/100),net=sub-off,tax=cur==='inr'?Math.round(net*.18):0,ship=cur==='inr'?(sub>=2999?0:99):(sub>=60?0:12);
 return {off,tax,ship,total:net+tax+ship};
}
export const money=(n:number,c:Cur)=>c==='inr'?'₹'+n.toLocaleString('en-IN'):'$'+n;
