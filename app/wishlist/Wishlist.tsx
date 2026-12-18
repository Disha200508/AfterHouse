'use client';
import Link from 'next/link';
import type {Item} from '@/lib/db';
import Grid from '@/components/Grid';
import {useWish} from '@/lib/wish';
export default function Wishlist({items}:{items:Item[]}){
 const {ids}=useWish(),list=items.filter(p=>ids.includes(p.id));
 return <main className="mx-auto max-w-6xl px-5 pb-20 pt-28"><h1 className="font-display text-4xl">Wishlist</h1>
  {list.length?<Grid items={list}/>:<p className="mt-4">Nothing saved yet. <Link href="/shop" className="underline">Browse the collection</Link></p>}</main>;
}
