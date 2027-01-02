import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { getProducts, EcommerceApiError } from '@/api/ecommerce-api';
import { readAdminData } from '@/lib/admin-data.server';
import { applyAdminProductMeta, applyStockAvailability } from '@/lib/product-meta.server';
import { categoryNameKeys } from '@/constants/brand';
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
	const admin = readAdminData();
	const banner = (admin.settings.banners ?? []).find(entry => entry.active !== false);
	const bannerSlides = (banner?.slides ?? [])
		.filter(slide => slide.active !== false && slide.image)
		.map(slide => ({ image: slide.image, to: '/shop' }));
	const seenTiles = new Set<string>();
	const categoryTiles = (admin.categories ?? [])
		.filter(category => category.active !== false && category.image && !category.parentId)
		.filter(category => {
			if (seenTiles.has(category.name)) return false;
			seenTiles.add(category.name);
			return true;
		})
		.map(category => ({ title: category.name, titleKey: categoryNameKeys[category.name], image: category.image as string }));

	try {
		const { products } = await getProducts({
			limit: 200,
			exclude_types: 'subscription',
		});

		const all = await applyStockAvailability(applyAdminProductMeta(products));
		// Newest first (a newly added product leads the homepage); sold-out items move to the end.
		const sorted = [...all].sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''));
		const ordered = [...sorted.filter(product => !product.soldOut), ...sorted.filter(product => product.soldOut)].slice(0, 8);
		return { products: ordered, error: false, bannerSlides, categoryTiles };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) {
			throw new Response('غير موجود', { status: 404 });
		}

		return { products: [], error: true, bannerSlides, categoryTiles };
	}
}

export default function Home({ loaderData }: Route.ComponentProps) {
	return (
		<main>
			<Hero />
			<NewArrivals products={loaderData.products} error={loaderData.error} />
			<Categories tiles={loaderData.categoryTiles} />
			<PromoBanner slides={loaderData.bannerSlides} />
			<Recommendations products={loaderData.products} />
			<InfoCards />
		</main>
	);
}
