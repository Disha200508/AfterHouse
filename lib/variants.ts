export const vkey=(c='',s='')=>`${c}|${s}`.replace(/[^A-Za-z0-9|]/g,'_');
export const sizesOf=(cat:string)=>cat==='clothing'?['S','M','L','XL']:[];
export const variantsOf=(p:{category:string;colours?:{name:string}[]})=>{
 const cs=p.colours?.length?p.colours.map(c=>c.name):[''],ss=sizesOf(p.category);
 return cs.flatMap(c=>(ss.length?ss:['']).map(s=>({c,s,key:vkey(c,s)})));
};
