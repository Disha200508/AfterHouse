import {products,find} from '@/lib/db';
import {user} from '@/lib/auth';
import Cart from './Cart';
export const dynamic='force-dynamic';
export default async function Page(){
 const u=await user(),[d]=u&&!u.admin?await find('users',{email:u.email}):[];
 return <Cart items={await products()} email={u?.email||''} saved={d?.addrs||(d?.addr?[d.addr]:[])}/>;
}
