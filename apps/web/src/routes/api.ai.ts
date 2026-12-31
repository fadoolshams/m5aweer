import { readAdminData, saveSettings, type ShopSettings } from '@/lib/admin-data.server';
import { listOrders } from '@/lib/orders.server';
import { formatAmount } from '@/lib/notify.server';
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
				settings?: Record<string, unknown>;
				banners?: unknown[];
				section?: string;
				limit?: number;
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
				actions: ['ping', 'product-list', 'low-stock', 'product-add', 'product-update', 'product-delete', 'category-list', 'settings-get', 'settings-update', 'banners-get', 'banners-update', 'orders-list', 'sales-summary'],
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
		case 'category-list': {
			const data = readAdminData();
			const categories = (data.categories ?? []).map(category => ({
				name: category.name,
				products: category.productIds?.length ?? 0,
				active: category.active !== false,
			}));
			const summary = `التصنيفات (${categories.length}):\n${categories.map(c => `• ${c.name} — ${c.products} منتج`).join('\n') || 'لا توجد'}`;
			return Response.json({ ok: true, categories, summary });
		}
		case 'settings-get': {
			const data = readAdminData();
			const settings = data.settings;
			const general = (settings.generalCfg ?? {}) as Record<string, unknown>;
			const shipping = settings.shipping;
			const payment = settings.payment;
			const summary = [
				`اسم المتجر: ${String(general.storeName ?? '')}`,
				`هاتف المتجر: ${String(general.storePhone ?? '')} — البريد: ${String(general.storeEmail ?? '')}`,
				`العنوان: ${String(general.storeAddress ?? '')}`,
				`الشحن داخل البحرين: ${shipping?.localCarrier?.name || 'غير محدد'} — الرسوم ${Number(shipping?.localCarrier?.fee ?? 0)} د.ب — المدة ${shipping?.localCarrier?.days || 'غير محددة'} — ${shipping?.localCarrier?.enabled === false ? 'معطّل' : 'مفعّل'}`,
				`مدن الشحن: ${(shipping?.countries ?? []).map(c => c.name).join('، ') || 'لا توجد'}`,
				`الدفع: Tap ${payment?.tapEnabled ? 'مفعّل' : 'معطّل'}، الدفع عند الاستلام ${payment?.cod ? 'مفعّل' : 'معطّل'}، رابط الدفع ${payment?.payByLink ? 'مفعّل' : 'معطّل'}`,
				`العملات: ${(settings.currencies ?? []).map(c => `${c.code}${c.isDefault ? ' (افتراضية)' : ''}${c.active === false ? ' معطّلة' : ''}`).join('، ') || 'BHD'}`,
				`الإعلان العلوي: ${String(settings.announcement ?? '').trim() || 'لا يوجد'}`,
			].join('\n');
			return Response.json({ ok: true, summary, section: body.section });
		}
		case 'settings-update': {
			const patch = (body.settings ?? {}) as Record<string, unknown>;
			const allowedSections = ['generalCfg', 'shipping', 'payment', 'currencies', 'announcement'] as const;
			const next: Partial<ShopSettings> = {};
			const data = readAdminData();
			for (const section of allowedSections) {
				if (!(section in patch)) continue;
				if (section === 'announcement') {
					next.announcement = typeof patch.announcement === 'string' ? patch.announcement : (patch.announcement as { text?: string })?.text ?? '';
				} else if (section === 'generalCfg') {
					const incoming = (patch.generalCfg ?? {}) as Record<string, unknown>;
					const current = (data.settings.generalCfg ?? {}) as Record<string, unknown>;
					const keys = ['storeName','storeNameEn','storeTagline','storeDescription','storeColor','storePhone','storeEmail','storeAddress','crNumber','thankYouAr','thankYouEn','defaultLang','showSku','showEnglish','showLangSwitcher','maintenance','waEnabled','waNumber','waWelcome'];
					const merged: Record<string, unknown> = { ...current };
					for (const key of keys) {
						if (key in incoming && ['string','number','boolean'].includes(typeof incoming[key])) merged[key] = incoming[key];
					}
					next.generalCfg = merged as unknown as ShopSettings['generalCfg'];
				} else if (section === 'shipping') {
					const incoming = (patch.shipping ?? {}) as Record<string, unknown>;
					const incomingCarrier = (incoming.localCarrier ?? {}) as Record<string, unknown>;
					const current = data.settings.shipping ?? ({} as ShopSettings['shipping']);
					const carrier = { ...(current.localCarrier ?? {}), ...incomingCarrier };
					// never overwrite stored API credentials from chat patches
					if (current.localCarrier) {
						carrier.apiKey = current.localCarrier.apiKey;
						carrier.apiUrl = current.localCarrier.apiUrl;
						carrier.apiAccount = current.localCarrier.apiAccount;
					}
					next.shipping = { ...current, localCarrier: carrier } as ShopSettings['shipping'];
				} else if (section === 'payment') {
					const incoming = (patch.payment ?? {}) as Record<string, unknown>;
					const current = data.settings.payment ?? ({} as ShopSettings['payment']);
					const merged: Record<string, unknown> = { ...current };
					for (const key of ['tapEnabled', 'cod', 'payByLink', 'thirdPartyPay']) {
						if (typeof incoming[key] === 'boolean') merged[key] = incoming[key];
					}
					next.payment = merged as unknown as ShopSettings['payment'];
				} else if (section === 'currencies') {
					const incoming = patch.currencies;
					if (Array.isArray(incoming)) next.currencies = incoming as ShopSettings['currencies'];
				}
			}
			if (!Object.keys(next).length) return Response.json({ ok: false, error: 'لا يوجد تغيير مسموح' }, { status: 400 });
			const saved = saveSettings(next);
			return Response.json({ ok: true, summary: 'تم حفظ الإعدادات ✓', settings: { generalCfg: saved.settings.generalCfg, shipping: { localCarrier: { ...saved.settings.shipping?.localCarrier, apiKey: undefined } }, payment: saved.settings.payment } });
		}
		case 'banners-get': {
			const banners = readAdminData().settings.banners ?? [];
			const lines = banners.map(b => `• ${b.name} — ${b.active ? 'نشط' : 'غير نشط'} — ${b.slides.length} شرائح: ${b.slides.map(sl => sl.image).join(', ')}`);
			return Response.json({ ok: true, banners, summary: `البنرات (${banners.length}):\n${lines.join('\n') || 'لا توجد'}` });
		}
		case 'banners-update': {
			const banners = body.banners;
			if (!Array.isArray(banners)) return Response.json({ ok: false, error: 'banners مطلوب كمصفوفة' }, { status: 400 });
			const normalized = banners.map((banner, index) => {
				const b = (banner ?? {}) as Record<string, unknown>;
				const slides = Array.isArray(b.slides) ? b.slides : [];
				return {
					id: String(b.id ?? `banner_${Date.now()}_${index}`),
					name: String(b.name ?? `بانر ${index + 1}`),
					transition: (['fade', 'slide', 'zoom'].includes(String(b.transition)) ? b.transition : 'fade') as 'fade' | 'slide' | 'zoom',
					overlayColor: String(b.overlayColor ?? 'rgba(0,0,0,0.25)'),
					active: b.active !== false,
					slides: slides
						.map((slide, slideIndex) => {
							const sl = (slide ?? {}) as Record<string, unknown>;
							return { id: String(sl.id ?? `slide_${Date.now()}_${slideIndex}`), image: String(sl.image ?? ''), active: sl.active !== false };
						})
						.filter(slide => slide.image.startsWith('http') || slide.image.startsWith('/')),
				};
			});
			saveSettings({ banners: normalized as unknown as ShopSettings['banners'] });
			return Response.json({ ok: true, summary: `تم حفظ ${normalized.length} بانر ✓`, banners: normalized });
		}
		case 'orders-list': {
			const limit = Math.max(1, Math.min(20, Number(body.limit) || 8));
			const orders = listOrders().slice(0, limit);
			const lines = orders.map(order => {
				const total = formatAmount(order.totalCents, order.currency);
				const statusAr: Record<string, string> = { paid: 'مدفوع', pending: 'بانتظار الدفع', failed: 'فشل الدفع', cancelled: 'ملغي', completed: 'مكتمل', shipped: 'تم الشحن' };
				return `#${order.number} — ${order.customer?.name ?? ''} — ${total} — ${statusAr[order.status] ?? order.status} — ${order.createdAt.slice(0, 10)}`;
			});
			return Response.json({ ok: true, orders: orders.map(order => ({ number: order.number, status: order.status, totalCents: order.totalCents, createdAt: order.createdAt })), summary: `آخر ${orders.length} طلبات:\n${lines.join('\n') || 'لا توجد طلبات'}` });
		}
		case 'sales-summary': {
			const orders = listOrders();
			const paid = orders.filter(order => order.status === 'paid' || order.status === 'completed');
			const pending = orders.filter(order => order.status === 'pending');
			const failed = orders.filter(order => order.status === 'failed' || order.status === 'cancelled');
			const revenue = paid.reduce((sum, order) => sum + order.totalCents, 0);
			const byProduct = new Map<string, { title: string; quantity: number; revenue: number }>();
			for (const order of paid) {
				for (const item of order.items) {
					const current = byProduct.get(item.title) ?? { title: item.title, quantity: 0, revenue: 0 };
					current.quantity += item.quantity;
					current.revenue += item.priceInCents * item.quantity;
					byProduct.set(item.title, current);
				}
			}
			const top = [...byProduct.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
			const summary = [
				`إجمالي الطلبات: ${orders.length} (مدفوع ${paid.length} — بانتظار الدفع ${pending.length} — فشل/ملغي ${failed.length})`,
				`الإيراد المحصّل: ${formatAmount(revenue, 'BHD')}`,
				top.length ? `الأكثر مبيعاً:\n${top.map(t => `• ${t.title} — ${t.quantity} قطعة — ${formatAmount(t.revenue, 'BHD')}`).join('\n')}` : 'لا توجد مبيعات بعد',
			].join('\n');
			return Response.json({ ok: true, summary, total: orders.length, paid: paid.length, revenueCents: revenue, top });
		}
		default:
			return Response.json({ ok: false, error: 'action غير معروف' }, { status: 400 });
	}
}
