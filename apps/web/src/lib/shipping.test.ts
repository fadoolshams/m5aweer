// @ts-nocheck — bun:test types are provided by the Bun runtime, not tsc.
import { describe, expect, test } from 'bun:test';
import { DEFAULT_ITEM_WEIGHT_KG, SMSA_RATES, shippingForOrder, splitPhone } from './shipping';

describe('shippingForOrder', () => {
	test('Bahrain uses the local carrier fee from settings', () => {
		expect(shippingForOrder('BH', 3, 2)).toEqual({ method: 'local', cost: 2 });
		expect(shippingForOrder('', 1, 1.5)).toEqual({ method: 'local', cost: 1.5 });
	});

	test('Gulf countries use SMSA weight tiers', () => {
		expect(DEFAULT_ITEM_WEIGHT_KG).toBe(0.8);
		expect(shippingForOrder('SA', 1, 2)).toEqual({ method: 'smsa', cost: SMSA_RATES.KSA_UAE[1] });
		expect(shippingForOrder('OM', 2, 2)).toEqual({ method: 'smsa', cost: SMSA_RATES.OMAN[3] });
		expect(shippingForOrder('QA', 1, 2)).toEqual({ method: 'smsa', cost: SMSA_RATES.KW_QA[1] });
	});
});

describe('splitPhone', () => {
	test('splits Gulf dial codes from stored numbers', () => {
		expect(splitPhone('+97337111458')).toEqual({ countryCode: '973', number: '37111458' });
		expect(splitPhone('+966512345678')).toEqual({ countryCode: '966', number: '512345678' });
		expect(splitPhone('0097337111458')).toEqual({ countryCode: '973', number: '37111458' });
	});
});
