import {cookies} from 'next/headers';
import {createHmac,randomBytes,scryptSync,timingSafeEqual} from 'crypto';
const secret=process.env.AUTH_SECRET||randomBytes(32).toString('hex');
export const sign=(v:string)=>createHmac('sha256',secret).update(v).digest('hex');
export const hash=(pw:string,salt=randomBytes(16).toString('hex'))=>salt+':'+scryptSync(pw,salt,32).toString('hex');
export const check=(pw:string,h:string)=>timingSafeEqual(Buffer.from(hash(pw,h.split(':')[0])),Buffer.from(h));
export async function start(email:string,admin=false){
 const v=Buffer.from(JSON.stringify({email,admin,exp:Date.now()+6048e5})).toString('base64url');
 (await cookies()).set('session',v+'.'+sign(v),{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:604800});
}
export async function user():Promise<{email:string;admin:boolean}|null>{
 const [v,s]=((await cookies()).get('session')?.value||'').split('.');
 if(!v||s!==sign(v))return null;
 const u=JSON.parse(Buffer.from(v,'base64url').toString());return u.exp>Date.now()?u:null;
}
