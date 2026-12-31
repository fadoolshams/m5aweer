import type { ProductListItem } from '@/api/ecommerce-api';
import { readAdminData } from '@/lib/admin-data.server';

const keyOf = (url: string): string => {
	try {
		return url.startsWith('http') ? new URL(url).pathname : url;
	} catch {
		return url;
	}
};

/**
 * Merges images saved from the dashboard (productMeta.images) into the storefront catalogue,
 * so an image added in the dashboard shows on the site even before the store API echoes it.
 */
export function applyAdminProductMeta<T extends ProductListItem>(products: T[]): T[] {
	let meta: Record<string, { images?: string[] }> = {};
	try {
		meta = (readAdminData().productMeta ?? {}) as Record<string, { images?: string[] }>;
	} catch {
		return products;
	}
	return products.map(product => {
		const extra = (meta[product.id]?.images ?? []).filter(url => typeof url === 'string' && url.trim().length > 4);
		if (!extra.length) return product;
		const seen = new Set(product.images.map(image => keyOf(image.url)));
		const merged = [...product.images, ...extra.filter(url => !seen.has(keyOf(url))).map(url => ({ url, order: product.images.length, type: '' }))];
		const first = merged[0]?.url ?? product.image;
		return { ...product, image: product.image || first, images: merged };
	});
}
