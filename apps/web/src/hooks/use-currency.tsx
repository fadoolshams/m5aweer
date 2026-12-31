import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react';
import {
	CURRENCY_STORAGE_KEY,
	DEFAULT_CURRENCY,
	bhdMajorToMajor,
	convertBhdMajor,
	formatCurrencyAmount,
	formatPriceInCurrency,
	getCurrencyOption,
	isCurrencyCode,
	type CurrencyCode,
	type CurrencyOption,
} from '@/lib/currency';

type CurrencyContextValue = {
	currency: CurrencyOption;
	setCurrency: (code: CurrencyCode) => void;
	format: (cents: number | null | undefined, currencyInfo?: { decimal_digits?: number } | null) => string;
	formatBhdMajor: (amount: number) => string;
	fromBhdMajor: (amount: number) => number;
	toBhdMajor: (amount: number) => number;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
	const [code, setCode] = useState<CurrencyCode>(DEFAULT_CURRENCY);

	useEffect(() => {
		try {
			const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
			if (isCurrencyCode(stored)) {
				setCode(stored);
			}
		} catch {
			// Storage unavailable: keep the default currency.
		}

		const sync = (event: StorageEvent) => {
			if (event.key === CURRENCY_STORAGE_KEY && isCurrencyCode(event.newValue)) {
				setCode(event.newValue);
			}
		};

		window.addEventListener('storage', sync);

		return () => window.removeEventListener('storage', sync);
	}, []);

	const setCurrency = useCallback((next: CurrencyCode) => {
		setCode(next);

		try {
			localStorage.setItem(CURRENCY_STORAGE_KEY, next);
		} catch {
			// Storage unavailable: the selection still applies for this visit.
		}
	}, []);

	const value = useMemo<CurrencyContextValue>(() => {
		const currency = getCurrencyOption(code);

		return {
			currency,
			setCurrency,
			format: (cents, currencyInfo) => formatPriceInCurrency(cents, currencyInfo, code),
			formatBhdMajor: amount => formatCurrencyAmount(convertBhdMajor(amount, code), code),
			fromBhdMajor: amount => convertBhdMajor(amount, code),
			toBhdMajor: amount => bhdMajorToMajor(amount, code),
		};
	}, [code, setCurrency]);

	return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
	const context = useContext(CurrencyContext);

	if (!context) {
		throw new Error('useCurrency must be used within CurrencyProvider');
	}

	return context;
}
