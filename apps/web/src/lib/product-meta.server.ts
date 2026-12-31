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
		const seen = new Set<string>();
		const lead = extra.filter(url => (seen.has(keyOf(url)) ? false : (seen.add(keyOf(url)), true)));
		const rest = product.images.filter(image => (seen.has(keyOf(image.url)) ? false : (seen.add(keyOf(image.url)), true)));
		// Dashboard-saved images come first so a freshly added image shows as the cover and first gallery photo.
		const merged = [...lead.map((url, index) => ({ url, order: index, type: '' })), ...rest.map(image => ({ ...image, order: lead.length + image.order }))];
		return { ...product, image: merged[0]?.url ?? product.image, images: merged };
	});
}
