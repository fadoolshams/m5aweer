export type CurrencyCode = 'BHD' | 'AED' | 'SAR' | 'KWD' | 'QAR' | 'OMR' | 'JOD' | 'USD';

export type CurrencyOption = {
	code: CurrencyCode;
	name: string;
	/** How many units of this currency one Bahraini dinar buys. */
	rate: number;
	decimals: number;
};

/**
 * Exchange rates are fixed by the shop owner, not the market:
 * 10 AED = 10 SAR = 10 QAR = 1 BHD, 1 OMR = 1 BHD, 1 KWD = 0.83 BHD.
 * `rate` is how many units of the currency one Bahraini dinar buys.
 */
export const CURRENCIES: CurrencyOption[] = [
	{ code: 'BHD', name: 'الدينار البحريني', rate: 1, decimals: 3 },
	{ code: 'AED', name: 'الدرهم الإماراتي', rate: 10, decimals: 2 },
	{ code: 'SAR', name: 'الريال السعودي', rate: 10, decimals: 2 },
	{ code: 'KWD', name: 'الدينار الكويتي', rate: 1 / 0.83, decimals: 3 },
	{ code: 'QAR', name: 'الريال القطري', rate: 10, decimals: 2 },
	{ code: 'OMR', name: 'الريال العماني', rate: 1, decimals: 3 },
	{ code: 'JOD', name: 'الدينار الأردني', rate: 1.88564, decimals: 3 },
	{ code: 'USD', name: 'الدولار الأمريكي', rate: 2.65957, decimals: 2 },
];

export const DEFAULT_CURRENCY: CurrencyCode = 'BHD';
export const CURRENCY_STORAGE_KEY = 'store-currency';
const BASE_DECIMALS = 3;

export const isCurrencyCode = (value: unknown): value is CurrencyCode =>
	typeof value === 'string' && CURRENCIES.some(option => option.code === value);

export function getCurrencyOption(code: CurrencyCode): CurrencyOption {
	return CURRENCIES.find(option => option.code === code) ?? CURRENCIES[0];
}

/** Cents in the store's base currency (BHD) → major units. */
export function bhdCentsToMajor(cents: number, currencyInfo?: { decimal_digits?: number } | null): number {
	const digits = Number.isInteger(currencyInfo?.decimal_digits)
		? (currencyInfo?.decimal_digits as number)
		: BASE_DECIMALS;

	return cents / 10 ** digits;
}

export function convertBhdMajor(amount: number, code: CurrencyCode): number {
	return amount * getCurrencyOption(code).rate;
}

export function bhdMajorToMajor(amount: number, code: CurrencyCode): number {
	return amount / getCurrencyOption(code).rate;
}

export function formatCurrencyAmount(amount: number, code: CurrencyCode): string {
	const option = getCurrencyOption(code);
	const formatted = new Intl.NumberFormat('en-US', {
		minimumFractionDigits: option.decimals,
		maximumFractionDigits: option.decimals,
	}).format(amount);

	return `${option.code} ${formatted}`;
}

/** Formats a BHD cents price in the visitor's selected currency. */
export function formatPriceInCurrency(
	cents: number | null | undefined,
	currencyInfo: { decimal_digits?: number } | null | undefined,
	code: CurrencyCode,
): string {
	if (cents === null || cents === undefined) {
		return '';
	}

	return formatCurrencyAmount(convertBhdMajor(bhdCentsToMajor(cents, currencyInfo), code), code);
}
