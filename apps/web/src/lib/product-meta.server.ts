import type { ProductListItem } from '@/api/ecommerce-api';
import { readAdminData } from '@/lib/admin-data.server';
import { inventoryMap } from '@/lib/inventory.server';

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
	let meta: Record<string, { images?: string[]; draft?: boolean }> = {};
	try {
		meta = (readAdminData().productMeta ?? {}) as Record<string, { images?: string[]; draft?: boolean }>;
	} catch {
		return products;
	}
	return products.filter(product => meta[product.id]?.draft !== true).map(product => {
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


/** Marks products whose tracked stock reached zero as sold out (storefront shows «نفدت الكمية»). */
export async function applyStockAvailability<T extends ProductListItem>(products: T[]): Promise<T[]> {
	let stock: Awaited<ReturnType<typeof inventoryMap>>;
	try {
		stock = await inventoryMap();
	} catch {
		return products;
	}
	return products.map(product => {
		const variants = stock.get(product.id);
		if (!variants) return product;
		const tracked = [...variants.values()].filter(variant => variant.manage);
		if (!tracked.length) return product;
		const total = tracked.reduce((sum, variant) => sum + variant.qty, 0);
		if (total > 0) return product;
		return { ...product, soldOut: true, purchasable: false };
	});
}
