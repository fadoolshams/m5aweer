import fs from 'node:fs';
import path from 'node:path';
import { uploadsDir } from '@/lib/admin-data.server';

const TYPES: Record<string, string> = {
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.gif': 'image/gif',
	'.avif': 'image/avif',
};

/** Serves uploaded banner images. */
export async function loader({ params }: { params: { '*': string } }) {
	const name = path.basename(params['*'] ?? '');
	const filePath = path.join(uploadsDir(), name);
	if (!name || !fs.existsSync(filePath)) return new Response('Not found', { status: 404 });
	const body = fs.readFileSync(filePath);
	return new Response(new Uint8Array(body), {
		headers: {
			'Content-Type': TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream',
			'Cache-Control': 'public, max-age=31536000, immutable',
		},
	});
}
