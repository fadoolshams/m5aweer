import { apiError, json, withApi } from '@/lib/api.server';
import { customerMessage, ownerMessage, whatsappUrl } from '@/lib/notify.server';
import { createOrder, type OrderCustomer, type OrderItem } from '@/lib/orders.server';
import { readAdminData } from '@/lib/admin-data.server';
import { getProducts } from '@/api/ecommerce-api';
import { stockFor } from '@/lib/inventory.server';
import { shippingForOrder } from '@/lib/shipping';

type IncomingItem = { productId?: string; variantId?: string; quantity?: number };

type OrderBody = {
	customer?: Partial<OrderCustomer> & { countryCode?: string };
	items?: IncomingItem[];
	lang?: 'ar' | 'en';
};

const clean = (value: unknown, max = 200): string =>
	typeof value === 'string' ? value.trim().slice(0, max) : '';

/**
 * Creates an order from the shop's checkout page.
 * Prices, shipping and stock are resolved on the SERVER from the store catalogue and
 * dashboard settings — any price sent by the browser is ignored.
 *
 * POST /api/orders { customer, items, lang } → { orderNumber, totalCents, currency, messages }
 */
const create = withApi(async ({ request }) => {
	let body: OrderBody;

	try {
		body = (await request.json()) as OrderBody;
	} catch {
		return apiError(400, 'invalid json');
	}

	const rawCustomer = body.customer;
	const countryCode = clean(rawCustomer?.countryCode, 5).toUpperCase();
	const customer: OrderCustomer = {
		name: clean(rawCustomer?.name, 120),
		phone: clean(rawCustomer?.phone, 40),
		email: clean(rawCustomer?.email, 160) || undefined,
		address: clean(rawCustomer?.address, 300),
		city: clean(rawCustomer?.city, 120),
		note: clean(rawCustomer?.note, 500) || undefined,
		country: clean(rawCustomer?.country, 120) || undefined,
		region: clean(rawCustomer?.region, 120) || undefined,
		shippingMethod: clean(rawCustomer?.shippingMethod, 120) || undefined,
		countryCode: countryCode || undefined,
		gift: clean(rawCustomer?.gift, 10) || undefined,
		giftPhone: clean(rawCustomer?.giftPhone, 40) || undefined,
		giftCountry: clean(rawCustomer?.giftCountry, 120) || undefined,
		giftRegion: clean(rawCustomer?.giftRegion, 120) || undefined,
		giftAddress: clean(rawCustomer?.giftAddress, 300) || undefined,
	};

	if (!customer.name || !customer.phone || !customer.address || !customer.city) {
		return apiError(422, 'missing customer fields');
	}

	const incoming = (Array.isArray(body.items) ? body.items : []).slice(0, 50);
	if (!incoming.length) return apiError(422, 'cart is empty');

	let catalog: Map<string, { title: string; variants: { id: string; price: number }[] }>;
	try {
		const { products } = await getProducts({ limit: 200, exclude_types: 'subscription' });
		catalog = new Map(
			products.map(product => [
				product.id,
				{
					title: product.title,
					variants: product.variants.map(v => ({ id: v.id, price: v.sale_price_in_cents ?? v.price_in_cents })),
				},
			]),
		);
	} catch {
		return apiError(502, 'catalog unavailable');
	}

	const items: OrderItem[] = [];
	let totalQuantity = 0;

	for (const raw of incoming) {
		const productId = clean(raw?.productId, 80);
		const variantId = clean(raw?.variantId, 80);
		const quantity = Math.max(1, Math.min(99, Math.round(Number(raw?.quantity) || 1)));
		const product = catalog.get(productId);
		if (!product) return apiError(422, 'unknown product');
		const variant = product.variants.find(v => v.id === variantId) ?? product.variants[0];
		if (!variant || !(variant.price > 0)) return apiError(422, 'unknown variant');

		const stock = await stockFor(productId, variant.id);
		if (stock !== null && quantity > stock) {
			return apiError(409, 'out of stock');
		}

		items.push({ productId, variantId: variant.id, title: product.title, quantity, priceInCents: variant.price });
		totalQuantity += quantity;
	}

	const subtotalCents = items.reduce((sum, item) => sum + item.priceInCents * item.quantity, 0);
	const localCarrier = readAdminData().settings.shipping.localCarrier;
	const localFee = localCarrier?.enabled === false ? 0 : Math.max(0, Number(localCarrier?.fee ?? 2) || 0);
	const shippingCents = Math.round(shippingForOrder(countryCode || 'BH', totalQuantity, localFee).cost * 1000);
	const totalCents = subtotalCents + shippingCents;
	const lang: 'ar' | 'en' = body.lang === 'en' ? 'en' : 'ar';

	const order = createOrder({
		customer: { ...customer, shippingCost: shippingCents / 1000 },
		items,
		subtotalCents,
		shippingCents,
		totalCents,
		currency: 'BHD',
		lang,
	});

	// Confirmation emails are sent only after the payment is confirmed (Tap webhook / verify).
	return json({
		orderNumber: order.number,
		totalCents: order.totalCents,
		subtotalCents,
		shippingCents,
		currency: order.currency,
		customerMessage: customerMessage(order, lang),
		ownerMessage: ownerMessage(order),
		ownerWhatsappUrl: whatsappUrl(ownerMessage(order)),
		email: 'skipped',
	});
});

export const action = create;
