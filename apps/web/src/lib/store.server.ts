/** Management calls must go to the developers API host (api-ecommerce.hostinger.com serves the storefront only). */
const API = 'https://developers.hostinger.com/api';
const KEY = process.env.HOSTINGER_API_TOKEN ?? process.env.ECOMMERCE_API_KEY ?? '';
/** The env value holds a sales-channel id (scha_*), the API needs the store id (store_*). */
const ENV_STORE = process.env.ECOMMERCE_STORE_ID ?? '';
const STORE = ENV_STORE.startsWith('store_') ? ENV_STORE : 'store_01MAEN1Y40S7TCRX12SFZA8YAC';

const headers = () => ({
	Authorization: `Bearer ${KEY}`,
	'Content-Type': 'application/json',
	Accept: 'application/json',
});

export type StoreProductPatch = {
	name?: string;
	description?: string;
	status?: 'published' | 'draft';
};

/** Updates a product on the live store (name / description / publish status). */
export const updateStoreProduct = async (productId: string, patch: StoreProductPatch): Promise<{ ok: boolean; error?: string }> => {
	if (!KEY) return { ok: false, error: 'missing-api-key' };
	const response = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}`, {
		method: 'PATCH',
		headers: headers(),
		body: JSON.stringify(patch),
	});
	if (response.ok) return { ok: true };
	return { ok: false, error: (await response.text()).slice(0, 300) };
};

/** Uploads one product image by URL (the API needs image_url or object_name). */
export const addStoreImage = async (productId: string, imageUrl: string): Promise<{ ok: boolean; error?: string }> => {
	if (!KEY) return { ok: false, error: 'missing-api-key' };
	const response = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}/images`, {
		method: 'POST',
		headers: headers(),
		body: JSON.stringify({ image_url: imageUrl }),
	});
	if (response.ok) return { ok: true };
	return { ok: false, error: (await response.text()).slice(0, 300) };
};


/** Adds only the images the product does not already have (dashboard saves all images each time). */
export const syncStoreImages = async (productId: string, imageUrls: string[]): Promise<{ ok: boolean; added: number; error?: string }> => {
	if (!KEY) return { ok: false, added: 0, error: 'missing-api-key' };
	const base = (process.env.PUBLIC_SITE_URL ?? '').replace(/\/$/, '');
	const urls = imageUrls
		.map(url => (typeof url === 'string' && url.startsWith('/') && base ? `${base}${url}` : url))
		.filter(url => typeof url === 'string' && /^https?:\/\//.test(url));
	if (!urls.length) return { ok: true, added: 0 };
	try {
		const current = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}`, { headers: headers() });
		const body = current.ok ? ((await current.json()) as { data?: Record<string, unknown> } | Record<string, unknown>) : {};
		const product = ((body as { data?: Record<string, unknown> }).data ?? body) as Record<string, unknown>;
		const existing = Array.isArray(product.images)
			? (product.images as { url?: string }[]).map(image => String(image?.url ?? '').replace(/^https?:\/\/[^/]+/, ''))
			: [];
		let added = 0;
		for (const url of urls) {
			if (existing.includes(url.replace(/^https?:\/\/[^/]+/, ''))) continue;
			const result = await addStoreImage(productId, url);
			if (result.ok) added += 1;
		}
		return { ok: true, added };
	} catch (error) {
		return { ok: false, added: 0, error: String(error).slice(0, 200) };
	}
};

export type NewStoreProduct = {
	name: string;
	priceInCents: number;
	description?: string;
	sku?: string;
	stock?: number;
	weightKg?: number;
	status?: 'published' | 'draft';
	imageUrl?: string;
};

/** Creates a real product in the live store. */
export const createStoreProduct = async (input: NewStoreProduct): Promise<{ ok: boolean; id?: string; error?: string }> => {
	if (!KEY) return { ok: false, error: 'missing-api-key' };
	const body: Record<string, unknown> = {
		name: input.name,
		status: input.status ?? 'draft',
		description: input.description ?? '',
		price: input.priceInCents,
		currency_code: 'bhd',
	};
	if (input.sku) body.sku = input.sku;
	if (typeof input.stock === 'number') body.inventory_quantity = input.stock;
	if (typeof input.weightKg === 'number') body.weight = input.weightKg;
	if (input.imageUrl) body.image = input.imageUrl;

	const response = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products/physical`, {
		method: 'POST',
		headers: headers(),
		body: JSON.stringify(body),
	});
	const text = await response.text();
	if (response.ok) {
		try {
			const parsed = JSON.parse(text) as { data?: { id?: string } };
			return { ok: true, id: parsed.data?.id };
		} catch {
			return { ok: true };
		}
	}
	return { ok: false, error: text.slice(0, 300) };
};

