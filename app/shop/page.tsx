import Shop from '@/components/Shop';
import {products,find} from '@/lib/db';
export const dynamic='force-dynamic';
export default async function Page(){const sold:Record<string,number>={};for(const o of await find('orders'))if(!['Cancelled','Returned'].includes(o.status))for(const i of o.items)sold[i.id]=(sold[i.id]||0)+i.qty;return <Shop items={(await products()).map(p=>({...p,sold:sold[p.id]||0}))}/>}
