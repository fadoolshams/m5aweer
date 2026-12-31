import fs from 'node:fs';
import path from 'node:path';

/**
 * Catalogue images live on hosts that send no CORS headers (`cdn.zyrosite.com`), so we
 * serve them from our own origin: files already mirrored under /media/products are read
 * from disk, anything new is fetched once and cached locally. That keeps every product
 * image working (never a broken "?") even when the store re-hosts an uploaded photo.
 */
const ALLOWED_HOSTS = new Set(['cdn.zyrosite.com', 'images.hostinger.com', 'api.lamma.ai', 'm5aweeralaeen.com']);

const candidateDirs = (): string[] => {
	const cwd = process.cwd();
	return [
		path.join(cwd, 'apps/web/public/media/products'),
		path.join(cwd, 'dist/apps/web/client/media/products'),
		path.join(cwd, 'media/products'),
	];
};

const localFileFor = (target: URL): string | null => {
	if (target.hostname !== 'cdn.zyrosite.com') return null;
	const name = path.basename(target.pathname);
	if (!name || !/^[A-Za-z0-9._-]+$/.test(name)) return null;
	for (const dir of candidateDirs()) {
		const file = path.join(dir, name);
		if (fs.existsSync(file)) return file;
	}
	return null;
};

const saveLocally = (target: URL, buffer: Buffer): void => {
	if (target.hostname !== 'cdn.zyrosite.com') return;
	const name = path.basename(target.pathname);
	if (!name || !/^[A-Za-z0-9._-]+$/.test(name)) return;
	for (const dir of candidateDirs()) {
		try {
			if (!fs.existsSync(dir)) continue;
			fs.writeFileSync(path.join(dir, name), buffer);
			return;
		} catch {
			/* try the next directory */
		}
	}
};

export async function loader({ request }: { request: Request }): Promise<Response> {
	const src = new URL(request.url).searchParams.get('src');

	if (!src) {
		return new Response('missing image url', { status: 400 });
	}

	let target: URL;

	try {
		target = new URL(src);
	} catch {
		return new Response('invalid image url', { status: 400 });
	}

	// Only https, and only the asset hosts the catalogue actually uses: the query string
	// comes from the browser, so an open proxy here would be an SSRF hole.
	if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) {
		return new Response('unsupported image host', { status: 400 });
	}

	const local = localFileFor(target);
	if (local) {
		const type = path.extname(local).toLowerCase();
		const contentType = type === '.png' ? 'image/png' : type === '.webp' ? 'image/webp' : type === '.gif' ? 'image/gif' : type === '.avif' ? 'image/avif' : 'image/jpeg';
		return new Response(new Uint8Array(fs.readFileSync(local)), {
			status: 200,
			headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=31536000, immutable' },
		});
	}

	let upstream: Response;

	try {
		upstream = await fetch(target, { headers: { Accept: 'image/*' } });
	} catch {
		return new Response('image fetch failed', { status: 502 });
	}

	if (!upstream.ok || !upstream.body) {
		return new Response('image fetch failed', { status: 502 });
	}

	const buffer = Buffer.from(await upstream.arrayBuffer());
	try {
		saveLocally(target, buffer);
	} catch {
		/* caching is best effort */
	}

	return new Response(new Uint8Array(buffer), {
		status: 200,
		headers: {
			'Content-Type': upstream.headers.get('Content-Type') ?? 'image/webp',
			'Cache-Control': 'public, max-age=86400',
		},
	});
}
