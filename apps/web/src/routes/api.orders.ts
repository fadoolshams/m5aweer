import { apiError, json, withApi } from '@/lib/api.server';
import { customerMessage, ownerMessage, whatsappUrl } from '@/lib/notify.server';
import { createOrder, type OrderCustomer, type OrderItem } from '@/lib/orders.server';
import { readAdminData } from '@/lib/admin-data.server';

type OrderBody = {
	customer?: Partial<OrderCustomer>;
	items?: OrderItem[];
	lang?: 'ar' | 'en';
};

const clean = (value: unknown, max = 200): string =>
	typeof value === 'string' ? value.trim().slice(0, max) : '';

/**
 * Creates an order from the shop's own checkout page: the store's hosted checkout cannot
 * be used with a payment provider it does not support, so the order is recorded here and
 * paid for through the provider the shop actually uses.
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

	const rawCustomer = body.customer as (Partial<OrderCustomer> & { countryCode?: string }) | undefined;
	const countryCode = clean(rawCustomer?.countryCode, 5).toUpperCase();
	const customer: OrderCustomer = {
		name: clean(body.customer?.name, 120),
		phone: clean(body.customer?.phone, 40),
		email: clean(body.customer?.email, 160) || undefined,
		address: clean(body.customer?.address, 300),
		city: clean(body.customer?.city, 120),
		note: clean(body.customer?.note, 500) || undefined,
		country: clean(rawCustomer?.country, 120) || undefined,
		region: clean(rawCustomer?.region, 120) || undefined,
		shippingMethod: clean(rawCustomer?.shippingMethod, 120) || undefined,
		shippingCost: Math.max(0, Number(rawCustomer?.shippingCost ?? 0) || 0),
		gift: clean(rawCustomer?.gift, 10) || undefined,
		giftPhone: clean(rawCustomer?.giftPhone, 40) || undefined,
		giftCountry: clean(rawCustomer?.giftCountry, 120) || undefined,
		giftRegion: clean(rawCustomer?.giftRegion, 120) || undefined,
		giftAddress: clean(rawCustomer?.giftAddress, 300) || undefined,
	};

	if (!customer.name || !customer.phone || !customer.address || !customer.city) {
		return apiError(422, 'missing customer fields');
	}

	const items = (Array.isArray(body.items) ? body.items : [])
		.map(item => ({
			title: clean(item?.title, 200),
			variantTitle: clean(item?.variantTitle, 120) || undefined,
			quantity: Math.max(1, Math.min(99, Number(item?.quantity) || 1)),
			priceInCents: Math.max(0, Math.round(Number(item?.priceInCents) || 0)),
			image: clean((item as { image?: string })?.image, 500) || undefined,
		}))
		.filter(item => item.title && item.priceInCents > 0);

	if (!items.length) {
		return apiError(422, 'cart is empty');
	}

	const subtotalCents = items.reduce((sum, item) => sum + item.priceInCents * item.quantity, 0);
	// Bahrain orders always use the local-carrier fee saved in the dashboard settings;
	// Gulf orders use the SMSA amount the checkout calculated for the parcel weight.
	const localCarrier = readAdminData().settings.shipping.localCarrier;
	const localFee = localCarrier?.enabled === false ? 0 : Math.max(0, Number(localCarrier?.fee ?? 2) || 0);
	const shippingCents = countryCode === 'BH' ? Math.round(localFee * 1000) : Math.round(customer.shippingCost ? customer.shippingCost * 1000 : Math.max(0, Number(process.env.SHIPPING_FLAT_CENTS ?? 0)));
	const lang: 'ar' | 'en' = body.lang === 'en' ? 'en' : 'ar';
	const order = createOrder({
		customer,
		items,
		subtotalCents,
		shippingCents,
		totalCents: subtotalCents + shippingCents,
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
