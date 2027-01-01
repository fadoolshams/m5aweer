import { createOrder, findOrdersByNamePrefix, listOrders, readBackupOrders, removeOrders, updateOrder, type Order, type OrderStatus } from '@/lib/orders.server';
import { incrementStock } from '@/lib/inventory.server';
import { addCategory, addCoupon, addExpense, assignProductToCategory, deleteCategory, deleteCoupon, deletePage, readAdminData, savePage, removeCartSnapshot, removeExpense, renameCategory, reorderCategories, saveSettings, seedCategories, setProductCost, setProductMeta, setProductCategories, updateCategory, updateCoupon, type AdminData, type CouponEntry, type ProductMeta } from '@/lib/admin-data.server';
import { addStoreImage, createStoreProduct, deleteStoreProduct, listStoreProducts, setStoreVariant, syncStoreImages, updateStoreProduct } from '@/lib/store.server';
import { CATEGORY_NAMES, productInCategory } from '@/lib/catalog';
import { getProducts } from '@/api/ecommerce-api';
import { markStockAlertsNotified, pendingStockAlerts, removeStockAlert } from '@/lib/admin-data.server';
import { sendStockAvailableEmail } from '@/lib/notify.server';
import { checkAdminPassword, clearAdminCookie, clearLoginFailures, isAuthed, issueAdminCookie, loginThrottled, recordLoginFailure } from '@/lib/admin-auth.server';

type InventoryRow = {
	productId: string;
	title: string;
	image: string;
	variantId: string;
	sku: string;
	variantCount: number;
	tracked: boolean;
	qty: number;
};
let inventoryCache: { at: number; rows: InventoryRow[] } | null = null;

/** Emails every pending back-in-stock alert for one product (used after stock goes positive). */
async function notifyPendingStock(productId: string): Promise<{ sent: number; failed: number; error?: string }> {
	const pending = pendingStockAlerts(productId).filter(alert => alert.handle);
	if (pending.length === 0) return { sent: 0, failed: 0 };
	const origin = process.env.PUBLIC_SITE_URL ?? process.env.WEBSITE_DOMAIN ?? '';
	const base = origin.startsWith('http') ? origin : `https://${origin}`;
	const results = await Promise.all(
		pending.map(alert => sendStockAvailableEmail(alert.email, alert.productTitle, `${base}/product/${encodeURIComponent(alert.handle)}`, alert.image)),
	);
	const sentIds = pending.filter((_, index) => results[index] === 'sent').map(alert => alert.id);
	if (sentIds.length > 0) markStockAlertsNotified(sentIds);
	const failed = results.filter(result => result !== 'sent');
	return { sent: sentIds.length, failed: failed.length, error: failed[0] };
}

const orderTotal = (order: Order): number => order.totalCents;

const CAPTURED: OrderStatus[] = ['paid', 'processing', 'shipped', 'completed'];

