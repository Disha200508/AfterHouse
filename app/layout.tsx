import {subscribe} from './actions';
import Navbar from '@/components/Navbar';
import './globals.css';
const cols:[string,[string,string][]][]=[['Shop',[['All products','/shop'],['Mood quiz','/#quiz'],['Wishlist','/wishlist']]],['Help',[['Track an order','/track'],['FAQ','/info/faq'],['Shipping','/info/shipping'],['Returns','/info/returns'],['Contact','/info/contact']]],['Company',[['About','/info/about'],['Privacy','/info/privacy'],['Terms','/info/terms']]]];
export const metadata={title:'AFTERHOURS | Made for midnight',description:'Candles, clothing and gifts for the hours after dark.'};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Manrope:wght@400;600&display=swap"/></head><body><Navbar/>{children}<footer className="border-t border-brass/50 px-5 py-14 text-sm"><div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-5">
  <div className="md:col-span-2"><p className="font-display text-3xl tracking-[.25em] text-brass">AFTERHOURS</p><p className="mt-3 max-w-sm leading-7">Candles, clothing and small objects for the quiet hours after dark.</p>
   <form action={subscribe} className="mt-5 flex max-w-md gap-2"><input name="email" type="email" required aria-label="Email for the newsletter" placeholder="Your email" className="flex-1 border border-brass/50 bg-night p-3"/><button className="btn">Join the list</button></form>
   <p className="mt-2 text-xs opacity-70">First word on new candles and limited combos. No spam.</p></div>
  {cols.map(([h,ls])=><nav key={h} aria-label={h}><h2 className="font-display text-xl text-brass">{h}</h2><ul className="mt-3 space-y-2">{ls.map(([t,u])=><li key={u}><a href={u} className="hover:text-brass">{t}</a></li>)}</ul></nav>)}
 </div><p className="mx-auto mt-12 max-w-6xl border-t border-brass/30 pt-6 text-xs">© 2026 AFTERHOURS. All rights reserved.</p></footer></body></html>;
}
