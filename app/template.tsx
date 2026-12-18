'use client';
import {motion,useReducedMotion} from 'framer-motion';
export default function Template({children}:{children:React.ReactNode}){
 const still=useReducedMotion();
 return <motion.div initial={still?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.45,ease:'easeOut'}}>{children}</motion.div>;
}
