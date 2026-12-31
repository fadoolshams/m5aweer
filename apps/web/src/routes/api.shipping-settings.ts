import { json, withApi } from '@/lib/api.server';
import { readAdminData } from '@/lib/admin-data.server';

/** Public shipping settings used by the checkout page (local carrier name, fee, delivery window). */
const shippingSettings = withApi(async () => {
	const local = readAdminData().settings.shipping.localCarrier;

	return json({
		localCarrier: {
			enabled: local?.enabled !== false,
			name: local?.name ?? '',
			phone: local?.phone ?? '',
			fee: Number(local?.fee ?? 2) || 0,
			days: local?.days ?? '',
			note: local?.note ?? '',
		},
	});
});

export const loader = shippingSettings;
