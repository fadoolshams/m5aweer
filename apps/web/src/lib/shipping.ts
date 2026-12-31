/** Shipping rules shared by the checkout page and the server-side order pricing. */

export const WEIGHT_TIERS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];

export const SMSA_RATES: Record<string, number[]> = {
	KSA_UAE: [3.0, 3.5, 5.0, 6.0, 7.5, 8.5, 10.0, 11.0, 12.5, 13.5, 15.0, 16.0, 17.5, 18.5, 20.0, 21.0, 22.5, 23.5, 25.0, 26.0],
	KW_QA: [4.0, 4.5, 5.0, 6.0, 7.5, 8.5, 10.0, 11.0, 12.5, 13.5, 15.0, 16.0, 17.5, 18.5, 20.0, 21.0, 22.5, 23.5, 25.0, 26.0],
	OMAN: [4.5, 5.0, 6.5, 7.5, 9.0, 10.0, 11.5, 12.5, 14.0, 15.0, 16.5, 17.5, 19.0, 20.0, 21.5, 22.5, 24.0, 25.0, 26.5, 27.5],
};

export const DEFAULT_ITEM_WEIGHT_KG = 0.8;
export const DEFAULT_LOCAL_FEE_BHD = 2;

const rateBandFor = (countryCode: string): keyof typeof SMSA_RATES => {
	if (countryCode === 'OM') return 'OMAN';
	if (countryCode === 'KW' || countryCode === 'QA') return 'KW_QA';
	return 'KSA_UAE';
};

/** Shipping cost in BHD for a destination, parcel weight and Bahrain local fee. */
export const shippingForOrder = (countryCode: string, itemCount: number, localFeeBhd: number): { method: 'local' | 'smsa'; cost: number } => {
	if (!countryCode || countryCode === 'BH') {
		return { method: 'local', cost: localFeeBhd >= 0 ? localFeeBhd : DEFAULT_LOCAL_FEE_BHD };
	}
	const weightKg = Math.max(0.5, itemCount * DEFAULT_ITEM_WEIGHT_KG);
	const rates = SMSA_RATES[rateBandFor(countryCode)];
	const index = Math.min(WEIGHT_TIERS.length - 1, Math.max(0, Math.ceil(weightKg / 0.5) - 1));
	return { method: 'smsa', cost: rates[index] };
};

const GULF_DIALS = ['973', '966', '971', '974', '965', '968', '962'];

/** Splits a stored phone (e.g. +9665xxxxxxx) into Tap country code + local number. */
export const splitPhone = (phone: string): { countryCode: string; number: string } => {
	const digits = phone.replace(/\D/g, '').replace(/^00/, '');
	for (const dial of GULF_DIALS) {
		if (digits.startsWith(dial)) return { countryCode: dial, number: digits.slice(dial.length) };
	}
	return { countryCode: '973', number: digits };
};
