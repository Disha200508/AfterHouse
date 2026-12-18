import {products} from '@/lib/db';
import Wishlist from './Wishlist';
export const dynamic='force-dynamic';
export default async function Page(){return <Wishlist items={await products()}/>}
