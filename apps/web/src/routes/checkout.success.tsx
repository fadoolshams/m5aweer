import type { Route } from './+types/checkout.success';
import { seo } from '@/lib/seo';
import { heroImage } from '@/constants/brand';
import { CheckoutResult } from '@/components/cart/checkout-result';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'شكرًا لطلبك | مخاوير العين',description:'شكرًا لاختيارك مخاوير العين. تحققي من بريدك الإلكتروني للاطلاع على تفاصيل طلبك.',image:heroImage,noindex:true});}
export default function Success(){return <main><CheckoutResult success/></main>;}