const buildStats = (orders: Order[], data: AdminData) => {
	const captured = orders.filter(order => CAPTURED.includes(order.status));
	const failed = orders.filter(order => order.status === 'failed');
	const revenue = captured.reduce((sum, order) => sum + orderTotal(order), 0);
	const lost = failed.reduce((sum, order) => sum + orderTotal(order), 0);

	const cogs = captured.reduce(
		(sum, order) =>
			sum + order.items.reduce((line, item) => line + (data.productCosts[(item as { productId?: string }).productId ?? ''] ?? 0) * item.quantity, 0),
		0,
	);
	const shippingCollected = captured.reduce(
		(sum, order) => sum + order.shippingCents,
		0,
	);
	const paymentFees = Math.round((revenue * data.settings.paymentFeePercent) / 100) + data.settings.paymentFeeFixed * captured.length;
	const adSpend = data.expenses.filter(item => item.category === 'ads').reduce((sum, item) => sum + item.amount, 0);
	const otherSpend = data.expenses.filter(item => item.category !== 'ads').reduce((sum, item) => sum + item.amount, 0);
	const netProfit = revenue - cogs - paymentFees - adSpend - otherSpend;

	const today = new Date().toISOString().slice(0, 10);
	const todayOrders = orders.filter(order => (order.createdAt ?? '').slice(0, 10) === today);

	// monthly series for the chart (last 6 months, oldest first)
	const months: { key: string; label: string; sales: number; profit: number }[] = [];
	const now = new Date();
	const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
	for (let i = 5; i >= 0; i -= 1) {
		const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
		months.push({
			key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
			label: monthNames[d.getMonth()],
			sales: 0,
			profit: 0,
		});
	}
	for (const order of captured) {
		const key = (order.createdAt ?? '').slice(0, 7);
		const bucket = months.find(month => month.key === key);
		if (!bucket) continue;
		const total = orderTotal(order);
		const cost = order.items.reduce(
			(sum, item) => sum + (data.productCosts[(item as { productId?: string }).productId ?? ''] ?? 0) * item.quantity,
			0,
		);
		bucket.sales += total;
		bucket.profit += total - cost;
	}

	// current 30 days vs previous 30 days
	const startOf = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
	const current = captured.filter(order => (order.createdAt ?? '') >= startOf(30));
	const previous = captured.filter(order => (order.createdAt ?? '') >= startOf(60) && (order.createdAt ?? '') < startOf(30));
	const currentRevenue = current.reduce((sum, order) => sum + orderTotal(order), 0);
	const previousRevenue = previous.reduce((sum, order) => sum + orderTotal(order), 0);
	const changePercent = previousRevenue > 0 ? Math.round(((currentRevenue - previousRevenue) / previousRevenue) * 1000) / 10 : currentRevenue > 0 ? 100 : 0;

	const walletBalance = revenue - data.settings.payoutsTotal;

	const byCountry = new Map<string, number>();
	for (const order of captured) {
		const country = String((order.customer as { country?: string } | undefined)?.country ?? 'غير محدد');
		byCountry.set(country, (byCountry.get(country) ?? 0) + 1);
	}

	const totalCountryOrders = [...byCountry.values()].reduce((sum, count) => sum + count, 0) || 1;
	const countryShare = [...byCountry.entries()]
		.map(([country, count]) => ({ country, count, percent: Math.round((count / totalCountryOrders) * 1000) / 10 }))
		.sort((a, b) => b.count - a.count);

	const byProduct = new Map<string, number>();
	for (const order of captured) {
		for (const item of order.items) {
			byProduct.set(item.title, (byProduct.get(item.title) ?? 0) + item.quantity);
		}
	}
	const top = [...byProduct.entries()].sort((a, b) => b[1] - a[1])[0];

	return {
		orders: orders.length,
		paidOrders: captured.length,
		revenue,
		lost,
		cogs,
		shippingCollected,
		paymentFees,
		adSpend,
		otherSpend,
		netProfit,
		margin: revenue > 0 ? Math.round((netProfit / revenue) * 1000) / 10 : 0,
		todayCount: todayOrders.length,
		inProgress: orders.filter(order => order.status === 'processing').length,
		shipped: orders.filter(order => order.status === 'shipped').length,
		topProduct: top ? { title: top[0], quantity: top[1] } : null,
		byCountry: [...byCountry.entries()].map(([country, count]) => ({ country, count })),
		months,
		changePercent,
		currentRevenue,
		previousRevenue,
		walletBalance,
		payoutsTotal: data.settings.payoutsTotal,
		countryShare,
	};
};

export type Alert = {
	orderNumber: number;
	type: 'new' | 'late' | 'ready' | 'stale' | 'manual';
	label: string;
	action: string;
	hours: number;
	status: OrderStatus;
	name: string;
	country: string;
	bahrain: boolean;
	severity: 'high' | 'medium';
};

const hoursSince = (iso?: string): number => (iso ? (Date.now() - new Date(iso).getTime()) / 3600000 : 0);
const isBahrain = (order: Order): boolean => String((order.customer as { country?: string } | undefined)?.country ?? 'البحرين') === 'البحرين';

const buildAlerts = (orders: Order[], data: AdminData): Alert[] => {
	const { alerts, stages } = data.settings;
	const out: Alert[] = [];

	for (const order of orders) {
		const bahrain = isBahrain(order);
		const idle = hoursSince(order.statusChangedAt ?? order.createdAt);
		const base = {
			orderNumber: order.number,
			hours: Math.round(idle),
			status: order.status,
			name: String((order.customer as { name?: string } | undefined)?.name ?? '—'),
			country: String((order.customer as { country?: string } | undefined)?.country ?? 'البحرين'),
			bahrain,
		};

		if (alerts.newOrders && !order.reviewedAt && (order.status === 'pending' || order.status === 'paid')) {
			out.push({ ...base, type: 'new', label: 'طلب جديد يحتاج مراجعة', action: 'راجع الطلب وابدأ التجهيز', severity: 'high' });
		}

		if (alerts.late && order.status === 'processing') {
			const limit = bahrain ? stages.bhProcessingHours : stages.intlProcessingHours;
			if (idle > limit) {
				out.push({ ...base, type: 'late', label: 'تأخر في التجهيز', action: 'أكمل التجهيز أو حدّث الحالة', severity: 'high' });
			}
		}

		if (alerts.late && order.status === 'shipped') {
			const limit = bahrain ? stages.bhShippingHours : stages.intlShippingHours;
			if (idle > limit) {
				out.push({ ...base, type: 'late', label: 'تأخر في التسليم', action: 'تابع مع شركة الشحن', severity: 'medium' });
			}
		}

		if (alerts.readyToShip && order.status === 'paid' && idle > 12) {
			out.push({ ...base, type: 'ready', label: 'جاهز للشحن ولم يُشحن', action: 'أضف رقم التتبع واشحن', severity: 'medium' });
		}

		if (alerts.stale && !['completed', 'cancelled', 'returned', 'failed'].includes(order.status) && idle > stages.staleHours) {
			out.push({ ...base, type: 'stale', label: 'لم يتم تحديث حالته منذ مدة', action: 'حدّث حالة الطلب', severity: 'medium' });
		}

		if (order.status === 'failed') {
			out.push({ ...base, type: 'manual', label: 'فشل الدفع — يحتاج تدخلاً يدوياً', action: 'تواصل مع العميل لإتمام الدفع', severity: 'high' });
		}
	}

	return out;
};

