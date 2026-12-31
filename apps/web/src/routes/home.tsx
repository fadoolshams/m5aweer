import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { getProducts, EcommerceApiError } from '@/api/ecommerce-api';
import { heroImage } from '@/constants/brand';
import { Hero } from '@/components/home/hero';
import { NewArrivals } from '@/components/home/new-arrivals';
import { Categories } from '@/components/home/categories';
import { PromoBanner } from '@/components/home/promo-banner';
import { Recommendations } from '@/components/home/recommendations';
import { InfoCards } from '@/components/home/info-cards';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'مخاوير العين | أصالة تنسج الأناقة',
		description: 'اكتشفي تشكيلة مخاوير العين للنساء؛ ألوان راقية وتطريز يحتفي بروح التراث، لإطلالة أنثوية مميزة. تصفحي المخاوير واختاري ما يشبه ذوقك.',
		image: heroImage,
		jsonLd: [
			{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'مخاوير العين' },
			{ '@context': 'https://schema.org', '@type': 'Organization', name: 'مخاوير العين' },
		],
	});
}

export async function loader() {
	try {
		const { products } = await getProducts({
			limit: 8,
			exclude_types: 'subscription',
			sort_by: 'order',
			order: 'ASC',
		});

		return { products, error: false };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) {
			throw new Response('غير موجود', { status: 404 });
		}

		return { products: [], error: true };
	}
}

export default function Home({ loaderData }: Route.ComponentProps) {
	return (
		<main>
			<Hero />
			<NewArrivals products={loaderData.products} error={loaderData.error} />
			<Categories />
			<PromoBanner />
			<Recommendations products={loaderData.products} />
			<InfoCards />
		</main>
	);
}
