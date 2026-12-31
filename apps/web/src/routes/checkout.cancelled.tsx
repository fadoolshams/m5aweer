import type { Route } from './+types/checkout.cancelled';
import { seo } from '@/lib/seo';
import { heroImage } from '@/constants/brand';
import { CheckoutResult } from '@/components/cart/checkout-result';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'متابعة طلبك | مخاوير العين',description:'لم يتم الدفع، ومخاويرك المختارة ما زالت محفوظة في السلة لتتمكني من متابعة طلبك.',image:heroImage,noindex:true});}
export default function Cancelled(){return <main><CheckoutResult success={false}/></main>;}