/** Lists store products page by page (bulk work needs id + sku). */
export const listStoreProducts = async (page = 1, perPage = 100): Promise<{ ok: boolean; items?: unknown[]; error?: string }> => {
	if (!KEY) return { ok: false, error: 'missing-api-key' };
	const response = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products?per_page=${perPage}&page=${page}`, {
		headers: headers(),
	});
	const text = await response.text();
	if (!response.ok) return { ok: false, error: text.slice(0, 300) };
	try {
		const parsed = JSON.parse(text) as { data?: unknown[] };
		const items = Array.isArray(parsed) ? parsed : (parsed.data ?? []);
		return { ok: true, items };
	} catch {
		return { ok: false, error: 'bad-json' };
	}
};

/** Deletes a product from the live store. */
export const deleteStoreProduct = async (productId: string): Promise<{ ok: boolean; error?: string }> => {
	if (!KEY) return { ok: false, error: 'missing-api-key' };
	const response = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}`, {
		method: 'DELETE',
		headers: headers(),
	});
	if (response.ok) return { ok: true };
	return { ok: false, error: (await response.text()).slice(0, 300) };
};

/** Reads one product with its variants (price + stock live here). */
export const readStoreProduct = async (
	productId: string,
): Promise<{ id: string; title: string; status: string; description: string; variants: { id: string; priceInCents: number; stock: number }[] } | null> => {
	if (!KEY) return null;
	const [productResponse, variantsResponse] = await Promise.all([
		fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}`, { headers: headers() }),
		fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}/variants`, { headers: headers() }),
	]);
	if (!productResponse.ok) return null;
	const raw = (await productResponse.json()) as { data?: Record<string, unknown> } | Record<string, unknown>;
	const product = (raw as { data?: Record<string, unknown> }).data ?? (raw as Record<string, unknown>);
	const variantsRaw = variantsResponse.ok ? ((await variantsResponse.json()) as { data?: unknown[] }) : { data: [] };
	const variants = Array.isArray(variantsRaw.data) ? variantsRaw.data : [];
	return {
		id: String(product.id ?? productId),
		title: String(product.title ?? product.name ?? ''),
		status: String(product.status ?? 'published'),
		description: String(product.description ?? ''),
		variants: (variants as Record<string, unknown>[]).map(item => {
			const prices = (item.prices as { amount?: number }[] | undefined) ?? [];
			return {
				id: String(item.id ?? ''),
				priceInCents: Number(prices[0]?.amount ?? 0),
				stock: Number(item.inventory_quantity ?? 0),
			};
		}),
	};
};


/** Updates the first variant of a product (price, inventory, sku). */
export const setStoreVariant = async (
	productId: string,
	patch: { inventoryQuantity?: number; manageInventory?: boolean; sku?: string; priceInCents?: number },
): Promise<{ ok: boolean; error?: string }> => {
	if (!KEY) return { ok: false, error: 'missing-api-key' };
	const listResponse = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}/variants`, { headers: headers() });
	if (!listResponse.ok) return { ok: false, error: `variants ${listResponse.status}` };
	const listed = (await listResponse.json()) as { data?: { id?: string }[] };
	const variantId = listed.data?.[0]?.id;
	if (!variantId) return { ok: false, error: 'no-variant' };
	const body: Record<string, unknown> = { variant_id: variantId };
	if (typeof patch.inventoryQuantity === 'number') body.inventory_quantity = Math.max(0, Math.round(patch.inventoryQuantity));
	if (typeof patch.manageInventory === 'boolean') body.manage_inventory = patch.manageInventory;
	if (patch.sku) body.sku = patch.sku;
	if (typeof patch.priceInCents === 'number') body.prices = [{ amount: Math.round(patch.priceInCents), currency_code: 'bhd' }];
	const response = await fetch(`${API}/ecommerce/v1/stores/${STORE}/products/${productId}/variants/batch`, {
		method: 'PATCH',
		headers: headers(),
		body: JSON.stringify({ variants: [body] }),
	});
	if (response.ok) return { ok: true };
	return { ok: false, error: (await response.text()).slice(0, 300) };
};
