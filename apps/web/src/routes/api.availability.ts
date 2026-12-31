import { json, withApi } from '@/lib/api.server';
import { getProducts } from '@/api/ecommerce-api';
import { toAvailabilityProduct } from '@/lib/availability';

/** Public catalogue summary used by the availability checker (no prices beyond what the shop shows). */
const availabilityCatalog = withApi(async () => {
	const { products } = await getProducts({ limit: 200, exclude_types: 'subscription' });

	return json({
		products: products
			.filter(product => product.type.value !== 'booking' && product.type.value !== 'donation')
			.map(toAvailabilityProduct),
	});
});

export const loader = availabilityCatalog;
