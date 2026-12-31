import { removeCartSnapshot, saveCartSnapshot } from '@/lib/admin-data.server';

/** Public endpoint: the storefront reports its cart so the dashboard can list abandoned carts. */
export async function action({ request }: { request: Request }) {
	const body = (await request.json().catch(() => null)) as
		| { id?: string; total?: number; items?: { title?: string; qty?: number; price?: number; image?: string }[] }
		| null;
	if (!body || typeof body.id !== 'string') return Response.json({ ok: false }, { status: 400 });
	const items = Array.isArray(body.items)
		? body.items
				.filter(item => item && typeof item.title === 'string')
				.map(item => ({
					title: String(item.title),
					qty: Math.max(1, Math.floor(Number(item.qty) || 1)),
					price: Math.max(0, Math.round(Number(item.price) || 0)),
					image: typeof item.image === 'string' ? item.image : '',
				}))
		: [];
	if (items.length === 0) {
		removeCartSnapshot(body.id);
		return Response.json({ ok: true });
	}
	saveCartSnapshot({
		id: body.id,
		at: new Date().toISOString(),
		total: Math.max(0, Math.round(Number(body.total) || 0)),
		items,
	});
	return Response.json({ ok: true });
}
