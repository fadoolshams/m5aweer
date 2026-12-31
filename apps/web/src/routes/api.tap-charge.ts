import { apiError, json, withApi } from '@/lib/api.server';
import { findOrder, updateOrder } from '@/lib/orders.server';

const TAP_CHARGES_URL = 'https://api.tap.company/v2/charges';

type TapCharge = {
	id?: string;
	status?: string;
	transaction?: { url?: string };
};

/**
 * Starts a Tap payment for an order created by `/api/orders`. The secret key stays on the
 * server: the buyer only ever sees the Tap-hosted page, which handles cards, Apple Pay and
 * mada in Arabic.
 *
 * POST /api/tap-charge { orderNumber } → { redirectUrl, chargeId }
 */
const charge = withApi(async ({ request }) => {
	const secret = process.env.TAP_SECRET_KEY;

	if (!secret) {
		return apiError(503, 'payment provider is not configured');
	}

	let body: { orderNumber?: number };

	try {
		body = (await request.json()) as { orderNumber?: number };
	} catch {
		return apiError(400, 'invalid json');
	}

	const orderNumber = Number(body.orderNumber);

	if (!Number.isInteger(orderNumber) || orderNumber <= 0) {
		return apiError(400, 'invalid order number');
	}

	const order = findOrder(orderNumber);

	if (!order) {
		return apiError(404, 'order not found');
	}

	const origin = new URL(request.url).origin;
	const [firstName, ...rest] = order.customer.name.split(' ');
	const phoneDigits = order.customer.phone.replace(/[^\d]/g, '');

	const payload = {
		amount: order.totalCents / 1000,
		currency: order.currency,
		threeDSecure: true,
		save_card: false,
		description: `Order ${order.number} — ${order.customer.name}`,
		statement_descriptor: 'Makhawir Al Ain',
		metadata: { order: String(order.number) },
		reference: { transaction: String(order.number), order: String(order.number) },
		receipt: { email: Boolean(order.customer.email), sms: false },
		customer: {
			first_name: firstName || order.customer.name,
			last_name: rest.join(' ') || '-',
			...(order.customer.email ? { email: order.customer.email } : {}),
			phone: { country_code: '973', number: phoneDigits.replace(/^973/, '') },
		},
		source: { id: 'src_all' },
		redirect: { url: `${origin}/checkout-pay/done?order=${order.number}` },
		post: { url: `${origin}/api/tap-webhook` },
	};

	let response: Response;

	try {
		response = await fetch(TAP_CHARGES_URL, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${secret}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(payload),
		});
	} catch (error) {
		return apiError(502, `payment provider unreachable: ${error instanceof Error ? error.message : ''}`);
	}

	const data = (await response.json()) as TapCharge & { errors?: unknown };

	if (!response.ok) {
		return apiError(502, `tap error: ${JSON.stringify(data).slice(0, 300)}`);
	}

	const redirectUrl = data.transaction?.url;

	if (!redirectUrl) {
		return apiError(502, 'tap returned no redirect url');
	}

	// Tap's hosted page defaults to English; pass the buyer's language through so an Arabic
	// shopper pays on an Arabic page.
	const language = order.lang === 'en' ? 'en' : 'ar';
	const localizedUrl = /[?&]language=/.test(redirectUrl)
		? redirectUrl.replace(/([?&]language=)[^&]*/, `$1${language}`)
		: `${redirectUrl}&language=${language}`;

	updateOrder(order.number, { tapChargeId: data.id ?? null });

	return json({ redirectUrl: localizedUrl, chargeId: data.id ?? null });
});

export const action = charge;
