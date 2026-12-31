import { sendOrderEmails } from '@/lib/notify.server';
import { decrementStock } from '@/lib/inventory.server';
import { findOrder, updateOrder, type Order, type OrderStatus } from '@/lib/orders.server';

export type TapChargeInfo = {
	id?: string;
	status?: string;
	amount?: number;
	currency?: string;
	reference?: { order?: string; transaction?: string };
	transaction?: { url?: string };
};

const PAID_STATUSES = ['CAPTURED', 'AUTHORIZED'];
const FAILED_STATUSES = ['DECLINED', 'CANCELLED', 'CANCELED', 'FAILED', 'EXPIRED', 'RESTRICTED', 'ABORTED', 'VOID'];

/**
 * Applies a Tap charge (already re-read from Tap with our secret key) to its order.
 * Verifies the charge belongs to this order AND that amount/currency match, then marks
 * paid, emails once, and decrements stock once.
 */
export async function settleCharge(orderNumber: number, charge: TapChargeInfo): Promise<{ order: Order | null; changed: boolean; result: string }> {
	const order = findOrder(orderNumber);
	if (!order) return { order: null, changed: false, result: 'unknown order' };

	const referenceOrder = String(charge.reference?.order ?? '');
	if (referenceOrder && referenceOrder !== String(order.number)) {
		return { order, changed: false, result: 'reference mismatch' };
	}

	const status = String(charge.status ?? '');
	const paid = PAID_STATUSES.includes(status);
	const failed = FAILED_STATUSES.includes(status);

	if (!paid && !failed) return { order, changed: false, result: `intermediate ${status}` };

	if (order.status === 'paid') return { order, changed: false, result: 'already paid' };
	if (order.status !== 'pending' && order.status !== 'failed') {
		return { order, changed: false, result: `immutable ${order.status}` };
	}
	if (failed) {
		const updated = updateOrder(order.number, { status: 'failed' as OrderStatus });
		return { order: updated ?? order, changed: true, result: 'failed' };
	}

	// Paid: the amount and currency must match what the server priced for this order.
	const paidAmount = Math.round(Number(charge.amount ?? NaN) * 1000);
	const currency = String(charge.currency ?? '').toUpperCase();
	const amountOk = Number.isFinite(paidAmount) && paidAmount === order.totalCents;
	const currencyOk = !currency || currency === order.currency.toUpperCase();
	if (!amountOk || !currencyOk) {
		return { order, changed: false, result: `amount/currency mismatch (${charge.amount} ${charge.currency})` };
	}

	const updated = updateOrder(order.number, { status: 'paid', tapChargeId: charge.id ?? order.tapChargeId });
	if (updated) {
		await sendOrderEmails(updated);
		if (!updated.stockDecremented) {
			try {
				for (const item of updated.items) {
					if (item.productId && item.variantId) await decrementStock(item.productId, item.variantId, item.quantity);
				}
				updateOrder(updated.number, { stockDecremented: true });
			} catch {
				/* stock sync is best effort; payment stands */
			}
		}
	}
	return { order: updated ?? order, changed: true, result: 'paid' };
}
