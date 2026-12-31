import { useEffect, useMemo, useState } from 'react';
import { Gift, Info, Lock, ShieldCheck } from 'lucide-react';
import { getCountries, getCountryCallingCode } from 'libphonenumber-js/min';
import { CART_STORAGE_KEY, type CartLine } from '@/api/ecommerce-api';
import {
	DEFAULT_COUNTRY_CODE,
	GULF_COUNTRIES,
	countryLabel,
	findCountry,
	isValidPhoneForCountry,
	normalizePhoneDigits,
	regionLabel,
} from '@/data/gulf-locations';

type Lang = 'ar' | 'en';

export const meta = () => [
	{ title: 'إتمام الطلب | مخاوير العين' },
	{ name: 'robots', content: 'noindex, nofollow' },
	{ name: 'description', content: 'إتمام الطلب والدفع الآمن في متجر مخاوير العين.' },
];

/**
 * SMSA Express rate list by weight tier, as supplied by the shop owner.
 * Values are the shop currency (BHD). Weight tiers are in kilograms.
 */
export const WEIGHT_TIERS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];

export const SMSA_RATES: Record<string, number[]> = {
	KSA_UAE: [3.0, 3.5, 5.0, 6.0, 7.5, 8.5, 10.0, 11.0, 12.5, 13.5, 15.0, 16.0, 17.5, 18.5, 20.0, 21.0, 22.5, 23.5, 25.0, 26.0],
	KW_QA: [4.0, 4.5, 5.0, 6.0, 7.5, 8.5, 10.0, 11.0, 12.5, 13.5, 15.0, 16.0, 17.5, 18.5, 20.0, 21.0, 22.5, 23.5, 25.0, 26.0],
	OMAN: [4.5, 5.0, 6.5, 7.5, 9.0, 10.0, 11.5, 12.5, 14.0, 15.0, 16.5, 17.5, 19.0, 20.0, 21.5, 22.5, 24.0, 25.0, 26.5, 27.5],
};

export const DEFAULT_ITEM_WEIGHT_KG = 0.8;
export const LOCAL_DELIVERY_BHD = 2.0;

const rateBandFor = (countryCode: string): keyof typeof SMSA_RATES => {
	if (countryCode === 'OM') return 'OMAN';
	if (countryCode === 'KW' || countryCode === 'QA') return 'KW_QA';
	return 'KSA_UAE';
};

/** Shipping cost in BHD (3 decimals) for a destination and a total weight. */
export const shippingQuote = (countryCode: string, weightKg: number, localFeeBhd: number = LOCAL_DELIVERY_BHD): { method: 'local' | 'smsa'; cost: number; tier: number } => {
	if (countryCode === 'BH') {
		return { method: 'local', cost: localFeeBhd >= 0 ? localFeeBhd : LOCAL_DELIVERY_BHD, tier: 0 };
	}

	const rates = SMSA_RATES[rateBandFor(countryCode)];
	const index = Math.min(WEIGHT_TIERS.length - 1, Math.max(0, Math.ceil(weightKg / 0.5) - 1));
	return { method: 'smsa', cost: rates[index], tier: WEIGHT_TIERS[index] };
};

const FLAGS: Record<string, string> = {
	BH: '🇧🇭',
	SA: '🇸🇦',
	AE: '🇦🇪',
	QA: '🇶🇦',
	KW: '🇰🇼',
	OM: '🇴🇲',
	JO: '🇯🇴',
};

