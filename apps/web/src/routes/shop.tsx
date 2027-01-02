import type { Route } from './+types/shop';
import { getProducts, EcommerceApiError } from '@/api/ecommerce-api';
import { applyAdminProductMeta, applyStockAvailability } from '@/lib/product-meta.server';
import { readAdminData } from '@/lib/admin-data.server';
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

	const admin = readAdminData();
	const shopCategories = (admin.categories ?? [])
		.filter(entry => entry.active !== false)
		.map(entry => ({ id: entry.id, name: entry.name, parentId: entry.parentId ?? null, productIds: entry.productIds ?? [] }));
	const categoryMap: Record<string, string[]> = {};
	for (const category of admin.categories ?? []) {
		if (category.active === false) continue;
		categoryMap[category.name] = [...(category.productIds ?? [])];
	}
	const featuredCategory = (admin.categories ?? []).find(category => category.name === 'المخاوير المميزة');
	for (const [productId, meta] of Object.entries(admin.productMeta ?? {})) {
		if (featuredCategory && (meta as { featured?: boolean }).featured) {
			categoryMap[featuredCategory.name] = [...(categoryMap[featuredCategory.name] ?? []), productId];
		}
		const ids = (meta as { categoryIds?: string[] }).categoryIds ?? ((meta as { categoryId?: string }).categoryId ? [(meta as { categoryId?: string }).categoryId as string] : []);
		for (const id of ids) {
			const category = (admin.categories ?? []).find(entry => entry.id === id);
			if (!category) continue;
			const list = categoryMap[category.name] ?? [];
			if (!list.includes(productId)) list.push(productId);
			categoryMap[category.name] = list;
		}
	}

	try {
		const { products } = await getProducts({ limit: 200, exclude_types: 'subscription' });
		const metaProducts = await applyStockAvailability(applyAdminProductMeta(products));
		// Keep only categories that actually reference products in the live catalogue;
		// stale ids (from an older import) fall back to the keyword rules in lib/catalog.
		const liveIds = new Set(metaProducts.map(product => product.id));
		const verifiedMap: Record<string, string[]> = {};
		for (const [name, ids] of Object.entries(categoryMap)) {
			const live = ids.filter(id => liveIds.has(id));
			if (live.length) verifiedMap[name] = live;
		}

		return { products: metaProducts, error: false, query, categoryMap: verifiedMap, categories: shopCategories };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) {
			throw new Response('غير موجود', { status: 404 });
		}

		return { products: [], error: true, query, categoryMap, categories: shopCategories };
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
				categoryMap={loaderData.categoryMap}
				categories={loaderData.categories}
			/>
		</main>
	);
}
