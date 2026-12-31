import { json, withApi } from '@/lib/api.server';
import { getProducts } from '@/api/ecommerce-api';
import { toAvailabilityProduct } from '@/lib/availability';

/**
 * Public catalogue summary used by the availability checker & Instagram bot.
 *
 * Availability comes from the live inventory quantities shown in the dashboard
 * (Hostinger developers API, authenticated, `include=variants`), so a product that
 * has "متبقي 1" in the dashboard is reported available here — and the storefront flag
 * is only used as a fallback when a variant is not stock-tracked.
 */

type InventoryEntry = { qty: number; tracked: number; variants: number };

let inventoryCache: { at: number; map: Map<string, InventoryEntry> } | null = null;

async function loadInventory(): Promise<Map<string, InventoryEntry>> {
	if (inventoryCache && Date.now() - inventoryCache.at < 5 * 60 * 1000) return inventoryCache.map;
	const map = new Map<string, InventoryEntry>();
	const key = process.env.HOSTINGER_API_TOKEN ?? process.env.ECOMMERCE_API_KEY ?? '';
	const envStore = process.env.ECOMMERCE_STORE_ID ?? '';
	const store = envStore.startsWith('store_') ? envStore : 'store_01MAEN1Y40S7TCRX12SFZA8YAC';
	if (!key) return map;

	for (let page = 1; page <= 10; page += 1) {
		let payload: { data?: Record<string, unknown>[] } | Record<string, unknown>[];
		try {
			const response = await fetch(
				`https://developers.hostinger.com/api/ecommerce/v1/stores/${store}/products?per_page=100&page=${page}&include=variants`,
				{ headers: { Authorization: `Bearer ${key}`, Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' } },
			);
			if (!response.ok) break;
			payload = (await response.json()) as { data?: Record<string, unknown>[] } | Record<string, unknown>[];
		} catch {
			break;
		}
		const products = Array.isArray(payload) ? payload : (payload.data ?? []);
		for (const product of products) {
			const variants = Array.isArray(product.variants) ? (product.variants as Record<string, unknown>[]) : [];
			const tracked = variants.filter(variant => variant.manage_inventory === true);
			const qty = tracked.reduce((sum, variant) => sum + Math.max(0, Number(variant.inventory_quantity ?? 0) || 0), 0);
			map.set(String(product.id ?? ''), { qty, tracked: tracked.length, variants: variants.length });
		}
		if (products.length < 100) break;
	}

	inventoryCache = { at: Date.now(), map };
	return map;
}

const availabilityCatalog = withApi(async () => {
	const { products } = await getProducts({ limit: 200, exclude_types: 'subscription' });
	const inventory = await loadInventory();

	return json({
		products: products
			.filter(product => product.type.value !== 'booking' && product.type.value !== 'donation')
			.map(product => {
				const base = toAvailabilityProduct(product);
				const entry = inventory.get(product.id);
				if (!entry) return base;
				// Every variant is stock-tracked: quantity decides availability, exactly like the dashboard.
				if (entry.variants > 0 && entry.tracked === entry.variants) {
					return { ...base, available: entry.qty > 0, stockCount: entry.qty };
				}
				// Partly/untracked variants: keep the storefront flag, but a positive quantity still counts.
				return { ...base, available: base.available || entry.qty > 0 };
			}),
	});
});

export const loader = availabilityCatalog;