const COPY = {
	ar: {
		checkout: 'إتمام الطلب',
		back: 'العودة للسلة',
		restored: 'تم استعادة بيانات الطلب',
		yourData: 'بياناتك',
		firstName: 'الاسم الأول',
		lastName: 'اسم العائلة',
		email: 'بريد إلكتروني',
		phone: 'هاتف',
		phonePlaceholder: '123 456 7890',
		giftSection: 'تفاصيل الهدية',
		sendAsGift: 'إرسال كهدية',
		yes: 'نعم',
		no: 'لا',
		giftAddress: 'عنوان المستلم',
		giftPhone: 'رقم هاتف المستلم',
		addressSectionGift: 'عنوان مقدم الطلب',
		addressSection: 'عنوان التوصيل',
		country: 'الدولة',
		chooseCountry: 'أختر دولة',
		city: 'مدينة',
		chooseCity: 'اختيار مدينة',
		chooseCountryFirst: 'الرجاء اختيار دولة أولاً',
		street: 'العنوان',
		streetPlaceholder: 'أدخل عنوانك الكامل بما في ذلك اسم الشارع ورقم المبنى والشقة وما إلى ذلك.',
		shipping: 'طريقة الشحن',
		shippingLocal: 'توصيل محلي',
		shippingSmsa: 'سمسا اكسبرس',
		shippingWait: 'يرجى إكمال عنوان الشحن الخاص بك أولاً',
		shippingWaitSub: 'ستظهر خيارات الشحن بمجرد تقديم عنوان التوصيل',
		shippingWeight: 'الوزن',
		payment: 'طريقة الدفع',
		paymentOnline: 'الدفع الإلكتروني',
		paymentOnlineSub: 'دفع آمن عبر الإنترنت تتم معالجته فوراً',
		selected: 'محدد',
		noteTitle: 'ملاحظة الطلب',
		noteOptional: '(هذا القسم اختياري)',
		notePlaceholder: 'مثال: تعليمات التوصيل، رسالة هدية، طلبات خاصة...',
		summary: 'ملخص الطلب',
		products: 'المنتجات',
		itemsCount: 'عدد المنتجات',
		amountDetails: 'تفاصيل المبلغ',
		subtotal: 'المجموع الفرعي',
		shippingCost: 'الشحن',
		total: 'المجموع الكلي',
		coupon: 'لديك كوبون خصم؟',
		submit: 'التأكيد وإتمام الطلب',
		processing: 'جاري تحويلك للدفع…',
		secure: 'دفع آمن',
		empty: 'سلتك فاضية.',
		required: 'الرجاء إكمال الحقول المطلوبة.',
		addressInvalid: 'العنوان غير مكتمل: اكتب الحي/المنطقة، اسم الشارع، رقم المبنى ورقم الشقة (15 حرفاً على الأقل مع رقم).',
		addressShort: 'العنوان قصير جداً — اكتب العنوان بالتفصيل (الحي، الشارع، رقم المبنى، الشقة).',
		addressNoNumber: 'أضف رقم المبنى أو رقم الشقة في العنوان.',
		invalidEmail: 'الرجاء إدخال بريد إلكتروني صحيح.',
		invalidPhone: 'رقم الهاتف غير صحيح — اكتب 6 أرقام على الأقل.',
		failed: 'تعذّر بدء الدفع. حاول مرة ثانية.',
		needHelp: 'تحتاج مساعدة؟',
		terms: 'الشروط والأحكام',
		brand: 'مخـــاوير العيـن',
	},
	en: {
		checkout: 'Checkout',
		back: 'Back to cart',
		restored: 'Your details were restored',
		yourData: 'Your details',
		firstName: 'First name',
		lastName: 'Last name',
		email: 'Email',
		phone: 'Phone',
		phonePlaceholder: '123 456 7890',
		giftSection: 'Gift details',
		sendAsGift: 'Send as a gift',
		yes: 'Yes',
		no: 'No',
		giftAddress: 'Recipient address',
		giftPhone: 'Recipient phone',
		addressSectionGift: 'Sender address',
		addressSection: 'Delivery address',
		country: 'Country',
		chooseCountry: 'Choose a country',
		city: 'City',
		chooseCity: 'Choose a city',
		chooseCountryFirst: 'Please choose a country first',
		street: 'Address',
		streetPlaceholder: 'Enter your full address including street name, building and apartment number.',
		shipping: 'Shipping method',
		shippingLocal: 'Local delivery',
		shippingSmsa: 'SMSA Express',
		shippingWait: 'Please complete your shipping address first',
		shippingWaitSub: 'Shipping options appear once you provide a delivery address',
		shippingWeight: 'Weight',
		payment: 'Payment method',
		paymentOnline: 'Online payment',
		paymentOnlineSub: 'Secure online payment, processed instantly',
		selected: 'Selected',
		noteTitle: 'Order note',
		noteOptional: '(optional)',
		notePlaceholder: 'Example: delivery instructions, a gift message, special requests…',
		summary: 'Order summary',
		products: 'Products',
		itemsCount: 'Items',
		amountDetails: 'Amount details',
		subtotal: 'Subtotal',
		shippingCost: 'Shipping',
		total: 'Total',
		coupon: 'Have a discount coupon?',
		submit: 'Confirm and place the order',
		processing: 'Taking you to payment…',
		secure: 'Secure payment',
		empty: 'Your cart is empty.',
		required: 'Please fill in the required fields.',
		addressInvalid: 'Address is incomplete: include area, street name, building and flat number (at least 15 characters with a number).',
		addressShort: 'Address is too short — please write the full address (area, street, building, flat).',
		addressNoNumber: 'Please add the building or flat number to the address.',
		invalidEmail: 'Please enter a valid email address.',
		invalidPhone: 'Invalid phone number — enter at least 6 digits.',
		failed: 'Could not start the payment. Please try again.',
		needHelp: 'Need help?',
		terms: 'Terms and conditions',
		brand: 'Makhaweer Al Ain',
	},
};

