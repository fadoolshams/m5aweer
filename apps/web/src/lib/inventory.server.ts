import path from 'node:path';
import os from 'node:os';

/** Live stock quantities from the Hostinger store admin (the same numbers the dashboard shows). */

const API = 'https://developers.hostinger.com/api';
const KEY = (): string => process.env.HOSTINGER_API_TOKEN ?? process.env.ECOMMERCE_API_KEY ?? '';
const STORE = (): string => {
	const envStore = process.env.ECOMMERCE_STORE_ID ?? '';
	return envStore.startsWith('store_') ? envStore : 'store_01MAEN1Y40S7TCRX12SFZA8YAC';
};

type VariantStock = { id: string; manage: boolean; qty: number };

let cache: { at: number; map: Map<string, Map<string, VariantStock>> } | null = null;
const TTL = 60 * 1000;

export async function inventoryMap(force = false): Promise<Map<string, Map<string, VariantStock>>> {
	if (!force && cache && Date.now() - cache.at < TTL) return cache.map;
	const map = new Map<string, Map<string, VariantStock>>();
	const key = KEY();
	if (!key) return map;

	for (let page = 1; page <= 10; page += 1) {
		try {
			const response = await fetch(`${API}/ecommerce/v1/stores/${STORE()}/products?per_page=100&page=${page}&include=variants`, {
				headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
			});
			if (!response.ok) break;
			const payload = (await response.json()) as { data?: Record<string, unknown>[] } | Record<string, unknown>[];
			const products = Array.isArray(payload) ? payload : (payload.data ?? []);
			for (const product of products) {
				const variants = Array.isArray(product.variants) ? (product.variants as Record<string, unknown>[]) : [];
				const inner = new Map<string, VariantStock>();
				for (const variant of variants) {
					inner.set(String(variant.id ?? ''), {
						id: String(variant.id ?? ''),
						manage: variant.manage_inventory === true,
						qty: Math.max(0, Number(variant.inventory_quantity ?? 0) || 0),
					});
				}
				map.set(String(product.id ?? ''), inner);
			}
			if (products.length < 100) break;
		} catch {
			break;
		}
	}
	cache = { at: Date.now(), map };
	return map;
}

/** Remaining units for a product/variant (null when inventory is not tracked). */
export async function stockFor(productId: string, variantId: string): Promise<number | null> {
	const map = await inventoryMap();
	const variant = map.get(productId)?.get(variantId) ?? map.get(productId)?.values().next().value;
	if (!variant) return null;
	return variant.manage ? variant.qty : null;
}

/** Decrements a variant's inventory after a paid order. Best effort; never throws. */
export async function decrementStock(productId: string, variantId: string, quantity: number): Promise<boolean> {
	const key = KEY();
	if (!key || !productId || quantity <= 0) return false;
	try {
		const map = await inventoryMap();
		const entry = map.get(productId)?.get(variantId) ?? map.get(productId)?.values().next().value;
		if (!entry || !entry.manage) return false;
		const next = Math.max(0, entry.qty - quantity);
		const response = await fetch(`${API}/ecommerce/v1/stores/${STORE()}/products/${productId}/variants/batch`, {
			method: 'PATCH',
			headers: { Authorization: `Bearer ${key}`, Accept: 'application/json', 'Content-Type': 'application/json' },
			body: JSON.stringify({ variants: [{ variant_id: entry.id, inventory_quantity: next }] }),
		});
		if (response.ok) {
			entry.qty = next;
			return true;
		}
	} catch {
		/* best effort */
	}
	return false;
}

/** Increments a variant's inventory back (undoing a paid order). Best effort; never throws. */
export async function incrementStock(productId: string, variantId: string, quantity: number): Promise<boolean> {
	const key = KEY();
	if (!key || !productId || quantity <= 0) return false;
	try {
		const map = await inventoryMap(true);
		const entry = map.get(productId)?.get(variantId) ?? map.get(productId)?.values().next().value;
		if (!entry || !entry.manage) return false;
		const next = entry.qty + quantity;
		const response = await fetch(`${API}/ecommerce/v1/stores/${STORE()}/products/${productId}/variants/batch`, {
			method: 'PATCH',
			headers: { Authorization: `Bearer ${key}`, Accept: 'application/json', 'Content-Type': 'application/json' },
			body: JSON.stringify({ variants: [{ variant_id: entry.id, inventory_quantity: next }] }),
		});
		if (response.ok) {
			entry.qty = next;
			return true;
		}
	} catch {
		/* best effort */
	}
	return false;
}

export const ordersDataDir = (): string => process.env.ORDERS_DIR ?? path.join(os.homedir(), 'makhawir-orders');
