import { SIGNATURE_SIZE, buildImageSignature, type ImageSignature } from '@/lib/availability';

function decodeImage(url: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.decoding = 'async';
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error('image-load-failed'));
		image.src = url;
	});
}

async function signatureFromImage(image: HTMLImageElement): Promise<ImageSignature> {
	const width = image.naturalWidth || image.width;
	const height = image.naturalHeight || image.height;

	if (!width || !height) {
		throw new Error('empty-image');
	}

	const canvas = document.createElement('canvas');
	canvas.width = SIGNATURE_SIZE;
	canvas.height = SIGNATURE_SIZE;

	const context = canvas.getContext('2d', { willReadFrequently: true });

	if (!context) {
		throw new Error('canvas-unavailable');
	}

	const side = Math.min(width, height);

	context.drawImage(
		image,
		(width - side) / 2,
		(height - side) / 2,
		side,
		side,
		0,
		0,
		SIGNATURE_SIZE,
		SIGNATURE_SIZE,
	);

	const { data } = context.getImageData(0, 0, SIGNATURE_SIZE, SIGNATURE_SIZE);

	return buildImageSignature(data, SIGNATURE_SIZE);
}

export async function signatureFromObjectUrl(objectUrl: string): Promise<ImageSignature> {
	return signatureFromImage(await decodeImage(objectUrl));
}

export async function signatureFromRemoteUrl(url: string): Promise<ImageSignature> {
	// Mirrored catalogue photos are already on our own origin; older remote URLs are
	// re-served through `/api/catalog-image` (canvases taint on cross-origin images).
	const response = url.startsWith('/') ? await fetch(url) : await fetch(`/api/catalog-image?src=${encodeURIComponent(url)}`);

	if (!response.ok) {
		throw new Error(`image-${response.status}`);
	}

	const blob = await response.blob();
	const objectUrl = URL.createObjectURL(blob);

	try {
		return await signatureFromObjectUrl(objectUrl);
	} finally {
		URL.revokeObjectURL(objectUrl);
	}
}
