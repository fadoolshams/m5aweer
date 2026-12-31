import { readAdminData } from '@/lib/admin-data.server';
import {
	createStoreProduct,
	deleteStoreProduct,
	listStoreProducts,
	updateStoreProduct,
	type NewStoreProduct,
	type StoreProductPatch,
} from '@/lib/store.server';

type LowStockPayload = { ok: true; total: number; tracked: number; items: { title: string; stock: number }[] };
let lowStockCache: { at: number; payload: LowStockPayload } | null = null;
const LOW_STOCK_TTL = 10 * 60 * 1000;

/**
 * AI connection endpoint: lets a connected AI assistant (Hermes) add or edit real products.
 * Every call must carry the token saved in الإعدادات → إعدادات عامة → الذكاء الاصطناعي.
 */
export async function action({ request }: { request: Request }) {
	const body = (await request.json().catch(() => null)) as
		| {
				token?: string;
				action?: string;
				page?: number;
				id?: string;
				product?: Partial<NewStoreProduct>;
				patch?: Partial<StoreProductPatch>;
		  }
		| null;
	if (!body) return Response.json({ ok: false, error: 'bad-request' }, { status: 400 });

	const ai = readAdminData().settings.ai;
	if (!ai?.enabled || !ai.token || body.token !== ai.token) {
		return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
	}

	const fail = (error: string | undefined, status = 502) => Response.json({ ok: false, error: error ?? 'error' }, { status });

	switch (body.action) {
		case 'ping':
			return Response.json({
				ok: true,
				store: process.env.WEBSITE_DOMAIN ?? '',
				actions: ['ping', 'product-list', 'low-stock', 'product-add', 'product-update', 'product-delete'],
			});
		case 'low-stock': {
			if (lowStockCache && Date.now() - lowStockCache.at < LOW_STOCK_TTL) {
				return Response.json(lowStockCache.payload);
			}
			const api = 'https://developers.hostinger.com/api';
			const key = process.env.HOSTINGER_API_TOKEN ?? process.env.ECOMMERCE_API_KEY ?? '';
			const envStore = process.env.ECOMMERCE_STORE_ID ?? '';
			const store = envStore.startsWith('store_') ? envStore : 'store_01MAEN1Y40S7TCRX12SFZA8YAC';
			const response = await fetch(`${api}/ecommerce/v1/stores/${store}/products?per_page=100&page=1&include=variants`, {
				headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
			});
			if (!response.ok) {
				if (lowStockCache) return Response.json({ ...lowStockCache.payload, stale: true });
				return fail(`store ${response.status}`);
			}
			const payload = (await response.json()) as { data?: Record<string, unknown>[] } | Record<string, unknown>[];
			const products = Array.isArray(payload) ? payload : (payload.data ?? []);
			const rows = products.map(product => {
				const variants = Array.isArray(product.variants) ? (product.variants as Record<string, unknown>[]) : [];
				const tracked = variants.some(variant => variant.manage_inventory === true);
				const stock = variants.reduce(
					(sum, variant) => sum + (variant.manage_inventory === true ? Number(variant.inventory_quantity ?? 0) || 0 : 0),
					0,
				);
				return { title: String(product.title ?? product.name ?? 'منتج'), stock, tracked };
			});
			rows.sort((a, b) => a.stock - b.stock);
			const result: LowStockPayload = {
				ok: true,
				total: rows.length,
				tracked: rows.filter(item => item.tracked).length,
				items: rows.filter(item => item.tracked && item.stock <= 3).slice(0, 20).map(item => ({ title: item.title, stock: item.stock })),
			};
			lowStockCache = { at: Date.now(), payload: result };
			return Response.json(result);
		}
		case 'product-list': {
			const result = await listStoreProducts(Number(body.page) || 1, 100);
			return result.ok ? Response.json({ ok: true, items: result.items ?? [] }) : fail(result.error);
		}
		case 'product-add': {
			const p = body.product;
			if (!p?.name || typeof p.priceInCents !== 'number') {
				return Response.json({ ok: false, error: 'name و priceInCents مطلوبان' }, { status: 400 });
			}
			const result = await createStoreProduct({
				name: p.name,
				priceInCents: p.priceInCents,
				description: p.description,
				sku: p.sku,
				stock: p.stock,
				weightKg: p.weightKg,
				status: p.status,
				imageUrl: p.imageUrl,
			});
			return result.ok ? Response.json(result) : fail(result.error);
		}
		case 'product-update': {
			if (!body.id) return Response.json({ ok: false, error: 'id مطلوب' }, { status: 400 });
			const result = await updateStoreProduct(body.id, body.patch ?? {});
			return result.ok ? Response.json(result) : fail(result.error);
		}
		case 'product-delete': {
			if (!body.id) return Response.json({ ok: false, error: 'id مطلوب' }, { status: 400 });
			const result = await deleteStoreProduct(body.id);
			return result.ok ? Response.json(result) : fail(result.error);
		}
		default:
			return Response.json({ ok: false, error: 'action غير معروف' }, { status: 400 });
	}
}