type AddressFields = { country: string; region: string; address: string; custom?: string };

export default function CheckoutPay() {
	const [lang, setLang] = useState<Lang>('ar');
	const [lines, setLines] = useState<CartLine[]>([]);
	const [localCarrier, setLocalCarrier] = useState({ enabled: true, name: '', phone: '', fee: LOCAL_DELIVERY_BHD, days: '', note: '' });
	const [form, setForm] = useState({
		firstName: '',
		lastName: '',
		email: '',
		phone: '',
		address: '',
		country: DEFAULT_COUNTRY_CODE,
		region: '__custom',
		custom: '',
		note: '',
	});
	const [gift, setGift] = useState(false);
	const [giftPhone, setGiftPhone] = useState('');
	const [giftCode, setGiftCode] = useState('BH');
	const [phoneCode, setPhoneCode] = useState('BH');
	const [giftAddress, setGiftAddress] = useState<AddressFields>({ country: '', region: '', address: '', custom: '' });
	const [summaryOpen, setSummaryOpen] = useState(false);
	const [amountsOpen, setAmountsOpen] = useState(true);
	const [status, setStatus] = useState<'idle' | 'busy' | 'error'>('idle');
	const [error, setError] = useState('');

	useEffect(() => {
		const storedLang = window.localStorage.getItem('store-lang');
		const next: Lang = storedLang === 'en' ? 'en' : 'ar';
		setLang(next);
		document.documentElement.lang = next;
		document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';

		try {
			const parsed: unknown = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
			setLines(Array.isArray(parsed) ? (parsed as CartLine[]) : []);
		} catch {
			setLines([]);
		}

		try {
			const saved = JSON.parse(window.localStorage.getItem('store-checkout-customer') ?? '{}');
			if (saved && typeof saved === 'object') {
				setForm(current => ({ ...current, ...saved }));
			}
		} catch {
			/* ignore malformed cache */
		}
	}, []);

	useEffect(() => {
		let cancelled = false;
		fetch('/api/shipping-settings')
			.then(res => (res.ok ? res.json() : null))
			.then((data: { localCarrier?: { enabled?: boolean; name?: string; phone?: string; fee?: number; days?: string; note?: string } } | null) => {
				const carrier = data?.localCarrier;
				if (!cancelled && carrier) {
					setLocalCarrier({
						enabled: carrier.enabled !== false,
						name: String(carrier.name ?? ''),
						phone: String(carrier.phone ?? ''),
						fee: Number(carrier.fee ?? LOCAL_DELIVERY_BHD),
						days: String(carrier.days ?? ''),
						note: String(carrier.note ?? ''),
					});
				}
			})
			.catch(() => undefined);
		return () => {
			cancelled = true;
		};
	}, []);

	const dialOptions = useMemo(() => {
		const names = new Intl.DisplayNames([lang], { type: 'region' });
		const flagOf = (code: string) => code.replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
		const priority = ['BH', 'SA', 'AE', 'QA', 'KW', 'OM', 'JO'];
		const list = getCountries().map(code => ({
			code,
			dial: `+${getCountryCallingCode(code)}`,
			name: names.of(code) ?? code,
			flag: flagOf(code),
		}));
		list.sort((a, b) => {
			const ia = priority.indexOf(a.code);
			const ib = priority.indexOf(b.code);
			if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
			return a.name.localeCompare(b.name, 'ar');
		});
		return list;
	}, [lang]);

	const t = COPY[lang];
	const subtotalCents = useMemo(
		() => lines.reduce((sum, line) => sum + line.priceInCents * line.quantity, 0),
		[lines],
	);
	const itemCount = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines]);
	const totalWeightKg = useMemo(() => Number((itemCount * DEFAULT_ITEM_WEIGHT_KG).toFixed(2)), [itemCount]);
	const shipping = useMemo(() => shippingQuote(form.country, totalWeightKg, localCarrier.enabled ? localCarrier.fee : LOCAL_DELIVERY_BHD), [form.country, totalWeightKg, localCarrier.enabled, localCarrier.fee]);
	const shippingCents = Math.round(shipping.cost * 1000);
	const totalCents = subtotalCents + shippingCents;
	const amount = (cents: number) => `BHD ${(cents / 1000).toFixed(3)}`;

	const country = findCountry(form.country);
	const regionEntry = country.regions.find(entry => entry.ar === form.region);
	const regionName = form.region === '__custom' ? form.custom.trim() : (regionEntry ? regionLabel(regionEntry, lang) : form.region);
	const addressComplete = Boolean(form.country && form.region && (form.region !== '__custom' || form.custom.trim()) && form.address);
	const shippingMethodName = shipping.method === 'local' ? (localCarrier.enabled && localCarrier.name ? localCarrier.name : t.shippingLocal) : t.shippingSmsa;

	const giftCountry = giftAddress.country ? findCountry(giftAddress.country) : null;
	const giftRegionEntry = giftCountry ? giftCountry.regions.find(entry => entry.ar === giftAddress.region) : undefined;

	const payload = () => ({
		lang,
		customer: {
			firstName: form.firstName,
			lastName: form.lastName,
			name: `${form.firstName} ${form.lastName}`.trim(),
			email: form.email,
			phone: form.phone.trim().startsWith('+') ? `+${normalizePhoneDigits(form.phone)}` : normalizePhoneDigits(form.phone).length >= 10 ? `+${normalizePhoneDigits(form.phone)}` : `+${getCountryCallingCode(phoneCode as never)}${normalizePhoneDigits(form.phone)}`,
			country: countryLabel(country, lang),
			countryCode: country.code,
			region: regionName,
			city: regionName,
			address: form.address,
			note: form.note,
			gift: gift ? (lang === 'ar' ? 'نعم' : 'yes') : '',
			giftCountry: giftCountry ? countryLabel(giftCountry, lang) : '',
			giftRegion: giftAddress.region === '__custom' ? (giftAddress.custom ?? '').trim() : (giftRegionEntry ? regionLabel(giftRegionEntry, lang) : giftAddress.region),
			giftAddress: giftAddress.address,
			giftPhone: gift ? `+${getCountryCallingCode(giftCode as never)}${normalizePhoneDigits(giftPhone)}` : '',
			shippingMethod: shippingMethodName,
			shippingCost: (shippingCents / 1000).toFixed(3),
			weightKg: totalWeightKg.toFixed(2),
			subtotal: (subtotalCents / 1000).toFixed(3),
			total: (totalCents / 1000).toFixed(3),
		},
		items: lines.map(line => ({
			productId: line.productId,
			title: line.title,
			variantTitle: line.variantTitle,
			quantity: line.quantity,
			priceInCents: line.priceInCents,
			image: line.image ?? undefined,
		})),
	});

	const createOrder = async () => {
		const response = await fetch('/api/orders', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload()),
		});

		if (!response.ok) {
			throw new Error(await response.text());
		}

		return (await response.json()) as { orderNumber: number };
	};

	const addressProblem = (value: string): string => {
		// Keep it light: any real address the customer types is accepted.
		if (value.trim().length < 5) return t.addressShort;
		return '';
	};

	const pay = async () => {
		if (!form.firstName || !form.lastName || !form.email || !form.phone || !addressComplete) {
			setError(t.required);
			return;
		}

		const mainProblem = addressProblem(form.address);
		if (mainProblem) {
			setError(mainProblem);
			return;
		}

		if (gift) {
			if (!giftAddress.country || !giftAddress.region || (giftAddress.region === '__custom' && !(giftAddress.custom ?? '').trim()) || !giftAddress.address) {
				setError(t.required);
				return;
			}
			const giftDigits = normalizePhoneDigits(giftPhone);
			if (giftDigits.length < 6 || giftDigits.length > 15) {
				setError(t.giftPhone);
				return;
			}
			const giftProblem = addressProblem(giftAddress.address);
			if (giftProblem) {
				setError(giftProblem);
				return;
			}
		}

		if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
			setError(t.invalidEmail);
			return;
		}

		// Any country's number is allowed — a customer living in Bahrain may keep a Saudi number.
		const typedPhone = normalizePhoneDigits(form.phone);
		if (typedPhone.length < 6 || typedPhone.length > 15) {
			setError(t.invalidPhone);
			return;
		}

		setStatus('busy');
		setError('');

		try {
			window.localStorage.setItem(
				'store-checkout-customer',
				JSON.stringify({
					firstName: form.firstName,
					lastName: form.lastName,
					email: form.email,
					phone: form.phone,
					address: form.address,
					country: form.country,
					region: form.region,
				}),
			);

			const order = await createOrder();
			const charge = await fetch('/api/tap-charge', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ orderNumber: order.orderNumber, amount: totalCents }),
			});

			if (!charge.ok) {
				throw new Error(await charge.text());
			}

			const { redirectUrl } = (await charge.json()) as { redirectUrl: string };
			window.location.href = redirectUrl;
		} catch {
			setStatus('error');
			setError(t.failed);
		}
	};

	const addressBlock = (
		value: AddressFields,
		onChange: (next: AddressFields) => void,
		options: { idPrefix: string }
	) => {
		const selected = value.country ? findCountry(value.country) : null;
		return (
			<>
				<div className="cp-field">
					<label className="cp-label" htmlFor={`${options.idPrefix}-country`}>
						{t.country}
						<span className="req">*</span>
					</label>
					<select
						id={`${options.idPrefix}-country`}
						value={value.country}
						onChange={e => onChange({ ...value, country: e.target.value, region: '__custom', custom: '' })}
					>
						<option value="">{t.chooseCountry}</option>
						{GULF_COUNTRIES.map(entry => (
							<option key={entry.code} value={entry.code}>
								{countryLabel(entry, lang)}
							</option>
						))}
					</select>
				</div>

				<div className="cp-field">
					<label className="cp-label" htmlFor={`${options.idPrefix}-city`}>
						{t.city}
						<span className="req">*</span>
					</label>
					<select
						id={`${options.idPrefix}-city`}
						value={value.region}
						disabled={!value.country}
						onChange={e => onChange({ ...value, region: e.target.value, custom: '' })}
					>
						<option value="__custom">{lang === 'ar' ? 'أخرى - اكتب اسم المنطقة' : 'Other - type the area name'}</option>
						{(selected ? selected.regions : []).map(entry => (
							<option key={entry.ar} value={entry.ar}>
								{regionLabel(entry, lang)}
							</option>
						))}
					</select>
					{value.region === '__custom' ? (
						<input
							type="text"
							placeholder={lang === 'ar' ? 'اسم المنطقة أو القرية' : 'Area or village name'}
							value={value.custom ?? ''}
							onChange={e => onChange({ ...value, custom: e.target.value })}
							style={{ marginTop: 8 }}
						/>
					) : null}
					{!value.country ? <p style={{ fontSize: 13, color: '#7c656b', marginTop: 7 }}>{t.chooseCountryFirst}</p> : null}
				</div>

				<div className="cp-field">
					<label className="cp-label" htmlFor={`${options.idPrefix}-street`}>
						{t.street}
						<span className="req">*</span>
					</label>
					<textarea
						id={`${options.idPrefix}-street`}
						placeholder={t.streetPlaceholder}
						value={value.address}
						onChange={e => onChange({ ...value, address: e.target.value })}
					/>
				</div>
			</>
		);
	};

	const summaryLines = (
		<div className="cp-card" style={{ marginTop: 12, padding: 16 }}>
			{lines.map(line => (
				<div key={line.variantId} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '8px 0' }}>
					{line.image ? <img src={line.image} alt="" width={56} height={56} style={{ borderRadius: 4, objectFit: 'cover' }} /> : null}
					<div style={{ flex: 1, fontSize: 14 }}>
						<div>{line.title}</div>
						{line.variantTitle ? <div style={{ color: '#7c656b', fontSize: 12 }}>{line.variantTitle}</div> : null}
					</div>
					<div dir="ltr" style={{ fontSize: 14, fontWeight: 700 }}>
						{amount(line.priceInCents * line.quantity)}
					</div>
				</div>
			))}
			<div className="cp-rows" style={{ marginTop: 10, borderTop: '1px solid #e9ded6' }}>
				<div className="row">
					<span>{itemCount}</span>
					<span style={{ color: '#7c656b' }}>{t.itemsCount}</span>
				</div>
				<div className="row">
					<span dir="ltr">{amount(subtotalCents)}</span>
					<span style={{ color: '#7c656b' }}>{t.subtotal}</span>
				</div>
				<div className="row">
					<span dir="ltr">
						{amount(shippingCents)} · {shippingMethodName}
					</span>
					<span style={{ color: '#7c656b' }}>{t.shippingCost}</span>
				</div>
				<div className="cp-total">
					<span dir="ltr">{amount(totalCents)}</span>
					<span>{t.total}</span>
				</div>
			</div>
		</div>
	);

	return (
		<main className="checkout-page">
			<style>{`
				.checkout-page { min-height: 100vh; background: #f7efe7; color: #8a4b63; font-family: 'Cairo', system-ui, sans-serif; padding-block: 0 40px; }
				.checkout-page .cp-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #e2d5cb; }
				.checkout-page .cp-head .brand { font-size: 15px; font-weight: 700; }
				.checkout-page .cp-head .title { display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 700; }
				.checkout-page .cp-wrap { max-width: 44rem; margin: 0 auto; padding: 18px 16px 0; }
				.checkout-page .cp-back { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px; margin-bottom: 14px; }
				.checkout-page .cp-summary-row, .checkout-page .cp-card { background: #f7efe7; border: 1px solid #e2d5cb; border-radius: 4px; }
				.checkout-page .cp-summary-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 14px 16px; font-size: 15px; font-weight: 700; cursor: pointer; color: #8a4b63; font-family: inherit; }
				.checkout-page .cp-chip { background: #ead9cf; color: #8a4b63; border-radius: 4px; padding: 4px 12px; font-size: 13px; font-weight: 400; }
				.checkout-page h2 { font-size: 17px; font-weight: 400; margin: 26px 0 14px; }
				.checkout-page label.cp-label { display: block; font-size: 13px; margin-bottom: 7px; }
				.checkout-page label.cp-label .req { color: #c0392b; margin-inline-start: 4px; }
				.checkout-page input[type='text'], .checkout-page input[type='email'], .checkout-page input[type='tel'], .checkout-page select, .checkout-page textarea {
					width: 100%; background: #f7efe7; color: #8a4b63; border: 1px solid #e2d5cb; border-radius: 4px;
					padding: 15px 14px; font-size: 15px; font-family: inherit;
				}
				.checkout-page textarea { resize: vertical; min-height: 96px; line-height: 1.7; }
				.checkout-page input::placeholder, .checkout-page textarea::placeholder { color: #a89a9f; }
				.checkout-page .cp-field { margin-bottom: 16px; }
				.checkout-page .cp-phone { display: flex; gap: 10px; align-items: stretch; }
				.checkout-page .cp-phone .code { display: flex; align-items: center; gap: 6px; background: #f7efe7; border: 1px solid #e2d5cb; border-radius: 4px; padding-inline: 10px; }
				.checkout-page .cp-phone .code .flag { font-size: 20px; line-height: 1; }
				.checkout-page .cp-phone .code select { border: 0; padding: 15px 0; background: transparent; font-weight: 700; width: 96px; }
				.checkout-page .cp-check { display: flex; align-items: center; gap: 10px; font-size: 14px; margin: 6px 0 0; }
				.checkout-page .cp-check input { width: 18px; height: 18px; accent-color: #8a4b63; }
				.checkout-page .cp-choice { display: flex; gap: 10px; }
				.checkout-page .cp-choice button { flex: 1; padding: 13px; font-size: 15px; font-family: inherit; border-radius: 4px; border: 1px solid #e2d5cb; background: #f7efe7; color: #8a4b63; cursor: pointer; }
				.checkout-page .cp-choice button.on { background: #8a4b63; color: #fff; border-color: #8a4b63; font-weight: 700; }
				.checkout-page .cp-warn { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; font-size: 14px; color: #b07d1a; background: #fffdf3; border: 1px solid #f2e2a8; border-radius: 4px; padding: 22px 18px; }
				.checkout-page .cp-warn .sub { font-size: 13px; opacity: .85; }
				.checkout-page .cp-pay { display: flex; align-items: center; gap: 12px; border: 1px solid #8a4b63; border-radius: 4px; padding: 16px; background: #f7efe7; position: relative; }
				.checkout-page .cp-badge { position: absolute; inset-inline-end: 14px; top: 14px; font-size: 12px; font-weight: 700; color: #fff; background: #8a4b63; border-radius: 999px; padding: 5px 12px; }
				.checkout-page .cp-rows .row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; font-size: 15px; }
				.checkout-page .cp-total { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e2d5cb; margin-top: 6px; padding-top: 14px; font-size: 18px; font-weight: 700; }
				.checkout-page .cp-submit { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 64px; margin-top: 20px; font-size: 17px; font-weight: 700; font-family: inherit; background: #6f3448; color: #fff; border: 0; border-radius: 4px; cursor: pointer; }
				.checkout-page .cp-submit:disabled { opacity: .7; }
				.checkout-page .cp-secure { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 14px; margin-top: 14px; }
				.checkout-page .cp-foot { display: flex; flex-wrap: wrap; gap: 14px 22px; justify-content: space-between; border-top: 1px solid #e2d5cb; margin-top: 26px; padding-top: 18px; font-size: 15px; }
				.checkout-page .cp-sep { border-top: 1px solid #e2d5cb; margin: 22px 0; }
				.checkout-page .cp-method { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 18px; font-size: 15px; }
				.checkout-page a { color: #8a4b63; text-decoration: none; }
				.checkout-page a:hover { text-decoration: underline; }
				body:has(.checkout-page) .announcement,
				body:has(.checkout-page) header.site-header,
				body:has(.checkout-page) footer,
				body:has(.checkout-page) .currency-float,
				body:has(.checkout-page) .cookie-banner { display: none !important; }
			`}</style>

			<div className="cp-head">
				<button
					type="button"
					onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
					style={{ background: 'transparent', border: 0, color: '#8a4b63', fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}
				>
					{lang === 'ar' ? 'عربي ⌄' : 'English ⌄'}
				</button>
				<div className="title">
					{t.checkout} <Lock size={15} aria-hidden />
				</div>
				<div className="brand">alaeenm5aweer</div>
			</div>

			<div className="cp-wrap">
				{lines.length === 0 ? (
					<p style={{ marginTop: 30 }}>{t.empty}</p>
				) : (
					<>
						<div className="cp-back">
							<a href="/cart">← {t.back}</a>
							<span style={{ color: '#7c656b' }}>{t.restored}</span>
						</div>

						<button type="button" className="cp-summary-row" onClick={() => setSummaryOpen(v => !v)}>
							<span dir="ltr">{amount(totalCents)}</span>
							<span style={{ textDecoration: 'underline' }}>{t.summary}</span>
						</button>
						{summaryOpen ? summaryLines : null}

						<h2>{t.yourData}</h2>

						<div className="cp-field">
							<label className="cp-label" htmlFor="cp-first">
								{t.firstName}
								<span className="req">*</span>
							</label>
							<input id="cp-first" type="text" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
						</div>

						<div className="cp-field">
							<label className="cp-label" htmlFor="cp-last">
								{t.lastName}
								<span className="req">*</span>
							</label>
							<input id="cp-last" type="text" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
						</div>

						<div className="cp-field">
							<label className="cp-label" htmlFor="cp-email">
								{t.email}
								<span className="req">*</span>
							</label>
							<input id="cp-email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
						</div>

						<div className="cp-field">
							<label className="cp-label" htmlFor="cp-phone">
								{t.phone}
								<span className="req">*</span>
							</label>
							<div className="cp-phone">
								<input
									id="cp-phone"
									type="tel"
									inputMode="tel"
									placeholder={t.phonePlaceholder}
									value={form.phone}
									onChange={e => setForm({ ...form, phone: e.target.value })}
								/>
								<div className="code">
									<select
										value={phoneCode}
										onChange={e => setPhoneCode(e.target.value)}
										aria-label={t.phone}
									>
										{dialOptions.map(entry => (
											<option key={entry.code} value={entry.code}>
												{entry.flag} {entry.dial} — {entry.name}
											</option>
										))}
									</select>
								</div>
							</div>
						</div>

						<div className="cp-sep" />

						<h2>{t.giftSection}</h2>
						<label className="cp-check cp-gift-check">
							<input type="checkbox" checked={gift} onChange={e => setGift(e.target.checked)} />
							<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>{t.sendAsGift} <Gift size={17} aria-hidden /></span>
						</label>

						{gift ? (
							<div style={{ marginTop: 18 }}>
								<h2 style={{ fontSize: 16, marginTop: 0 }}>{t.giftAddress}</h2>
								{addressBlock(giftAddress, setGiftAddress, { idPrefix: 'cp-gift' })}
								<div className="cp-field">
									<label className="cp-label" htmlFor="cp-gift-phone">
										{t.giftPhone}
										<span className="req">*</span>
									</label>
									<div className="cp-phone">
										<input
											id="cp-gift-phone"
											type="tel"
											inputMode="tel"
											placeholder="3X XXX XXX"
											value={giftPhone}
											onChange={e => setGiftPhone(e.target.value)}
										/>
										<div className="code">
											<select value={giftCode} onChange={e => setGiftCode(e.target.value)} aria-label={t.giftPhone}>
												{dialOptions.map(entry => (
													<option key={entry.code} value={entry.code}>
														{entry.flag} {entry.dial} — {entry.name}
													</option>
												))}
											</select>
										</div>
									</div>
								</div>
							</div>
						) : null}

						<div className="cp-sep" />

						<h2>{gift ? t.addressSectionGift : t.addressSection}</h2>
						{addressBlock({ country: form.country, region: form.region, address: form.address, custom: form.custom }, next => {
							if (next.country && next.country !== form.country) setPhoneCode(next.country);
							setForm({ ...form, ...next });
						}, {
							idPrefix: 'cp-ship',
						})}

						<div className="cp-sep" />

						<h2>{t.shipping}</h2>
						{addressComplete ? (
							<>
							<div className="cp-card">
								<div className="cp-method">
									<span dir="ltr">{amount(shippingCents)}</span>
									<span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
										<input type="radio" checked readOnly style={{ accentColor: '#8a4b63' }} />
										<span style={{ fontWeight: 700 }}>{shippingMethodName}</span>
									</span>
								</div>
							</div>
							{shipping.method === 'local' && localCarrier.enabled && (localCarrier.days || localCarrier.phone || localCarrier.note) ? (
								<p className="cp-ship-note" style={{ margin: '8px 2px 0', fontSize: 13, color: '#7c656b', lineHeight: 1.7 }}>
									{localCarrier.days ? `مدة التوصيل: ${localCarrier.days}` : ''}
									{localCarrier.days && (localCarrier.phone || localCarrier.note) ? ' · ' : ''}
									{localCarrier.note ? localCarrier.note : ''}
									{localCarrier.phone && !localCarrier.note && !localCarrier.days ? `للتواصل مع شركة التوصيل: ${localCarrier.phone}` : ''}
								</p>
							) : null}
							</>
						) : (
							<div className="cp-warn">
								<Info size={22} aria-hidden />
								<strong style={{ fontSize: 15, fontWeight: 700 }}>{t.shippingWait}</strong>
								<span className="sub">{t.shippingWaitSub}</span>
							</div>
						)}

						<div className="cp-sep" />

						<h2>{t.payment}</h2>
						<div className="cp-pay">
							<span className="cp-badge">
								{t.selected} ✓
							</span>
							<span style={{ fontSize: 22, lineHeight: 1 }} aria-hidden>
								◉
							</span>
							<div style={{ flex: 1 }}>
								<div style={{ fontSize: 16, fontWeight: 700 }}>{t.paymentOnline}</div>
								<div style={{ fontSize: 13, color: '#7c656b', marginTop: 3 }}>{t.paymentOnlineSub}</div>
							</div>
						</div>

						<div className="cp-sep" />

						<h2>
							{t.noteTitle} <span style={{ fontSize: 14, color: '#7c656b' }}>{t.noteOptional}</span>
						</h2>
						<textarea
							placeholder={t.notePlaceholder}
							value={form.note}
							onChange={e => setForm({ ...form, note: e.target.value })}
							style={{ minHeight: 110 }}
						/>

						<div className="cp-sep" />

						<button type="button" className="cp-summary-row" onClick={() => setSummaryOpen(v => !v)}>
							<span className="cp-chip">
								{itemCount} {t.products}
							</span>
							<span style={{ textDecoration: 'underline' }}>{t.summary}</span>
						</button>
						{summaryOpen ? summaryLines : null}

						<div style={{ marginTop: 22 }}>
							<button
								type="button"
								onClick={() => setAmountsOpen(v => !v)}
								style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', background: 'transparent', border: 0, color: '#8a4b63', fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
							>
								<span aria-hidden>{amountsOpen ? '︿' : '﹀'}</span>
								<span>{t.amountDetails}</span>
								<span aria-hidden style={{ marginInlineStart: 'auto' }}>
									📦
								</span>
							</button>

							{amountsOpen ? (
								<div className="cp-rows">
									<div className="row">
										<span>{itemCount}</span>
										<span style={{ color: '#7c656b' }}>{t.itemsCount}</span>
									</div>
									<div className="row">
										<span dir="ltr">{amount(subtotalCents)}</span>
										<span style={{ color: '#7c656b' }}>{t.subtotal}</span>
									</div>
									<div className="row">
										<span dir="ltr">
											{amount(shippingCents)} · {shippingMethodName}
										</span>
										<span style={{ color: '#7c656b' }}>{t.shippingCost}</span>
									</div>
									<div className="cp-total">
										<span dir="ltr">{amount(totalCents)}</span>
										<span>{t.total}</span>
									</div>
								</div>
							) : null}
						</div>


						{error ? <p style={{ color: '#c0392b', fontSize: 14, marginTop: 14 }}>{error}</p> : null}

						<button type="button" className="cp-submit" onClick={pay} disabled={status === 'busy'}>
							<span aria-hidden>▭</span>
							{status === 'busy' ? t.processing : t.submit}
						</button>

						<div className="cp-secure">
							<ShieldCheck size={17} aria-hidden /> {t.secure}
						</div>

						<div className="cp-foot">
							<a href="/">{t.brand}</a>
							<a href="/p/الأسئلة-الشائعة">{t.needHelp}</a>
							<a href="/p/الشروط-والأحكام">{t.terms}</a>
						</div>
					</>
				)}
			</div>
		</main>
	);
}
