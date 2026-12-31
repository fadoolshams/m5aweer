import { apiError, json, withApi } from '@/lib/api.server';
import { customerMessage, ownerMessage, whatsappUrl } from '@/lib/notify.server';
import { findOrder, updateOrder } from '@/lib/orders.server';
import { sendOrderEmails } from '@/lib/notify.server';

/**
 * The confirmation page's read-only view of one order. Only the fields a buyer already
 * knows are returned, so the endpoint can stay public.
 *
 * GET /api/order?number=7
 */
const read = withApi(async ({ request }) => {
	const params = new URL(request.url).searchParams;
	const raw = params.get('number');
	const number = Number(raw);

	if (!Number.isInteger(number) || number <= 0) {
		return apiError(400, 'invalid order number');
	}

	const order = findOrder(number);

	if (!order) {
		return apiError(404, 'order not found');
	}

	// If the buyer has just returned from Tap, confirm the charge right away (webhook fallback).
	const tapId = params.get('tap_id');
	if (order.status !== 'paid' && tapId && process.env.TAP_SECRET_KEY) {
		try {
			const response = await fetch(`https://api.tap.company/v2/charges/${encodeURIComponent(tapId)}`, {
				headers: { Authorization: `Bearer ${process.env.TAP_SECRET_KEY}` },
			});
			const charge = (await response.json()) as { status?: string; reference?: { order?: string } };
			const paid = charge.status === 'CAPTURED' || charge.status === 'AUTHORIZED';
			const terminalFail = ['DECLINED', 'CANCELLED', 'CANCELED', 'FAILED', 'EXPIRED', 'RESTRICTED', 'ABORTED', 'VOID'].includes(charge.status ?? '');
			if (paid || terminalFail) {
				const updated = updateOrder(order.number, { status: paid ? 'paid' : 'failed' });
				if (paid && updated) await sendOrderEmails(updated);
			}
		} catch {
			/* keep pending; webhook will settle it */
		}
	}

	const fresh = findOrder(order.number) ?? order;

	return json({
		orderNumber: order.number,
		status: fresh.status,
		totalCents: fresh.totalCents,
		currency: order.currency,
		createdAt: order.createdAt,
		customerName: order.customer.name,
		items: order.items,
		customerMessage: customerMessage(fresh, fresh.lang),
		ownerWhatsappUrl: whatsappUrl(ownerMessage(fresh)),
	});
});

export const loader = read;
