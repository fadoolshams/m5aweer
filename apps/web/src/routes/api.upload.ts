import fs from 'node:fs';
import path from 'node:path';
import { uploadsDir } from '@/lib/admin-data.server';

const ALLOWED = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']);

/** Uploads a banner image to the server and returns its public URL. */
export async function action({ request }: { request: Request }) {
	const form = await request.formData().catch(() => null);
	const file = form?.get('file');
	if (!(file instanceof File)) return Response.json({ ok: false, error: 'no-file' }, { status: 400 });
	if (file.size > 8 * 1024 * 1024) return Response.json({ ok: false, error: 'too-large' }, { status: 400 });
	const ext = (file.name.split('.').pop() ?? 'png').toLowerCase();
	if (!ALLOWED.has(ext)) return Response.json({ ok: false, error: 'bad-type' }, { status: 400 });
	const name = `banner_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
	const buffer = Buffer.from(await file.arrayBuffer());
	fs.writeFileSync(path.join(uploadsDir(), name), buffer);
	return Response.json({ ok: true, url: `/uploads/${name}` });
}
