import { addStockAlert } from '@/lib/admin-data.server';

/** Public endpoint: a visitor asks to be emailed when a sold-out product is back in stock. */
export async function action({ request }: { request: Request }) {
	const body = (await request.json().catch(() => null)) as
		| { productId?: string; productTitle?: string; handle?: string; email?: string; image?: string }
		| null;
	const email = String(body?.email ?? '').trim();
	if (!body?.productId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		return Response.json({ ok: false, error: 'invalid-email' }, { status: 400 });
	}
	addStockAlert({
		productId: String(body.productId),
		productTitle: String(body.productTitle ?? ''),
		handle: String(body.handle ?? ''),
		email,
		image: typeof body.image === 'string' ? body.image : undefined,
	});
	return Response.json({ ok: true });
}
