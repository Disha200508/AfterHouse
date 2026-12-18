'use client';
import {useEffect,useState} from 'react';
import {useCart} from '@/lib/cart';
import {useWish} from '@/lib/wish';
const links=[['Shop','/shop'],['Quiz','/#quiz'],['Track','/track'],['Login','/account']];
export default function Navbar(){
 const w=useWish().ids.length,count=useCart().lines.reduce((t,l)=>t+l.qty,0);
 const [open,setOpen]=useState(false),[solid,setSolid]=useState(false);
 useEffect(()=>{const f=()=>setSolid(window.scrollY>20);f();addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[]);
 const items=links.map(([t,h])=><a key={h} href={h} onClick={()=>setOpen(false)} className="border-b border-transparent py-1 hover:border-brass hover:text-brass">{t}</a>);
 return <header className={`fixed inset-x-0 top-0 z-20 border-b transition-colors ${solid||open?'border-brass/40 bg-night/85 backdrop-blur':'border-transparent'}`}>
  <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-5 py-4 text-sm">
   <div><button className="md:hidden" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}</button><nav className="hidden gap-8 md:flex">{items}</nav></div>
   <a href="/" className="font-display text-xl tracking-[.25em] text-brass md:text-2xl">AFTERHOURS</a>
   <div className="flex justify-self-end gap-3"><a href="/shop">Search</a><a href="/wishlist">Wishlist ({w})</a><a href="/cart">Cart ({count})</a></div></div>
  {open&&<nav className="flex flex-col items-center gap-4 pb-6 font-display text-2xl md:hidden">{items}</nav>}
 </header>;
}
