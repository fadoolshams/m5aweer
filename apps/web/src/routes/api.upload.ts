import fs from 'node:fs';
import path from 'node:path';
import { uploadsDir } from '@/lib/admin-data.server';
import { apiError, json, readFormData, withApi } from '@/lib/api.server';
import { isAuthed } from '@/lib/admin-auth.server';

/** Detects the real image type from the file's magic bytes (client name/extension is ignored). */
const detectImage = (buffer: Buffer): { ext: string; mime: string } | null => {
	if (buffer.length > 8 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
	if (buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', mime: 'image/png' };
	if (buffer.length > 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
	if (buffer.length > 6 && ['GIF87a', 'GIF89a'].includes(buffer.subarray(0, 6).toString('ascii'))) return { ext: 'gif', mime: 'image/gif' };
	if (buffer.length > 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp' && ['avif', 'avis'].includes(buffer.subarray(8, 12).toString('ascii'))) return { ext: 'avif', mime: 'image/avif' };
	return null;
};

/** Uploads a banner image to the server and returns its public URL. Admin only. */
export const action = withApi(async ({ request }) => {
	if (!isAuthed(request)) return apiError(401, 'unauthorized');

	let form: FormData;
	try {
		form = await readFormData(request);
	} catch {
		return apiError(400, 'bad-form');
	}
	const file = form.get('file');
	if (!(file instanceof File)) return apiError(400, 'no-file');
	if (file.size > 8 * 1024 * 1024) return apiError(400, 'too-large');
	const buffer = Buffer.from(await file.arrayBuffer());
	const detected = detectImage(buffer);
	if (!detected) return apiError(400, 'bad-type');
	const name = `banner_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${detected.ext}`;
	fs.writeFileSync(path.join(uploadsDir(), name), buffer);
	// Absolute URL so the live store (Hostinger catalogue) can fetch the image too.
	const origin = process.env.PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(request.url).origin;
	return json({ ok: true, url: `${origin}/uploads/${name}`, path: `/uploads/${name}` });
});
