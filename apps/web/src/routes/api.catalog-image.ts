import { apiError, withApi } from '@/lib/api.server';

/**
 * Catalogue images live on hosts that send no CORS headers (`cdn.zyrosite.com`), so a
 * browser `fetch` cannot read their pixels and the availability checker can never compare
 * them. Serve them from our own origin instead: this route does the fetch server-side,
 * where CORS does not apply, and streams the bytes back.
 */
const ALLOWED_HOSTS = new Set(['cdn.zyrosite.com', 'images.hostinger.com', 'api.lamma.ai', 'm5aweeralaeen.com']);

const catalogImage = withApi(async ({ request }) => {
	const src = new URL(request.url).searchParams.get('src');

	if (!src) {
		return apiError(400, 'missing image url');
	}

	let target: URL;

	try {
		target = new URL(src);
	} catch {
		return apiError(400, 'invalid image url');
	}

	// Only https, and only the asset hosts the catalogue actually uses: the query string
	// comes from the browser, so an open proxy here would be an SSRF hole.
	if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) {
		return apiError(400, 'unsupported image host');
	}

	let upstream: Response;

	try {
		upstream = await fetch(target, { headers: { Accept: 'image/*' } });
	} catch {
		return apiError(502, 'image fetch failed');
	}

	if (!upstream.ok || !upstream.body) {
		return apiError(502, 'image fetch failed');
	}

	return new Response(upstream.body, {
		status: 200,
		headers: {
			'Content-Type': upstream.headers.get('Content-Type') ?? 'image/webp',
			'Cache-Control': 'public, max-age=86400',
		},
	});
});

export const loader = catalogImage;
