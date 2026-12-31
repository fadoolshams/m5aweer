import type { Route } from './+types/shop';
import { getProducts, EcommerceApiError } from '@/api/ecommerce-api';
import { applyAdminProductMeta } from '@/lib/product-meta.server';
import { Catalog } from '@/components/shop/catalog';
import { seo } from '@/lib/seo';
import { heroImage } from '@/constants/brand';
import { isCatalogSort, type CatalogFilters } from '@/lib/catalog';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo({ matches, location }, {
		title: 'المتجر | مخاوير العين',
		description: 'تصفحي تشكيلة مخاوير العين بألوانها وتطريزاتها المتنوعة. اكتشفي تفاصيل كل مخور، قارني الأسعار، واختاري القطعة المناسبة لإطلالتك بكل سهولة.',
		image: heroImage,
		jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'المتجر' },
	});
}

export async function loader({ url }: Route.LoaderArgs) {
	const q = url.searchParams.get('q')?.trim() ?? '';
	const category = url.searchParams.get('category')?.trim() || undefined;
	const sortParam = url.searchParams.get('sort');
	const minParam = url.searchParams.get('min');
	const maxParam = url.searchParams.get('max');
	const min = minParam != null && minParam !== '' && Number.isFinite(Number(minParam)) ? Number(minParam) : undefined;
	const max = maxParam != null && maxParam !== '' && Number.isFinite(Number(maxParam)) ? Number(maxParam) : undefined;

	const query: CatalogFilters = {
		query: q || undefined,
		category,
		sort: isCatalogSort(sortParam) ? sortParam : 'newest',
		min,
		max,
	};

	try {
		const { products } = await getProducts({ limit: 200, exclude_types: 'subscription' });

		return { products: applyAdminProductMeta(products), error: false, query };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) {
			throw new Response('غير موجود', { status: 404 });
		}

		return { products: [], error: true, query };
	}
}

export default function Shop({ loaderData }: Route.ComponentProps) {
	return (
		<main className="shop-page">
			<Catalog
				key={JSON.stringify(loaderData.query)}
				products={loaderData.products}
				error={loaderData.error}
				initial={loaderData.query}
			/>
		</main>
	);
}