const countAlerts = (alerts: Alert[]) => {
	const count = (list: Alert[]) => ({
		total: list.length,
		newOrders: list.filter(a => a.type === 'new').length,
		late: list.filter(a => a.type === 'late').length,
	});
	return {
		all: count(alerts),
		bahrain: count(alerts.filter(a => a.bahrain)),
		international: count(alerts.filter(a => !a.bahrain)),
	};
};

export async function loader({ request }: { request: Request }) {
	if (!isAuthed(request)) {
		return Response.json({ authenticated: false }, { status: 401 });
	}

	const orders = listOrders();
	const data = readAdminData();
	const alerts = buildAlerts(orders, data);
	return Response.json({
		authenticated: true,
		orders: orders.slice(0, 200),
		stats: buildStats(orders, data),
		admin: data,
		alerts,
		alertCounts: countAlerts(alerts),
	});
}

export async function action({ request }: { request: Request }) {
	const body = (await request.json().catch(() => ({}))) as {
		action?: string;
		password?: string;
		number?: number;
		status?: OrderStatus;
		productId?: string;
		meta?: Record<string, unknown>;
		patch?: Record<string, unknown>;
		newProduct?: Record<string, unknown>;
		imageUrl?: string;
		page?: number;
		categoryId?: string | null;
		parentId?: string | null;
		name?: string;
		trackingNumber?: string;
		costFils?: number;
		expense?: { date: string; label: string; amount: number; category: 'ads' | 'packaging' | 'shipping' | 'other' };
		expenseId?: string;
		settings?: Partial<AdminData['settings']>;
		ids?: unknown[];
		coupon?: Partial<CouponEntry>;
		contentPage?: Record<string, unknown>;
		code?: string;
		id?: string;
		variantId?: string;
		quantity?: number;
		variant?: { priceInCents?: number; stock?: number; sku?: string; manageInventory?: boolean };
		images?: string[];
		categoryIds?: string[];
	dryRun?: boolean;
	};

	if (body.action === 'login') {
		if (loginThrottled(request)) {
			return Response.json({ ok: false, error: 'too-many-attempts' }, { status: 429 });
		}
		if (!checkAdminPassword(String(body.password ?? ''))) {
			recordLoginFailure(request);
			return Response.json({ ok: false, error: 'bad-password' }, { status: 401 });
		}
		clearLoginFailures(request);
		const cookie = issueAdminCookie();
		if (!cookie) return Response.json({ ok: false, error: 'not-configured' }, { status: 503 });
		return Response.json({ ok: true }, { headers: { 'Set-Cookie': cookie } });
	}

	if (body.action === 'logout') {
		return Response.json({ ok: true }, { headers: { 'Set-Cookie': clearAdminCookie() } });
	}

	if (!isAuthed(request)) {
		return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
	}

	if (typeof body.number === 'number' && (typeof body.status === 'string' || typeof body.trackingNumber === 'string')) {
		const patch: { status?: OrderStatus; trackingNumber?: string } = {};
		if (typeof body.status === 'string') patch.status = body.status;
		if (typeof body.trackingNumber === 'string') patch.trackingNumber = body.trackingNumber;
		const updated = updateOrder(body.number, patch);
		return Response.json({ ok: Boolean(updated), order: updated });
	}

	if (body.action === 'review' && typeof body.number === 'number') {
		const updated = updateOrder(body.number, { reviewedAt: new Date().toISOString() });
		return Response.json({ ok: Boolean(updated) });
	}

	if (body.action === 'expense' && body.expense) {
		const data = addExpense({
			date: body.expense.date,
			label: body.expense.label,
			amount: Math.round(Number(body.expense.amount) || 0),
			category: body.expense.category,
		});
		return Response.json({ ok: true, admin: data });
	}

	if (body.action === 'expense-remove' && typeof body.expenseId === 'string') {
		return Response.json({ ok: true, admin: removeExpense(body.expenseId) });
	}

	if (body.action === 'inventory-list' || body.action === 'stock-map') {
		let rows: InventoryRow[] | null = inventoryCache && Date.now() - inventoryCache.at < 5 * 60 * 1000 ? inventoryCache.rows : null;
		if (!rows) {
			const key = process.env.HOSTINGER_API_TOKEN ?? process.env.ECOMMERCE_API_KEY ?? '';
			const envStore = process.env.ECOMMERCE_STORE_ID ?? '';
			const store = envStore.startsWith('store_') ? envStore : 'store_01MAEN1Y40S7TCRX12SFZA8YAC';
			const response = await fetch(`https://developers.hostinger.com/api/ecommerce/v1/stores/${store}/products?per_page=100&page=1&include=variants`, {
				headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
			});
			if (!response.ok) return Response.json({ ok: false, error: `store ${response.status}` }, { status: 502 });
			const payload = (await response.json()) as { data?: Record<string, unknown>[] } | Record<string, unknown>[];
			const products = Array.isArray(payload) ? payload : (payload.data ?? []);
			rows = products.map(product => {
				const variants = Array.isArray(product.variants) ? (product.variants as Record<string, unknown>[]) : [];
				const tracked = variants.filter(variant => variant.manage_inventory === true);
				const qty = tracked.reduce((sum, variant) => sum + (Number(variant.inventory_quantity ?? 0) || 0), 0);
				const thumb = product.thumbnail as { url?: string } | string | null;
				return {
					productId: String(product.id ?? ''),
					title: String(product.title ?? product.name ?? 'منتج'),
					image: typeof thumb === 'string' ? thumb : (thumb?.url ?? ''),
					variantId: String(variants[0]?.id ?? ''),
					sku: String(variants[0]?.sku ?? ''),
					variantCount: variants.length || 1,
					tracked: tracked.length > 0,
					qty,
				};
			});
			inventoryCache = { at: Date.now(), rows };
		}
		if (body.action === 'stock-map') {
			const map: Record<string, number> = {};
			for (const row of rows) map[row.productId] = row.qty;
			return Response.json({ ok: true, map });
		}
		return Response.json({ ok: true, rows });
	}

	if (body.action === 'inventory-update' && typeof body.productId === 'string' && typeof body.variantId === 'string') {
		const key = process.env.HOSTINGER_API_TOKEN ?? process.env.ECOMMERCE_API_KEY ?? '';
		const envStore = process.env.ECOMMERCE_STORE_ID ?? '';
		const store = envStore.startsWith('store_') ? envStore : 'store_01MAEN1Y40S7TCRX12SFZA8YAC';
		const quantity = Math.max(0, Math.round(Number(body.quantity) || 0));
		const response = await fetch(`https://developers.hostinger.com/api/ecommerce/v1/stores/${store}/products/${body.productId}/variants/batch`, {
			method: 'PATCH',
			headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify({ variants: [{ variant_id: body.variantId, inventory_quantity: quantity, manage_inventory: true }] }),
		});
		if (!response.ok) return Response.json({ ok: false, error: `store ${response.status}` }, { status: 502 });
		inventoryCache = null;
		const notified = quantity > 0 ? await notifyPendingStock(body.productId) : { sent: 0, failed: 0 };
		return Response.json({ ok: true, quantity, notified: notified.sent, notifyError: notified.error });
	}

	if (body.action === 'stock-alert-send' && typeof body.productId === 'string') {
		const result = await notifyPendingStock(body.productId);
		return Response.json({ ok: result.failed === 0, ...result });
	}

	if (body.action === 'stock-alert-remove' && typeof body.id === 'string') {
		return Response.json({ ok: true, admin: removeStockAlert(body.id) });
	}

	if (body.action === 'cart-remove' && typeof body.id === 'string') {
		return Response.json({ ok: true, admin: removeCartSnapshot(body.id) });
	}

	if (body.action === 'coupon-add' && body.coupon) {
		const coupon: CouponEntry = {
			code: String(body.coupon.code ?? '').trim().toUpperCase(),
			kind: body.coupon.kind === 'fixed' ? 'fixed' : 'percent',
			value: Math.max(0, Number(body.coupon.value) || 0),
			uses: 0,
			enabled: body.coupon.enabled !== false,
			minOrder: body.coupon.minOrder ?? null,
			maxUses: body.coupon.maxUses ?? null,
			maxPerCustomer: body.coupon.maxPerCustomer ?? null,
			startsAt: body.coupon.startsAt ?? null,
			endsAt: body.coupon.endsAt ?? null,
			categories: Array.isArray(body.coupon.categories) ? body.coupon.categories.map(String) : [],
			includeSubcategories: body.coupon.includeSubcategories !== false,
			stacksWithProductDiscounts: Boolean(body.coupon.stacksWithProductDiscounts),
			stacksWithSale: Boolean(body.coupon.stacksWithSale),
			discountedBehavior: body.coupon.discountedBehavior === 'allow' ? 'allow' : 'reject',
		};
		if (!coupon.code) return Response.json({ ok: false, error: 'missing-code' }, { status: 400 });
		return Response.json({ ok: true, admin: addCoupon(coupon) });
	}

	if (body.action === 'coupon-toggle' && typeof body.code === 'string') {
		const data = readAdminData();
		const current = data.coupons.find(coupon => coupon.code === body.code);
		return Response.json({ ok: true, admin: updateCoupon(body.code, { enabled: !(current?.enabled ?? false) }) });
	}

	if (body.action === 'coupon-delete' && typeof body.code === 'string') {
		return Response.json({ ok: true, admin: deleteCoupon(body.code) });
	}

	if (body.action === 'settings' && body.settings) {
		return Response.json({ ok: true, admin: saveSettings(body.settings) });
	}

	if (body.action === 'seed-test-orders') {
		const DAY = 86_400_000;
		type Spec = {
			name: string;
			phone: string;
			country: string;
			region: string;
			city: string;
			status: OrderStatus;
			daysAgo: number;
			shipping: string;
			shipCost: number;
			items: { title: string; quantity: number; priceInCents: number }[];
		};
		const bh = (name: string, phone: string, region: string, status: OrderStatus, daysAgo: number, items: Spec['items']): Spec => ({
			name, phone, country: 'البحرين', region, city: region, status, daysAgo, shipping: 'توصيل محلي', shipCost: 1000, items,
		});
		const intl = (name: string, phone: string, country: string, region: string, city: string, status: OrderStatus, daysAgo: number, shipCost: number, items: Spec['items']): Spec => ({
			name, phone, country, region, city, status, daysAgo, shipping: 'سمسا اكسبرس', shipCost, items,
		});
		const specs: Spec[] = [
			bh('منامة', '97331110001', 'المنامة', 'completed', 150, [{ title: 'حرير اندنوسي', quantity: 1, priceInCents: 15000 }]),
			bh('رفاع', '97331110002', 'الرفاع', 'shipped', 95, [{ title: 'قماش حرير إيطالي', quantity: 2, priceInCents: 29000 }]),
			bh('محـرق', '97331110003', 'المحرق', 'processing', 20, [{ title: 'مخور الأم وبنتها', quantity: 1, priceInCents: 42000 }]),
			bh('سترة', '97331110004', 'سترة', 'paid', 2, [{ title: 'عطر عود', quantity: 3, priceInCents: 8000 }]),
			bh('البديع', '97331110005', 'البديع', 'pending', 0, [{ title: 'مخور العيد', quantity: 1, priceInCents: 55000 }]),
			intl('الرياض', '96650110001', 'السعودية', 'الرياض', 'الرياض', 'completed', 160, 6000, [{ title: 'حرير اندنوسي', quantity: 2, priceInCents: 15000 }]),
			intl('جدة', '96650110002', 'السعودية', 'مكة المكرمة', 'جدة', 'shipped', 88, 6000, [{ title: 'مخور كلاسيكي', quantity: 1, priceInCents: 38000 }]),
			intl('الدمام', '96650110003', 'السعودية', 'المنطقة الشرقية', 'الدمام', 'processing', 15, 6000, [{ title: 'قماش قطن', quantity: 4, priceInCents: 9000 }]),
			intl('مكة', '96650110004', 'السعودية', 'مكة المكرمة', 'مكة', 'paid', 1, 6000, [{ title: 'مخور العيد', quantity: 1, priceInCents: 55000 }]),
			intl('أبها', '96650110005', 'السعودية', 'عسير', 'أبها', 'cancelled', 40, 6000, [{ title: 'عطر ورد', quantity: 2, priceInCents: 12000 }]),
			intl('دبي', '97150110001', 'الإمارات', 'دبي', 'دبي', 'completed', 140, 7000, [{ title: 'حرير اندنوسي فاخر', quantity: 1, priceInCents: 32000 }]),
			intl('الشارقة', '97150110002', 'الإمارات', 'الشارقة', 'الشارقة', 'shipped', 70, 7000, [{ title: 'مخور الأم وبنتها', quantity: 1, priceInCents: 42000 }]),
			intl('أبوظبي', '97150110003', 'الإمارات', 'أبوظبي', 'أبوظبي', 'processing', 10, 7000, [{ title: 'قماش حرير', quantity: 3, priceInCents: 18000 }]),
			intl('العين', '97150110004', 'الإمارات', 'أبوظبي', 'العين', 'pending', 0, 7000, [{ title: 'عطر عود', quantity: 1, priceInCents: 8000 }]),
			intl('الدوحة', '97433110001', 'قطر', 'الدوحة', 'الدوحة', 'completed', 120, 7000, [{ title: 'مخور العيد', quantity: 2, priceInCents: 55000 }]),
			intl('الوكرة', '97433110002', 'قطر', 'الوكرة', 'الوكرة', 'shipped', 55, 7000, [{ title: 'قماش قطن', quantity: 2, priceInCents: 9000 }]),
			intl('الريان', '97433110003', 'قطر', 'الريان', 'الريان', 'processing', 8, 7000, [{ title: 'حرير اندنوسي', quantity: 1, priceInCents: 15000 }]),
			intl('الخور', '97433110004', 'قطر', 'الخور', 'الخور', 'paid', 1, 7000, [{ title: 'عطر ورد', quantity: 1, priceInCents: 12000 }]),
			intl('الكويت', '96550110001', 'الكويت', 'العاصمة', 'مدينة الكويت', 'completed', 110, 7000, [{ title: 'مخور كلاسيكي', quantity: 1, priceInCents: 38000 }]),
			intl('حولي', '96550110002', 'الكويت', 'حولي', 'حولي', 'shipped', 45, 7000, [{ title: 'قماش حرير إيطالي', quantity: 1, priceInCents: 29000 }]),
			intl('الفروانية', '96550110003', 'الكويت', 'الفروانية', 'الفروانية', 'processing', 6, 7000, [{ title: 'عطر عود', quantity: 2, priceInCents: 8000 }]),
			intl('الجهراء', '96550110004', 'الكويت', 'الجهراء', 'الجهراء', 'pending', 0, 7000, [{ title: 'مخور الأم وبنتها', quantity: 1, priceInCents: 42000 }]),
			intl('مسقط', '96890110001', 'عُمان', 'مسقط', 'مسقط', 'completed', 100, 7000, [{ title: 'حرير اندنوسي', quantity: 2, priceInCents: 15000 }]),
			intl('صلالة', '96890110002', 'عُمان', 'ظفار', 'صلالة', 'shipped', 30, 7000, [{ title: 'قماش قطن', quantity: 3, priceInCents: 9000 }]),
			intl('صحار', '96890110003', 'عُمان', 'شمال الباطنة', 'صحار', 'processing', 3, 7000, [{ title: 'مخور العيد', quantity: 1, priceInCents: 55000 }]),
		];

		const created: number[] = [];
		for (const spec of specs) {
			const subtotal = spec.items.reduce((sum, item) => sum + item.priceInCents * item.quantity, 0);
			const order = createOrder({
				items: spec.items,
				subtotalCents: subtotal,
				shippingCents: spec.shipCost,
				totalCents: subtotal + spec.shipCost,
				currency: 'bhd',
				lang: 'ar',
				customer: {
					name: `تجربة — ${spec.name}`,
					email: `test${spec.phone.slice(-4)}@example.com`,
					phone: spec.phone,
					country: spec.country,
					region: spec.region,
					city: spec.city,
					address: `عنوان تجريبي — ${spec.region}`,
					shippingMethod: spec.shipping,
					shippingCost: spec.shipCost / 1000,
					total: (subtotal + spec.shipCost) / 1000,
					note: 'طلب تجريبي للاختبار',
				},
			});
			const at = new Date(Date.now() - spec.daysAgo * DAY).toISOString();
			updateOrder(order.number, {
				status: spec.status,
				createdAt: at,
				statusChangedAt: at,
				history: [
					{ status: 'pending', at },
					{ status: spec.status, at: new Date(Date.now() - Math.max(0, spec.daysAgo - 1) * DAY).toISOString() },
				],
				carrier: spec.shipping,
				trackingNumber: spec.status === 'shipped' || spec.status === 'completed' ? `SMSA-${order.number}` : undefined,
				reviewedAt: spec.status === 'pending' || spec.status === 'paid' ? undefined : at,
			});
			created.push(order.number);
		}
		return Response.json({ ok: true, created: created.length, numbers: created });
	}

	if (body.action === 'clear-test-orders') {
		const numbers = findOrdersByNamePrefix('تجربة');
		return Response.json({ ok: true, removed: removeOrders(numbers), numbers });
	}

	if (body.action === 'clear-all-orders') {
		const numbers = listOrders().map(order => order.number);
		const removed = removeOrders(numbers);
		return Response.json({ ok: true, removed, remaining: listOrders().length });
	}

	if (body.action === 'backup-orders-info') {
		const backup = readBackupOrders();
		return Response.json({
			ok: true,
			count: backup.length,
			numbers: backup.map(order => order.number),
			paid: backup.filter(order => ['paid', 'processing', 'shipped', 'completed'].includes(order.status)).length,
			decremented: backup.filter(order => order.stockDecremented === true).length,
		});
	}

	if (body.action === 'restore-stock-from-backup') {
		const backup = readBackupOrders();
		const orders = backup.filter(order => order.stockDecremented === true && ['paid', 'processing', 'shipped', 'completed'].includes(order.status));
		const totals = new Map<string, { productId: string; variantId: string; title: string; quantity: number }>();
		for (const order of orders) {
			for (const item of order.items) {
				if (!item.productId) continue;
				const key = `${item.productId}::${item.variantId ?? ''}`;
				const current = totals.get(key);
				if (current) current.quantity += item.quantity;
				else totals.set(key, { productId: item.productId, variantId: item.variantId ?? '', title: item.title, quantity: item.quantity });
			}
		}
		const plan = [...totals.values()];
		if (body.dryRun === true) return Response.json({ ok: true, dryRun: true, orders: orders.length, lines: plan });
		const results = [];
		for (const line of plan) {
			const done = await incrementStock(line.productId, line.variantId, line.quantity);
			results.push({ ...line, restored: done });
		}
		return Response.json({ ok: true, orders: orders.length, results });
	}

	if (body.action === 'store-product' && typeof body.productId === 'string' && body.patch) {
		const result = await updateStoreProduct(body.productId, body.patch as { name?: string; description?: string; status?: 'published' | 'draft' });
		return Response.json(result, { status: result.ok ? 200 : 400 });
	}

	if (body.action === 'store-list') {
		const page = typeof body.page === 'number' ? body.page : 1;
		const result = await listStoreProducts(page);
		return Response.json(result, { status: result.ok ? 200 : 400 });
	}

	if (body.action === 'store-image' && typeof body.productId === 'string' && typeof body.imageUrl === 'string') {
		const result = await addStoreImage(body.productId, body.imageUrl);
		return Response.json(result, { status: result.ok ? 200 : 400 });
	}

	if (body.action === 'store-create' && body.newProduct) {
		const np = body.newProduct as {
			name: string;
			priceInCents: number;
			description?: string;
			sku?: string;
			stock?: number;
			weightKg?: number;
			status?: 'published' | 'draft';
			imageUrl?: string;
			images?: string[];
		};
		const result = await createStoreProduct({
			name: np.name,
			priceInCents: np.priceInCents,
			description: np.description,
			sku: np.sku,
			stock: np.stock,
			weightKg: np.weightKg,
			imageUrl: np.imageUrl,
			status: 'published',
		});
		if (!result.ok || !result.id) return Response.json(result, { status: 400 });
		const productId = result.id;
		for (const url of np.images ?? []) {
			await addStoreImage(productId, url);
		}
		await setStoreVariant(productId, {
			inventoryQuantity: typeof np.stock === 'number' ? np.stock : 0,
			manageInventory: true,
			sku: np.sku,
		});
		if (np.status === 'draft') await updateStoreProduct(productId, { status: 'draft' });
		return Response.json({ ...result, id: productId });
	}

	if (body.action === 'store-update' && typeof body.productId === 'string') {
		const patch = (body.patch ?? {}) as { name?: string; description?: string; status?: 'published' | 'draft' };
		if (Object.keys(patch).length > 0) await updateStoreProduct(body.productId, patch);
		const variant = body.variant as { priceInCents?: number; stock?: number; sku?: string; manageInventory?: boolean } | undefined;
		if (variant) {
			await setStoreVariant(body.productId, {
				priceInCents: typeof variant.priceInCents === 'number' ? variant.priceInCents : undefined,
				inventoryQuantity: typeof variant.stock === 'number' ? variant.stock : undefined,
				manageInventory: typeof variant.manageInventory === 'boolean' ? variant.manageInventory : undefined,
				sku: variant.sku,
			});
		}
		if (Array.isArray(body.images) && body.images.length) {
			await syncStoreImages(body.productId, body.images.map(String));
		}
		inventoryCache = null;
		let notifiedSent = 0;
		let notifyError: string | undefined;
		if (variant && typeof variant.stock === 'number' && variant.stock > 0) {
			const notified = await notifyPendingStock(body.productId);
			notifiedSent = notified.sent;
			notifyError = notified.error;
		}
		return Response.json({ ok: true, notified: notifiedSent, notifyError });
	}

	if (body.action === 'store-delete' && typeof body.productId === 'string') {
		const result = await deleteStoreProduct(body.productId);
		return Response.json(result, { status: result.ok ? 200 : 400 });
	}

	if (body.action === 'category-save' && typeof body.categoryId === 'string' && body.categoryId) {
		return Response.json({ ok: true, admin: updateCategory(body.categoryId, (body.patch ?? {}) as Parameters<typeof updateCategory>[1]) });
	}

	if (body.action === 'category-save') {
		const created = addCategory(String(body.name ?? ''), (body.parentId as string | null) ?? null);
		const newId = created.categories[created.categories.length - 1]?.id;
		const patch = (body.patch ?? {}) as Parameters<typeof updateCategory>[1];
		if (newId && Object.keys(patch).length > 0) {
			return Response.json({ ok: true, admin: updateCategory(newId, patch) });
		}
		return Response.json({ ok: true, admin: created });
	}

	if (body.action === 'page-seed') {
		const data = readAdminData();
		if (!data.pages || data.pages.length > 0) return Response.json({ ok: true, admin: data });
		const defaults: Parameters<typeof savePage>[0][] = [
			{ title: 'سياسة الاسترجاع والاستبدال', slug: 'سياسة-الاسترجاع-والاستبدال', type: 'returns', published: true, inFooter: true },
			{ title: 'الشروط والأحكام', slug: 'الشروط-والأحكام', type: 'terms', published: true, inFooter: true },
			{ title: 'سياسة الشحن والتوصيل', slug: 'سياسة-الشحن-والتوصيل', type: 'shipping', published: true, inFooter: true },
			{ title: 'سياسة الخصوصية', slug: 'سياسة-الخصوصية', type: 'privacy', published: true, inFooter: true },
			{ title: 'الأسئلة الشائعة', slug: 'الأسئلة-الشائعة', type: 'faq', published: true, inFooter: true },
		];
		let latest = data;
		for (const item of defaults) latest = savePage(item);
		return Response.json({ ok: true, admin: latest });
	}

	if (body.action === 'page-save' && body.contentPage && typeof body.contentPage === 'object') {
		return Response.json({ ok: true, admin: savePage(body.contentPage as Parameters<typeof savePage>[0]) });
	}

	if (body.action === 'page-delete' && typeof body.id === 'string') {
		return Response.json({ ok: true, admin: deletePage(body.id) });
	}

	if (body.action === 'category-add') {
		return Response.json({ ok: true, admin: addCategory(String(body.name ?? ''), (body.parentId as string | null) ?? null) });
	}

	if (body.action === 'category-seed') {
		// The dashboard starts empty; fill it with the store's own categories and their products.
		const { products } = await getProducts({ limit: 200, exclude_types: 'subscription' });
		const entries = CATEGORY_NAMES.map(name => ({
			name,
			productIds: products.filter(product => productInCategory(product, name)).map(product => product.id),
		}));
		return Response.json({ ok: true, admin: seedCategories(entries) });
	}

	if (body.action === 'category-reorder' && Array.isArray(body.ids)) {
		return Response.json({ ok: true, admin: reorderCategories(body.ids.map(String)) });
	}

	if (body.action === 'category-update' && typeof body.categoryId === 'string') {
		return Response.json({ ok: true, admin: updateCategory(body.categoryId, (body.patch ?? {}) as Parameters<typeof updateCategory>[1]) });
	}

	if (body.action === 'category-rename' && typeof body.categoryId === 'string') {
		return Response.json({ ok: true, admin: renameCategory(body.categoryId, String(body.name ?? '')) });
	}

	if (body.action === 'category-delete' && typeof body.categoryId === 'string') {
		return Response.json({ ok: true, admin: deleteCategory(body.categoryId) });
	}

	if (body.action === 'category-assign-many' && typeof body.productId === 'string' && Array.isArray(body.categoryIds)) {
		const data = setProductCategories(body.productId, body.categoryIds.map(String));
		return Response.json({ ok: true, admin: data });
	}

	if (body.action === 'category-assign' && typeof body.productId === 'string') {
		return Response.json({ ok: true, admin: assignProductToCategory(body.productId, (body.categoryId as string | null) ?? null) });
	}

	if (body.action === 'product-meta' && typeof body.productId === 'string') {
		return Response.json({ ok: true, admin: setProductMeta(body.productId, (body.meta ?? {}) as ProductMeta) });
	}

	if (body.action === 'cost' && typeof body.productId === 'string') {
		return Response.json({ ok: true, admin: setProductCost(body.productId, Number(body.costFils) || 0) });
	}

	return Response.json({ ok: false, error: 'bad-request' }, { status: 400 });
}
