import { toPriceUnits, type CurrencyInfo } from '@/api/ecommerce-api';

/**
 * Formats a store amount the way the storefront displays prices: the currency
 * code followed by the amount with the currency's own decimals, e.g. "BHD 45.000".
 */
export function formatStorePrice(
	cents: number | null | undefined,
	currencyCode: string | null | undefined,
	currencyInfo: CurrencyInfo | null | undefined,
): string {
	if (cents === null || cents === undefined) {
		return '';
	}

	const code = (currencyCode || currencyInfo?.code || 'BHD').toUpperCase();

	return `${code} ${toPriceUnits(cents, currencyInfo)}`;
}
