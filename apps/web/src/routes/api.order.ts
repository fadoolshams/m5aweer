import { apiError, json, withApi } from '@/lib/api.server';
import { customerMessage } from '@/lib/notify.server';
import { findOrder } from '@/lib/orders.server';
import { settleCharge, type TapChargeInfo } from '@/lib/payment.server';

/**
 * The confirmation page's view of one order.
 * Public by necessity (the buyer returns from Tap with ?order=&tap_id=), so it returns only
 * the minimum: no customer name, phone, email, address or owner messages.
 * When ?tap_id is present the charge is re-read from Tap and applied only if it belongs to
 * this order and its amount/currency match.
 *
 * GET /api/order?number=7&tap_id=...
 */
const read = withApi(async ({ request }) => {
	const params = new URL(request.url).searchParams;
	const number = Number(params.get('number'));

	if (!Number.isInteger(number) || number <= 0) {
		return apiError(400, 'invalid order number');
	}

	const order = findOrder(number);

	if (!order) {
		return apiError(404, 'order not found');
	}

	const tapId = params.get('tap_id');
	if (order.status !== 'paid' && tapId && process.env.TAP_SECRET_KEY) {
		try {
			const response = await fetch(`https://api.tap.company/v2/charges/${encodeURIComponent(tapId)}`, {
				headers: { Authorization: `Bearer ${process.env.TAP_SECRET_KEY}` },
			});
			if (response.ok) {
				const charge = (await response.json()) as TapChargeInfo;
				await settleCharge(order.number, charge);
			}
		} catch {
			/* keep pending; the webhook will settle it */
		}
	}

	const fresh = findOrder(order.number) ?? order;

	return json({
		orderNumber: order.number,
		status: fresh.status,
		totalCents: fresh.totalCents,
		currency: order.currency,
		createdAt: order.createdAt,
		items: order.items.map(item => ({ title: item.title, quantity: item.quantity, priceInCents: item.priceInCents })),
		customerMessage: customerMessage(fresh, fresh.lang),
	});
});

export const loader = read;
