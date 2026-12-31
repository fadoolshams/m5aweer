import { json, withApi } from '@/lib/api.server';
import { formatAmount, ownerMessage, sendOrderEmails, SHOP_WHATSAPP, whatsappUrl } from '@/lib/notify.server';
import { findOrder, updateOrder } from '@/lib/orders.server';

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

	const response = await fetch(`${TAP_CHARGE_URL}/${encodeURIComponent(chargeId)}`, {
		headers: { Authorization: `Bearer ${secret}` },
	});
	const charge = (await response.json()) as {
		status?: string;
		reference?: { order?: string };
		transaction?: { url?: string };
	};

	const orderNumber = Number(charge.reference?.order ?? body.id?.split('_')[0]);

	if (!Number.isInteger(orderNumber) || orderNumber <= 0) {
		return json({ ok: true, ignored: 'no matching order' });
	}

	const order = findOrder(orderNumber);

	if (!order) {
		return json({ ok: true, ignored: 'unknown order' });
	}

	const paid = charge.status === 'CAPTURED' || charge.status === 'AUTHORIZED';
	const terminalFail = ['DECLINED', 'CANCELLED', 'CANCELED', 'FAILED', 'EXPIRED', 'RESTRICTED', 'ABORTED', 'VOID'].includes(charge.status ?? '');
	if (!paid && !terminalFail) {
		// Intermediate statuses (INITIATED / IN_PROGRESS / PENDING): keep the order pending.
		return json({ ok: true, orderNumber: order.number, status: order.status, ignored: charge.status });
	}
	if (order.status === 'paid' && !paid) {
		return json({ ok: true, orderNumber: order.number, status: 'paid', ignored: 'already paid' });
	}
	const updated = updateOrder(order.number, { status: paid ? 'paid' : 'failed' });

	if (paid && updated) {
		await sendOrderEmails(updated);
	}

	return json({
		ok: true,
		orderNumber: order.number,
		status: paid ? 'paid' : 'failed',
		total: formatAmount(order.totalCents, order.currency),
		ownerWhatsapp: whatsappUrl(ownerMessage(updated ?? order), SHOP_WHATSAPP),
	});
});

export const action = webhook;
