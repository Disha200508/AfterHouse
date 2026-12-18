import type {MetadataRoute} from 'next';
import {products} from '@/lib/db';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const b=process.env.SITE_URL||'http://localhost:3000';return ['','/shop','/info/about','/info/faq'].map(u=>({url:b+u})).concat((await products()).map(p=>({url:`${b}/product/${p.id}`})))}
