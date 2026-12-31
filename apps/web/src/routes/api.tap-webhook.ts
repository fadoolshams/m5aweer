import { json, withApi } from '@/lib/api.server';
import { formatAmount, ownerMessage, SHOP_WHATSAPP, whatsappUrl } from '@/lib/notify.server';
import { findOrder } from '@/lib/orders.server';
import { settleCharge, type TapChargeInfo } from '@/lib/payment.server';

const TAP_CHARGE_URL = 'https://api.tap.company/v2/charges';

type TapWebhookBody = { id?: string; status?: string };

/**
 * Tap notifies this endpoint after the buyer finishes on the hosted page. The charge is
 * re-read from Tap (never trusted from the callback body) before the order is marked paid.
 *
 * POST /api/tap-webhook
 */
const webhook = withApi(async ({ request }) => {
	let body: TapWebhookBody;

	try {
		body = (await request.json()) as TapWebhookBody;
	} catch {
		return json({ ok: true, ignored: 'invalid json' });
	}

	const chargeId = body.id;
	const secret = process.env.TAP_SECRET_KEY;

	if (!chargeId || !secret) {
		return json({ ok: true, ignored: 'no charge id' });
	}

	// The charge is always re-read from Tap with our secret — the callback body is not trusted.
	const response = await fetch(`${TAP_CHARGE_URL}/${encodeURIComponent(chargeId)}`, {
		headers: { Authorization: `Bearer ${secret}` },
	});
	if (!response.ok) return json({ ok: true, ignored: 'charge not found' }, { status: 200 });
	const charge = (await response.json()) as TapChargeInfo;

	const orderNumber = Number(charge.reference?.order ?? body.id?.split('_')[0]);

	if (!Number.isInteger(orderNumber) || orderNumber <= 0) {
		return json({ ok: true, ignored: 'no matching order' });
	}

	const order = findOrder(orderNumber);
	if (!order) return json({ ok: true, ignored: 'unknown order' });

	// Idempotent: repeated webhooks for the same charge/order settle once.
	if (order.status === 'paid') {
		return json({ ok: true, orderNumber: order.number, status: 'paid', ignored: 'already paid' });
	}

	const settled = await settleCharge(order.number, charge);
	const finalOrder = settled.order ?? order;

	return json({
		ok: true,
		orderNumber: order.number,
		status: finalOrder.status,
		ignored: settled.changed ? undefined : settled.result,
		total: formatAmount(finalOrder.totalCents, finalOrder.currency),
		ownerWhatsapp: settled.result === 'paid' ? whatsappUrl(ownerMessage(finalOrder), SHOP_WHATSAPP) : undefined,
	});
});

export const action = webhook;
