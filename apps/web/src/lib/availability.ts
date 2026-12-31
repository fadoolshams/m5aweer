import type { ProductListItem } from '@/api/ecommerce-api';
import { formatStorePrice } from '@/lib/money';

/** One catalogue entry as the availability checker needs it. */
export type AvailabilityProduct = {
	id: string;
	title: string;
	urlHandle: string;
	image: string;
	/** Every image worth matching against, primary first. */
	images: string[];
	price: string;
	available: boolean;
	stockCount: number | null;
};

export function toAvailabilityProduct(product: ProductListItem): AvailabilityProduct {
	const gallery = [...product.images]
		.sort((a, b) => a.order - b.order)
		.map(image => image.url)
		.filter(Boolean);
	const images = [...new Set([product.image, ...gallery].filter(Boolean))].slice(0, 3);

	const trackedVariants = product.variants.filter(variant => variant.manage_inventory);
	const hasInStockVariant =
		product.variants.length === 0
			? product.purchasable
			: product.variants.some(
					variant =>
						!variant.donation && (!variant.manage_inventory || (variant.inventory_quantity ?? 0) > 0),
				);
	const stockCount =
		product.variants.length > 0 && trackedVariants.length === product.variants.length
			? trackedVariants.reduce((total, variant) => total + Math.max(0, variant.inventory_quantity ?? 0), 0)
			: null;

	return {
		id: product.id,
		title: product.title,
		urlHandle: product.url_handle,
		image: product.image || images[0] || '',
		images,
		price:
			formatStorePrice(product.price_in_cents, product.currency, product.currency_info) ||
			product.price_formatted,
		// The storefront sells every published product through its own checkout (stock is not
		// decremented there), so the image checker must agree with what the shop shows.
		available: product.purchasable,
		stockCount,
	};
}

export const SIGNATURE_SIZE = 64;
export const GRID_CELLS = 8;
export const HISTOGRAM_BINS = 64;

/** Compact visual fingerprint of a centre-cropped square image. */
export type ImageSignature = {
	/** Normalised 4×4×4 RGB colour histogram. */
	histogram: number[];
	/** Normalised 8×8 grid of average cell colours. */
	grid: number[];
};

/**
 * Builds a fingerprint from RGBA pixels of a square canvas (`size × size`).
 * The colour histogram captures palette, while the colour grid captures layout,
 * so different garments photographed on similar backgrounds still separate.
 */
export function buildImageSignature(pixels: Uint8ClampedArray, size: number): ImageSignature {
	const histogram = new Array<number>(HISTOGRAM_BINS).fill(0);
	const gridCells = GRID_CELLS * GRID_CELLS;
	const sums = new Float64Array(gridCells * 3);
	const counts = new Float64Array(gridCells);
	const cellSize = size / GRID_CELLS;
	const total = size * size;

	for (let y = 0; y < size; y++) {
		const gy = Math.min(GRID_CELLS - 1, Math.floor(y / cellSize));

		for (let x = 0; x < size; x++) {
			const gx = Math.min(GRID_CELLS - 1, Math.floor(x / cellSize));
			const offset = (y * size + x) * 4;
			const r = pixels[offset];
			const g = pixels[offset + 1];
			const b = pixels[offset + 2];
			const bin = ((r >> 6) << 4) | ((g >> 6) << 2) | (b >> 6);
			histogram[bin] += 1;

			const cell = gy * GRID_CELLS + gx;
			sums[cell * 3] += r;
			sums[cell * 3 + 1] += g;
			sums[cell * 3 + 2] += b;
			counts[cell] += 1;
		}
	}

	for (let i = 0; i < HISTOGRAM_BINS; i++) {
		histogram[i] /= total;
	}

	const grid: number[] = [];
	let norm = 0;

	for (let cell = 0; cell < gridCells; cell++) {
		const count = counts[cell] || 1;

		for (let channel = 0; channel < 3; channel++) {
			const value = sums[cell * 3 + channel] / count;
			grid.push(value);
			norm += value * value;
		}
	}

	norm = Math.sqrt(norm) || 1;

	for (let i = 0; i < grid.length; i++) {
		grid[i] /= norm;
	}

	return { histogram, grid };
}

/** A clear match scores near 1; unrelated photos stay well below this. */
export const MATCH_THRESHOLD = 0.92;

export function compareImageSignatures(a: ImageSignature, b: ImageSignature): number {
	let gridDot = 0;

	for (let i = 0; i < a.grid.length; i++) {
		gridDot += a.grid[i] * b.grid[i];
	}

	let histogramOverlap = 0;

	for (let i = 0; i < HISTOGRAM_BINS; i++) {
		histogramOverlap += Math.min(a.histogram[i], b.histogram[i]);
	}

	return 0.55 * Math.max(0, Math.min(1, gridDot)) + 0.45 * histogramOverlap;
}
