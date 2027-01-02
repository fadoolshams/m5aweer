import type { ProductListItem } from '@/api/ecommerce-api';

/** Category names shown in the storefront navigation and filters. */
export const CATEGORY_NAMES = [
	'عطوري',
	'كولكشن الأطفال',
	'كولكشن الأم وبنتها',
	'كولكشن القطن',
	'كولكشن الحرير',
	'المخاوير المميزة',
] as const;

const CATEGORY_KEYWORDS: Record<string, string[]> = {
	'عطوري': ['عطر', 'عطور', 'عطوري', 'بخور', 'مسك', 'عود'],
	'كولكشن الأطفال': ['طفل', 'أطفال', 'اطفال', 'ولد'],
	'كولكشن الأم وبنتها': ['طقم'],
	'كولكشن القطن': ['قطن'],
	'كولكشن الحرير': ['حرير'],
	'المخاوير المميزة': ['مخور', 'مخاوير', 'مخورة'],
};

const stripHtml = (html: string): string => html.replace(/<[^>]*>/g, ' ');

export function productInCategory(product: ProductListItem, category: string, categoryMap?: Record<string, string[]>): boolean {
	if (!category || category === 'all') {
		return true;
	}

	// Explicit dashboard assignment (multi-category) adds the product to the category.
	if (categoryMap?.[category]?.includes(product.id)) {
		return true;
	}

	if (product.collections.some(collection => collection.collection_id === category)) {
		return true;
	}

	const keywords = CATEGORY_KEYWORDS[category];

	if (!keywords) {
		return false;
	}

	const haystack = `${product.title} ${stripHtml(product.description)}`;

	return keywords.some(keyword => haystack.includes(keyword));
}

export function categoryCount(products: ProductListItem[], category: string, categoryMap?: Record<string, string[]>): number {
	return products.filter(product => productInCategory(product, category, categoryMap)).length;
}

export type CatalogSort =
	| 'newest'
	| 'oldest'
	| 'name-asc'
	| 'name-desc'
	| 'price-asc'
	| 'price-desc'
	| 'featured';

export const SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
	{ value: 'newest', label: 'الأحدث' },
	{ value: 'oldest', label: 'الأقدم' },
	{ value: 'name-asc', label: 'أبجدياً، أ-ي' },
	{ value: 'name-desc', label: 'أبجدياً، ي-أ' },
	{ value: 'price-asc', label: 'السعر، من الأقل للأعلى' },
	{ value: 'price-desc', label: 'السعر، من الأعلى للأقل' },
	{ value: 'featured', label: 'المميزة أولاً' },
];

export const PRICE_PRESETS: { label: string; min?: number; max?: number }[] = [
	{ label: 'أقل من BHD 50', max: 50 },
	{ label: 'BHD 50–100', min: 50, max: 100 },
	{ label: 'BHD 100–250', min: 100, max: 250 },
	{ label: 'BHD 250+', min: 250 },
];

export type CatalogFilters = {
	query?: string;
	category?: string;
	categoryMap?: Record<string, string[]>;
	sort?: CatalogSort;
	min?: number;
	max?: number;
};

const priceInMajorUnits = (product: ProductListItem): number => {
	const digits = Number.isInteger(product.currency_info?.decimal_digits)
		? (product.currency_info?.decimal_digits as number)
		: 2;

	return product.price_in_cents / 10 ** digits;
};

export function filterProducts(products: ProductListItem[], filters: CatalogFilters): ProductListItem[] {
	const query = (filters.query ?? '').trim().toLowerCase();

	const filtered = products.filter((product) => {
		if (query && !`${product.title} ${stripHtml(product.description)}`.toLowerCase().includes(query)) {
			return false;
		}

		if (!productInCategory(product, filters.category ?? 'all', filters.categoryMap)) {
			return false;
		}

		const price = priceInMajorUnits(product);

		if (filters.min != null && price < filters.min) {
			return false;
		}

		if (filters.max != null && price > filters.max) {
			return false;
		}

		return true;
	});

	const sorted = [...filtered];

	switch (filters.sort ?? 'newest') {
		case 'oldest':
			sorted.sort((a, b) => a.updated_at.localeCompare(b.updated_at));
			break;
		case 'name-asc':
			sorted.sort((a, b) => a.title.localeCompare(b.title, 'ar'));
			break;
		case 'name-desc':
			sorted.sort((a, b) => b.title.localeCompare(a.title, 'ar'));
			break;
		case 'price-asc':
			sorted.sort((a, b) => a.price_in_cents - b.price_in_cents);
			break;
		case 'price-desc':
			sorted.sort((a, b) => b.price_in_cents - a.price_in_cents);
			break;
		case 'featured':
			sorted.sort((a, b) => a.order - b.order);
			break;
		default:
			sorted.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
	}

	// Sold-out products always come last, whatever the chosen sort.
	const available = sorted.filter(product => !product.soldOut);
	const soldOut = sorted.filter(product => product.soldOut);
	return [...available, ...soldOut];
}

export const isCatalogSort = (value: string | null): value is CatalogSort =>
	SORT_OPTIONS.some(option => option.value === value);

export const priceDecimals = (products: ProductListItem[]): number => {
	const digits = products[0]?.currency_info?.decimal_digits;

	return Number.isInteger(digits) ? (digits as number) : 2;
};
