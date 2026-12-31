import type { Route } from './+types/cart';
import { seo } from '@/lib/seo';
import { heroImage } from '@/constants/brand';
import { CartContent } from '@/components/cart/cart-content';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'سلة التسوق | مخاوير العين',description:'راجعي المخاوير التي اخترتها وعدّلي الكميات قبل الانتقال لإتمام طلبك.',image:heroImage,noindex:true});}
export default function CartPage(){return <main><CartContent/></main>;}
