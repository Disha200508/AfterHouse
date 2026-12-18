export const art=(p:string|{id:string;image?:string})=>{const n=typeof p==='string'?p:p.image||p.id;return {backgroundImage:`url(${n.startsWith('http')?n:`/images/products/${n}.webp`}),linear-gradient(160deg,#2A1326,#0C080C)`}};
export const rs=(n:number)=>'₹'+n.toLocaleString('en-IN');
