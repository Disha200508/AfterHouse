'use client';
import {useState} from 'react';
import {motion,useScroll,useTransform,useReducedMotion} from 'framer-motion';
export default function CandleHero({headline,subline,about}:{headline?:string;subline?:string;about?:string}){
 const still=useReducedMotion();const {scrollY}=useScroll();
 const out=useTransform(scrollY,[40,240],[0,1]),lit=useTransform(out,v=>1-v);
 const [open,setOpen]=useState(false);
 return <section className="relative mx-auto grid min-h-[100svh] max-w-6xl items-center gap-6 px-5 pt-24 md:grid-cols-2">
  <div className="order-2 text-center md:order-1 md:text-left"><p className="text-xs uppercase tracking-[.3em] text-brass">Candles, clothing and gifts for after dark</p>
   <h1 className="mt-4 text-5xl leading-[1.05] md:text-7xl">{headline||'Everything for the hours after dark'}</h1>
   <p className="mt-5 max-w-lg text-lg leading-8">{about||'AFTERHOURS is a midnight lifestyle store. Hand-poured candles, silk and wool pieces, brass and crystal objects, and gifts chosen for the hours when the world goes quiet.'}</p>
   <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start"><a href="/shop" className="btn bg-burgundy">Shop the collection</a><a href="/#quiz" className="btn">Find your mood</a></div>
   <p className="mt-6 text-sm opacity-80">{subline||'Scroll to put out the flame. Touch the wick to smell it.'}</p></div>
  <div className="relative order-1 mx-auto w-full max-w-md md:order-2">
   <motion.div aria-hidden style={{opacity:still?1:lit,background:'radial-gradient(circle closest-side,rgba(232,160,70,.5),rgba(160,80,45,.18) 50%,transparent)'}} className="pointer-events-none absolute left-1/2 top-[25%] aspect-square w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"/>
   <svg viewBox="0 0 320 420" className="relative w-full" role="img" aria-label="A burgundy candle in a smoked glass jar">
    <defs>
     <linearGradient id="wax"><stop stopColor="#3a0f1c"/><stop offset=".35" stopColor="#8a2942"/><stop offset="1" stopColor="#25080f"/></linearGradient>
     <radialGradient id="fire" cy=".7"><stop stopColor="#fff8dc"/><stop offset=".55" stopColor="#ffbd4a"/><stop offset="1" stopColor="#d9601e"/></radialGradient>
    </defs>
    <ellipse cx="160" cy="392" rx="130" ry="14" fill="#000" opacity=".6"/>
    <path d="M70 205V355Q160 385 250 355V205Z" fill="url(#wax)"/>
    <ellipse cx="160" cy="205" rx="90" ry="17" fill="#7a2439"/><ellipse cx="160" cy="207" rx="40" ry="7" fill="#4d1221"/>
    <path d="M62 160V365Q62 385 160 392Q258 385 258 365V160" fill="#ffffff0a" stroke="#C3A368" strokeOpacity=".55"/>
    <ellipse cx="160" cy="160" rx="98" ry="19" fill="none" stroke="#C3A368" strokeWidth="2"/>
    <path d="M78 180V350" stroke="#fff" strokeOpacity=".18" strokeWidth="7" strokeLinecap="round"/>
    <path d="M160 208Q158 192 163 178" stroke="#1b1010" strokeWidth="4" fill="none" strokeLinecap="round"/>
    <motion.g style={{opacity:still?1:lit}}><motion.path d="M162 92C178 122 186 142 178 162C172 180 150 180 146 162C141 142 152 122 162 92Z" fill="url(#fire)" style={{originY:1}} animate={still?{}:{scaleY:[1,1.07,.96,1],skewX:[0,2,-2,0]}} transition={{duration:1.8,repeat:Infinity}}/></motion.g>
    {!still&&<motion.g style={{opacity:out}} fill="none" stroke="#EFE6D6" strokeLinecap="round">{[0,1,2].map(i=><motion.path key={i} d="M163 176C135 145 190 120 160 88S180 40 158 8" strokeWidth={2+i} animate={{pathLength:[0,1],opacity:[0,.5,0],x:[0,(i-1)*18]}} transition={{duration:4,repeat:Infinity,delay:i*1.3}}/>)}</motion.g>}
   </svg>
   <button aria-label="Show scent notes" aria-expanded={open} onClick={()=>setOpen(!open)} className="absolute left-[38%] top-[21%] h-[28%] w-[24%] rounded-full"/>
   {open&&<ul role="status" className="absolute inset-x-0 top-0 flex flex-wrap justify-center gap-2">{['Black cherry','Clove','Dark plum','Vetiver'].map((n,i)=><motion.li key={n} initial={still?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*.12}} className="rounded-full border border-brass/60 bg-night/70 px-3 py-1 text-sm">{n}</motion.li>)}</ul>}
  </div>
  <ul className="order-3 grid gap-3 border-t border-brass/40 py-6 text-center text-sm md:col-span-2 md:grid-cols-3"><li>Hand-poured candles in smoked glass</li><li>Free shipping in India over ₹2,999</li><li>Delivered across India and worldwide</li></ul>
 </section>;
}
