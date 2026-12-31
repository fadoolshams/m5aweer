import { readAdminData } from '@/lib/admin-data.server';

/**
 * Catalogue lookup for the Instagram DM bot.
 *
 * Reads the PUBLISHED Lamma storefront (https://obliging-forestgreen-chamois-20.hostingersite.com/shop, public HTML,
 * Inertia props) — never the Lamma dashboard, which we cannot sign into — and answers
 * whether a product (by image filename or by a short description) is in stock, plus its link.
 *
 * POST /api/ig-lookup { secret, imageUrl?, description? } → { ok, match, reply }
 */

const SHOP_ORIGIN = 'https://obliging-forestgreen-chamois-20.hostingersite.com';
const CACHE_TTL = 10 * 60 * 1000;

type CatalogItem = {
	id: number;
	title: string;
	price: string;
	available: boolean;
	url: string;
	images: string[];
};

let cache: { at: number; items: CatalogItem[] } | null = null;

const decodeEntities = (value: string) =>
	value
		.replace(/&quot;/g, '"')
		.replace(/&#0?38;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&');

const normalizeArabic = (input: string) =>
	input
		.replace(/[\u064B-\u0652\u0670\u0640]/g, '')
		.replace(/[أإآٱ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه')
		.replace(/[^\p{L}\p{N}\s]/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.toLowerCase();

async function loadCatalog(): Promise<CatalogItem[]> {
	if (cache && Date.now() - cache.at < CACHE_TTL) return cache.items;
	const items: CatalogItem[] = [];

	// Page 1 tells us the last page; fetch the rest.
	let lastPage = 3;
	for (let page = 1; page <= lastPage; page += 1) {
		let html = '';
		try {
			const response = await fetch(`${SHOP_ORIGIN}/shop?page=${page}`, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', Accept: 'text/html,application/xhtml+xml' } });
			if (!response.ok) continue;
			html = await response.text();
		} catch {
			continue;
		}
		const match = html.match(/data-page="([^"]+)"/);
		if (!match) continue;
		let props: { products?: { data?: Record<string, unknown>[]; meta?: { last_page?: number } } };
		try {
			props = JSON.parse(decodeEntities(match[1])) as typeof props;
		} catch {
			continue;
		}
		const meta = props.products?.meta;
		if (meta?.last_page && typeof meta.last_page === 'number') lastPage = Math.min(10, Math.max(1, meta.last_page));
		for (const raw of props.products?.data ?? []) {
			const name = raw.name as { ar?: string; en?: string } | string | undefined;
			const slug = raw.slug as { ar?: string; en?: string } | string | undefined;
			const title = typeof name === 'string' ? name : (name?.ar ?? name?.en ?? '');
			const slugAr = typeof slug === 'string' ? slug : (slug?.ar ?? slug?.en ?? '');
			if (!title) continue;
			const images: string[] = [];
			for (const key of ['shop_images', 'product_images']) {
				const list = (raw[key] as { image?: string }[] | null) ?? [];
				for (const entry of list) {
					if (entry?.image) images.push(entry.image.startsWith('http') ? entry.image : `${SHOP_ORIGIN}${entry.image}`);
				}
			}
			const manageStock = raw.manage_stock === true;
			const quantity = Number(raw.quantity ?? 0) || 0;
			const available = raw.in_stock === true || (manageStock && quantity > 0) || (!manageStock && raw.in_stock !== false);
			items.push({
				id: Number(raw.id ?? 0),
				title,
				price: String(raw.final_price ?? raw.price ?? ''),
				available,
				url: `${SHOP_ORIGIN}/product/${encodeURIComponent(slugAr)}`,
				images,
			});
		}
	}

	if (items.length > 0) cache = { at: Date.now(), items };
	return cache?.items ?? items;
}

const messageFor = (item: CatalogItem | null): string => {
	if (!item) return 'ما لقيت المنتج في المتجر 🤍 ممكن ترسلين اسم المنتج أو تكتبينه لي؟';
	const price = item.price ? ` — ${item.price} د.ب` : '';
	if (item.available) return `هذا المنتج متوفر ✅\n${item.title}${price}\n${item.url}`;
	return `نفذ من المخزون حالياً ⏳\n${item.title}${price}\n${item.url}\nتقدرين تسجلين إيميلج في صفحة المنتج عشان نعلمج أول ما يتوفر.`;
};

export const action = async ({ request }: { request: Request }) => {
	let body: { secret?: string; imageUrl?: string; description?: string; debug?: boolean };
	try {
		body = (await request.json()) as typeof body;
	} catch {
		return Response.json({ ok: false, error: 'bad-json' }, { status: 400 });
	}

	const bot = readAdminData().settings.igBot;
	if (!body.secret || body.secret !== bot?.verifyToken) {
		return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
	}

	const items = await loadCatalog();
	const imageUrl = String(body.imageUrl ?? '');
	const description = String(body.description ?? '');
	let found: CatalogItem | null = null;

	// 1) exact image file match (e.g. customer shared a product photo from the site itself)
	if (imageUrl) {
		const fileName = imageUrl.split('?')[0].split('/').pop() ?? '';
		if (fileName.length > 6) {
			found = items.find(item => item.images.some(image => image.includes(fileName))) ?? null;
		}
	}

	// 2) match by AI description against product titles
	if (!found && description) {
		const words = normalizeArabic(description)
			.split(' ')
			.filter(word => word.length >= 3);
		let best: { item: CatalogItem; score: number } | null = null;
		for (const item of items) {
			const title = normalizeArabic(item.title);
			let score = 0;
			for (const word of words) if (title.includes(word)) score += word.length;
			if (score > 0 && (!best || score > best.score)) best = { item, score };
		}
		found = best?.item ?? null;
	}

	const reply = messageFor(found);
	return Response.json({
		ok: true,
		...(body.debug ? { count: items.length, sample: items.slice(0, 3).map(item => item.title) } : {}),
		match: found ? { id: found.id, title: found.title, price: found.price, available: found.available, url: found.url } : null,
		reply,
	});
};
