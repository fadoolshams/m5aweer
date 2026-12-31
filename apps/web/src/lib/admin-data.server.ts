import fs from 'node:fs';
import { heroSlides, promoSlides } from '@/constants/brand';
import os from 'node:os';
import path from 'node:path';

export type ExpenseEntry = {
	id: string;
	date: string;
	label: string;
	amount: number;
	category: 'ads' | 'packaging' | 'shipping' | 'other';
};

export type CouponEntry = {
	code: string;
	kind: 'percent' | 'fixed';
	value: number;
	uses: number;
	enabled: boolean;
	/** Optional conditions edited from the coupon form. */
	minOrder?: number | null;
	maxUses?: number | null;
	maxPerCustomer?: number | null;
	startsAt?: string | null;
	endsAt?: string | null;
	categories?: string[];
	includeSubcategories?: boolean;
	stacksWithProductDiscounts?: boolean;
	stacksWithSale?: boolean;
	discountedBehavior?: 'reject' | 'allow';
	createdAt?: string;
};

export type ShopSettings = {
	paymentFeePercent: number;
	paymentFeeFixed: number;
	metaPixelId: string;
	googleAnalyticsId: string;
	clarityId: string;
	lowStockThreshold: number;
	/** Total already transferred out of the payment gateway to the bank (BHD minor units). */
	payoutsTotal: number;
	/** Allowed duration per stage, in hours. */
	stages: {
		bhProcessingHours: number;
		intlProcessingHours: number;
		bhShippingHours: number;
		intlShippingHours: number;
		staleHours: number;
	};
	alerts: {
		newOrders: boolean;
		late: boolean;
		readyToShip: boolean;
		stale: boolean;
		mode: 'banner' | 'badge' | 'both';
	};
	/** Loyalty programme settings (إعدادات برنامج الولاء). */
	loyalty: LoyaltySettings;
	/** Checkout / payment method switches (إعدادات الدفع). */
	payment: PaymentSettings;
	/** Shipping and checkout flow (إعدادات الشحن). */
	shipping: ShippingSettings;
	/** Enabled currencies and their rates (إعدادات العملة). */
	currencies: CurrencySettings[];
	/** Store navigation menus (إعدادات القوائم). */
	menus: MenuSettings[];
	/** General store operations (تشغيل المتجر / الفواتير / اللغات / المخزون / واتساب / بيانات / العلامة). */
	generalCfg: GeneralCfg;
	/** AI assistant connection (ربط الذكاء الاصطناعي). */
	ai: { enabled: boolean; token: string; llmKey?: string };
	igBot: {
		enabled: boolean;
		igUserId: string;
		pageToken: string;
		appSecret: string;
		verifyToken: string;
		greeting: string;
		fallback: string;
		handoff: string;
		aiEnabled: boolean;
		knowledge: string;
	};
	/** Banners and their slides (البنرات). */
	banners: BannerSettings[];
	/** Top announcement bar text. */
	announcement?: string;
};

export type BannerSlide = { id: string; image: string; active: boolean };

export type BannerSettings = {
	id: string;
	name: string;
	transition: 'fade' | 'slide' | 'zoom';
	overlayColor: string;
	active: boolean;
	slides: BannerSlide[];
};

export type GeneralCfg = {
	maintenance: boolean;
	weightUnit: 'kg' | 'g';
	dimensionUnit: 'cm' | 'mm' | 'in';
	timezone: 'GMT+3' | 'GMT+4' | 'GMT+2' | 'GMT+0';
	invoiceFont: 'normal' | 'bold';
	invoiceSize: 'normal' | 'large' | 'xlarge';
	showSku: boolean;
	thankYouEn: string;
	thankYouAr: string;
	defaultLang: 'ar' | 'en';
	showEnglish: boolean;
	showLangSwitcher: boolean;
	merchantAlert: string;
	customerAlert: string;
	maxSuggestions: string;
	productSort: 'latest' | 'best' | 'price-asc';
	pagination: boolean;
	waEnabled: boolean;
	waNumber: string;
	waPosition: 'bottom-right' | 'bottom-left';
	waWelcome: string;
	storeColor: string;
	storePhone: string;
	storeEmail: string;
	storeName: string;
	storeAddress: string;
	storeTagline: string;
	storeDescription: string;
	crNumber: string;
	storeNameEn: string;
	storeAddressEn: string;
	storeTaglineEn: string;
	storeDescriptionEn: string;
	brandLogo: string;
	brandColor: string;
	favicon: string;
};

export type PaymentSettings = {
	payByLink: boolean;
	thirdPartyPay: boolean;
	cod: boolean;
	tapEnabled: boolean;
};

export type LocalCarrierSettings = {
	enabled: boolean;
	/** Shipping company that delivers inside Bahrain, e.g. "أرامكس البحرين". */
	name: string;
	/** Contact / WhatsApp for the carrier. */
	phone: string;
	/** Delivery fee inside Bahrain in BHD. */
	fee: number;
	/** Delivery window text shown at checkout, e.g. "1-3 أيام عمل". */
	days: string;
	note: string;
	/** Carrier API integration (when the company provides one). */
	apiEnabled: boolean;
	apiUrl: string;
	apiKey: string;
	apiAccount: string;
};

export type ShippingSettings = {
	flow: 'single' | 'steps' | 'pickup';
	localCarrier: LocalCarrierSettings;
	countries: { name: string; cities: string[] }[];
	giftOrders: boolean;
	giftCards: boolean;
	collectAddressLater: boolean;
	guestCheckout: boolean;
	phoneRequired: boolean;
	orderNotes: boolean;
	couponField: boolean;
};

export type CurrencySettings = {
	code: string;
	country: string;
	active: boolean;
	rate: number;
	isDefault: boolean;
};

export type MenuSettings = {
	id: string;
	name: string;
	location: 'header' | 'footer';
	active: boolean;
	items: { id: string; label: string; href: string }[];
};

export type LoyaltySettings = {
	enabled: boolean;
	/** Points granted per one unit of currency spent. */
	pointsPerCurrency: number;
	/** Currency value of a single point. */
	pointValue: number;
	/** Bonus points granted to a new customer (in-store). */
	signupBonus: number;
	/** Hours to wait before a referrer's points are granted. */
	referralHoldHours: number;
	/** Minimum order total to earn points (optional). */
	minOrderForPoints: number | null;
	/** Minimum points balance required to redeem. */
	minRedeemPoints: number;
	/** Maximum points redeemable in one order (optional). */
	maxPointsPerOrder: number | null;
	/** Points expiry in days (optional). */
	expiryDays: number | null;
	/** Redeem points automatically at checkout. */
	autoRedeem: boolean;
};

export type ProductMeta = {
	/** Override selling price in BHD minor units (fils). */
	priceFils?: number;
	/** Cost price in BHD minor units — also mirrored into productCosts for COGS. */
	costFils?: number;
	/** Shipping weight in kilograms. */
	weightKg?: number;
	/** Show the ⭐ featured badge. */
	featured?: boolean;
	/** Keep the product as a draft (hidden from the store). */
	draft?: boolean;
	/** Category / collection label. */
	category?: string;
	/** Dashboard id of the category the product belongs to. */
	categoryId?: string;
	/** Multiple dashboard categories the product belongs to (e.g. حرير + العروض + مميزة). */
	categoryIds?: string[];
	/** Extra fields saved by the product wizard. */
	nameEn?: string;
	description?: string;
	sku?: string;
	videoUrl?: string;
	hsCode?: string;
	origin?: string;
	specs?: { name: string; value: string }[];
	customFields?: { name: string; value: string }[];
	/** Extra images uploaded from the dashboard (data URLs). */
	images?: string[];
};

export type CategoryEntry = {
	id: string;
	name: string;
	productIds: string[];
	/** Parent category id for sub-categories (شجرة الفئات). */
	parentId?: string | null;
	/** نشط / غير نشط */
	active?: boolean;
	/** مميزة ⭐ */
	featured?: boolean;
	/** Description shown on the storefront category page. */
	description?: string;
	nameEn?: string;
	descriptionEn?: string;
	/** Category image URL (uploaded from the dashboard). */
	image?: string;
	/** Sort order within its level. */
	order?: number;
};

export type StockAlert = {
	id: string;
	productId: string;
	productTitle: string;
	handle: string;
	email: string;
	image?: string;
	createdAt: string;
	notifiedAt?: string;
};

export type ContentPage = {
	id: string;
	title: string;
	slug: string;
	type: 'general' | 'terms' | 'privacy' | 'shipping' | 'returns' | 'faq';
	body: string;
	bodyEn: string;
	published: boolean;
	inFooter: boolean;
	createdAt: string;
	seoTitle: string;
	seoDescription: string;
};

export type CartSnapshot = {
	id: string;
	at: string;
	total: number;
	items: { title: string; qty: number; price: number; image?: string }[];
};

export type AdminData = {
	/** Cost price per product id, in BHD minor units (fils). */
	productCosts: Record<string, number>;
	/** Carts left behind by visitors (السلات المتروكة). */
	carts?: CartSnapshot[];
	/** Extra per-product settings edited from the dashboard. */
	productMeta: Record<string, ProductMeta>;
	/** Dashboard categories (main/sub) with their products. */
	categories: CategoryEntry[];
	expenses: ExpenseEntry[];
	coupons: CouponEntry[];
	/** Content pages (الصفحات التعريفية) managed from إدارة المحتوى. */
	pages: ContentPage[];
	/** "Notify me when back in stock" requests (تنبيه التوفر). */
	stockAlerts?: StockAlert[];
	settings: ShopSettings;
};

const DATA_DIR = process.env.ADMIN_DATA_DIR ?? process.env.ORDERS_DIR ?? path.join(os.homedir(), 'makhawir-orders');
const ADMIN_FILE = path.join(DATA_DIR, 'admin-data.json');

const DEFAULT_DATA: AdminData = {
	productCosts: {},
	productMeta: {},
	categories: [],
	expenses: [],
	coupons: [],
	pages: [],
	settings: {
		paymentFeePercent: 2.75,
		paymentFeeFixed: 0,
		metaPixelId: '',
		googleAnalyticsId: '',
		clarityId: '',
		lowStockThreshold: 3,
		payoutsTotal: 0,
		stages: {
			bhProcessingHours: 24,
			intlProcessingHours: 48,
			bhShippingHours: 72,
			intlShippingHours: 240,
			staleHours: 48,
		},
		alerts: {
			newOrders: true,
			late: true,
			readyToShip: true,
			stale: true,
			mode: 'both',
		},
		loyalty: {
			enabled: false,
			pointsPerCurrency: 1,
			pointValue: 0.01,
			signupBonus: 0,
			referralHoldHours: 24,
			minOrderForPoints: null,
			minRedeemPoints: 0,
			maxPointsPerOrder: null,
			expiryDays: null,
			autoRedeem: false,
		},
		payment: {
			payByLink: false,
			thirdPartyPay: false,
			cod: false,
			tapEnabled: true,
		},
		shipping: {
			flow: 'single',
			localCarrier: { enabled: true, name: '', phone: '', fee: 2, days: '1-3 أيام عمل', note: '', apiEnabled: false, apiUrl: '', apiKey: '', apiAccount: '' },
			countries: [
				{ name: 'البحرين', cities: ['كل المدن'] },
				{ name: 'الكويت، قطر', cities: ['كل المدن'] },
				{ name: 'المملكة العربية السعودية والإمارات العربية المتحدة', cities: ['كل المدن'] },
				{ name: 'سلطنة عمان', cities: ['كل المدن'] },
				{ name: 'الأردن', cities: ['كل المدن'] },
			],
			giftOrders: true,
			giftCards: false,
			collectAddressLater: true,
			guestCheckout: true,
			phoneRequired: true,
			orderNotes: true,
			couponField: true,
		},
		currencies: [
			{ code: 'BHD', country: 'BH', active: true, rate: 1, isDefault: true },
			{ code: 'SAR', country: 'SA', active: true, rate: 10, isDefault: false },
			{ code: 'AED', country: 'AE', active: true, rate: 10, isDefault: false },
			{ code: 'KWD', country: 'KW', active: true, rate: 0.83, isDefault: false },
			{ code: 'QAR', country: 'QA', active: true, rate: 10, isDefault: false },
			{ code: 'OMR', country: 'OM', active: true, rate: 1, isDefault: false },
			{ code: 'USD', country: 'US', active: true, rate: 2.66, isDefault: false },
		],
		generalCfg: {
			maintenance: false,
			weightUnit: 'kg',
			dimensionUnit: 'cm',
			timezone: 'GMT+3',
			invoiceFont: 'normal',
			invoiceSize: 'normal',
			showSku: true,
			thankYouEn: '',
			thankYouAr: '',
			defaultLang: 'ar',
			showEnglish: true,
			showLangSwitcher: true,
			merchantAlert: '2',
			customerAlert: '3',
			maxSuggestions: '4',
			productSort: 'latest',
			pagination: true,
			waEnabled: false,
			waNumber: '',
			waPosition: 'bottom-right',
			waWelcome: 'Hello! I have a question about your products.',
			storeColor: '#000000',
			storePhone: '+973 39342005',
			storeEmail: 'makhaweeraleen@gmail.com',
			storeName: 'مخاوير العين',
			storeAddress: 'طريق 000، مدينة 000',
			storeTagline: 'حيث تلتقي الأصالة بالجمال',
			storeDescription:
				'قصة مخاوير العين: حيث يلتقي التراث الأصيل بالأناقة العصرية\nمن قلب البحرين إلى أناقتكِ الراقية\nفي مخاوير العين، نؤمن بأن كل قطعة ملابس هي أكثر من مجرد قماش؛ إنها انعكاس لروح المرأة، ومرآة لتراثها الغني، وحلمٌ بأنوثة لا تعرف حدوداً. انطلاقاً من هذا الإيمان، وُلدت علامتنا التجارية، لتكون جسراً يربط بين عراقة التقاليد الإماراتية الأصيلة وبين لمسة الإبداع البحريني التي تتسم بالشغف والحرفية العالية.',
			crNumber: '',
			storeNameEn: '',
			storeAddressEn: '',
			storeTaglineEn: '',
			storeDescriptionEn: '',
			brandLogo: '',
			brandColor: '#000000',
			favicon: '/admin-icon.png',
		},
		ai: { enabled: false, token: '', llmKey: '' },
		igBot: {
			enabled: false,
			igUserId: '',
			pageToken: '',
			appSecret: '',
			verifyToken: 'makhawir_ig_verify_2026',
			greeting: 'أهلاً وسهلاً فيج بمخاوير العين 🤍 كيف أقدر أساعدج؟',
			fallback: 'شكراً لرسالتج 🤍 فريق مخاوير العين بيرد عليج في أقرب وقت.',
			handoff: '',
			aiEnabled: true,
			knowledge: 'متجر مخاوير العين — ملابس وعبايات ومخاوير نسائية فاخرة في البحرين. الشحن داخل البحرين 2.000 د.ب ويوصل خلال 1-3 أيام عمل. الشحن للخليج عبر سمسا. الدفع إلكتروني آمن عبر الإنترنت. رابط المتجر: https://obliging-forestgreen-chamois-20.hostingersite.com/shop — للاستفسار عن المقاسات أو التوفر: راجعي صفحة المنتج.',
		},
		banners: [
			{
				id: 'cinematic-reveal',
				name: 'Cinematic Reveal',
				transition: 'fade',
				overlayColor: '#001d4a',
				active: true,
				slides: [...heroSlides, ...promoSlides].slice(0, 5).map((slide, index) => ({
					id: `slide-${index + 1}`,
					image: slide.image,
					active: index === 0 || index === 3,
				})),
			},
		],
		menus: [
			{
				id: 'footer',
				name: 'الفوتر',
				location: 'footer',
				active: true,
				items: [
					{ id: 'f1', label: 'الشروط والأحكام', href: '/p/الشروط-والأحكام' },
					{ id: 'f2', label: 'سياسة الخصوصية', href: '/p/سياسة-الخصوصية' },
					{ id: 'f3', label: 'سياسة الشحن والتوصيل', href: '/p/سياسة-الشحن-والتوصيل' },
					{ id: 'f4', label: 'سياسة الاسترجاع والاستبدال', href: '/p/سياسة-الاسترجاع-والاستبدال' },
					{ id: 'f5', label: 'الأسئلة الشائعة', href: '/p/الأسئلة-الشائعة' },
				],
			},
			{
				id: 'header',
				name: 'Header Navbar',
				location: 'header',
				active: true,
				items: [
					{ id: 'h1', label: 'الرئيسية', href: '/' },
					{ id: 'h2', label: 'المتجر', href: '/shop' },
					{ id: 'h3', label: 'عطوري', href: '/shop' },
					{ id: 'h4', label: 'كولكشن الأطفال', href: '/shop' },
					{ id: 'h5', label: 'كولكشن الأم وبنتها', href: '/shop' },
					{ id: 'h6', label: 'كولكشن القطن', href: '/shop' },
					{ id: 'h7', label: 'كولكشن الحرير', href: '/shop' },
					{ id: 'h8', label: 'المخاوير المميزة', href: '/shop' },
					{ id: 'h9', label: 'تحقق من التوفر', href: '/availability' },
					{ id: 'h10', label: 'من نحن', href: '/about' },
					{ id: 'h11', label: 'اتصل بنا', href: '/contact' },
				],
			},
		],
	},
};

/** Folder where uploaded banner images are stored (served by /uploads/*). */
export const uploadsDir = (): string => {
	const dir = path.join(DATA_DIR, 'uploads');
	fs.mkdirSync(dir, { recursive: true });
	return dir;
};

export const readAdminData = (): AdminData => {
	try {
		const parsed = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')) as Partial<AdminData>;
		const settings = { ...DEFAULT_DATA.settings, ...(parsed.settings ?? {}) };
		settings.stages = { ...DEFAULT_DATA.settings.stages, ...((parsed.settings as { stages?: object } | undefined)?.stages ?? {}) };
		settings.alerts = { ...DEFAULT_DATA.settings.alerts, ...((parsed.settings as { alerts?: object } | undefined)?.alerts ?? {}) };
		settings.loyalty = { ...DEFAULT_DATA.settings.loyalty, ...((parsed.settings as { loyalty?: object } | undefined)?.loyalty ?? {}) };
		settings.payment = { ...DEFAULT_DATA.settings.payment, ...((parsed.settings as { payment?: object } | undefined)?.payment ?? {}) };
		settings.shipping = { ...DEFAULT_DATA.settings.shipping, ...((parsed.settings as { shipping?: object } | undefined)?.shipping ?? {}) };
		settings.currencies = Array.isArray(parsed.settings?.currencies) ? parsed.settings!.currencies! : DEFAULT_DATA.settings.currencies;
		settings.menus = Array.isArray(parsed.settings?.menus) ? parsed.settings!.menus! : DEFAULT_DATA.settings.menus;
		settings.generalCfg = { ...DEFAULT_DATA.settings.generalCfg, ...((parsed.settings as { generalCfg?: object } | undefined)?.generalCfg ?? {}) };
		settings.ai = { ...DEFAULT_DATA.settings.ai, ...((parsed.settings as { ai?: object } | undefined)?.ai ?? {}) };
		settings.igBot = { ...DEFAULT_DATA.settings.igBot, ...((parsed.settings as { igBot?: object } | undefined)?.igBot ?? {}) };
		settings.banners = Array.isArray(parsed.settings?.banners) && parsed.settings!.banners!.length > 0 ? parsed.settings!.banners! : DEFAULT_DATA.settings.banners;
		return {
			carts: parsed.carts ?? [],
			productCosts: parsed.productCosts ?? {},
			productMeta: parsed.productMeta ?? {},
			categories: parsed.categories ?? [],
			pages: parsed.pages ?? [],
			stockAlerts: parsed.stockAlerts ?? [],
			expenses: parsed.expenses ?? [],
			coupons: parsed.coupons ?? [],
			settings,
		};
	} catch {
		return { ...DEFAULT_DATA, carts: [], pages: [], productCosts: {}, productMeta: {}, categories: [], expenses: [], coupons: [], settings: { ...DEFAULT_DATA.settings } };
	}
};

export const writeAdminData = (data: AdminData): void => {
	fs.mkdirSync(DATA_DIR, { recursive: true });
	const tmp = `${ADMIN_FILE}.${process.pid}.tmp`;
	fs.writeFileSync(tmp, JSON.stringify(data, null, 1), 'utf8');
	if (fs.existsSync(ADMIN_FILE)) {
		try {
			const backup = `${ADMIN_FILE}.bak`;
			const day = new Date().toISOString().slice(0, 10);
			if (!fs.existsSync(backup) || fs.statSync(backup).mtime.toISOString().slice(0, 10) !== day) fs.copyFileSync(ADMIN_FILE, backup);
		} catch {
			/* backup is best effort */
		}
	}
	fs.renameSync(tmp, ADMIN_FILE);
};

export const setProductCost = (productId: string, fils: number): AdminData => {
	const data = readAdminData();
	if (fils > 0) data.productCosts[productId] = Math.round(fils);
	else delete data.productCosts[productId];
	writeAdminData(data);
	return data;
};

/** Saves any dashboard-editable product field; cost is mirrored into productCosts. */
export const setProductMeta = (productId: string, patch: ProductMeta): AdminData => {
	const data = readAdminData();
	const current = data.productMeta[productId] ?? {};
	const next: ProductMeta = { ...current };

	if (patch.costFils !== undefined) {
		next.costFils = Math.max(0, Math.round(patch.costFils));
		if (next.costFils > 0) data.productCosts[productId] = next.costFils;
		else delete data.productCosts[productId];
	}
	if (patch.priceFils !== undefined) next.priceFils = Math.max(0, Math.round(patch.priceFils));
	if (patch.weightKg !== undefined) next.weightKg = Math.max(0, patch.weightKg);
	if (patch.featured !== undefined) next.featured = patch.featured;
	if (patch.draft !== undefined) next.draft = patch.draft;
	if (patch.category !== undefined) next.category = patch.category;
	if (patch.categoryId !== undefined) next.categoryId = patch.categoryId;
	if (patch.images !== undefined) next.images = patch.images.slice(0, 8);

	data.productMeta[productId] = next;
	writeAdminData(data);
	return data;
};

export const addCategory = (name: string, parentId?: string | null): AdminData => {
	const data = readAdminData();
	data.categories.push({ id: `cat_${Date.now()}`, name: name.trim() || 'تصنيف جديد', productIds: [], parentId: parentId ?? null, active: true, featured: false });
	writeAdminData(data);
	return data;
};

export const updateCategory = (
	id: string,
	patch: {
		name?: string;
		active?: boolean;
		featured?: boolean;
		parentId?: string | null;
		description?: string;
		nameEn?: string;
		descriptionEn?: string;
		image?: string;
		order?: number;
	},
): AdminData => {
	const data = readAdminData();
	data.categories = data.categories.map(category => (category.id === id ? { ...category, ...patch } : category));
	writeAdminData(data);
	return data;
};

export const renameCategory = (id: string, name: string): AdminData => {
	const data = readAdminData();
	data.categories = data.categories.map(category => (category.id === id ? { ...category, name: name.trim() || category.name } : category));
	writeAdminData(data);
	return data;
};

export const deleteCategory = (id: string): AdminData => {
	const data = readAdminData();
	data.categories = data.categories.filter(category => category.id !== id);
	writeAdminData(data);
	return data;
};

/** Reorders dashboard categories to match the given id order (unknown ids appended). */
export const reorderCategories = (ids: string[]): AdminData => {
	const data = readAdminData();
	const byId = new Map(data.categories.map(category => [category.id, category]));
	const ordered = ids.map(id => byId.get(id)).filter((category): category is CategoryEntry => Boolean(category));
	const rest = data.categories.filter(category => !ids.includes(category.id));
	data.categories = [...ordered, ...rest];
	writeAdminData(data);
	return data;
};

/** Adds the storefront categories the dashboard does not list yet (used once on an empty dashboard). */
export const seedCategories = (entries: { name: string; productIds: string[] }[]): AdminData => {
	const data = readAdminData();
	for (const entry of entries) {
		if (!entry.name || data.categories.some(category => category.name === entry.name)) continue;
		data.categories.push({
			id: `cat_${Date.now()}_${data.categories.length}`,
			name: entry.name,
			productIds: entry.productIds,
			parentId: null,
			active: true,
			featured: false,
		});
	}
	writeAdminData(data);
	return data;
};

/** Moves a product into a category (or removes it when categoryId is null). */
export const assignProductToCategory = (productId: string, categoryId: string | null): AdminData => {
	const data = readAdminData();
	data.categories = data.categories.map(category => ({
		...category,
		productIds: category.id === categoryId
			? [...new Set([...category.productIds, productId])]
			: category.productIds.filter(id => id !== productId),
	}));
	if (categoryId) {
		data.productMeta[productId] = { ...(data.productMeta[productId] ?? {}), category: data.categories.find(c => c.id === categoryId)?.name ?? '' };
	}
	writeAdminData(data);
	return data;
};

/** Sets a product's categories (multi-select): rewrites membership in every dashboard category. */
export const setProductCategories = (productId: string, categoryIds: string[]): AdminData => {
	const data = readAdminData();
	const wanted = new Set(categoryIds);
	data.categories = data.categories.map(category => {
		const ids = category.productIds ?? [];
		const has = ids.includes(productId);
		const should = wanted.has(category.id);
		if (should && !has) return { ...category, productIds: [...ids, productId] };
		if (!should && has) return { ...category, productIds: ids.filter(id => id !== productId) };
		return category;
	});
	const names = data.categories.filter(category => wanted.has(category.id)).map(category => category.name);
	const existing = data.productMeta[productId] ?? {};
	data.productMeta[productId] = { ...existing, categoryIds: [...wanted], categoryId: names[0] ? data.categories.find(category => wanted.has(category.id))?.id : '', category: names.join('، ') };
	writeAdminData(data);
	return data;
};

export const addCoupon = (entry: CouponEntry): AdminData => {
	const data = readAdminData();
	const code = entry.code.trim().toUpperCase();
	if (!code) return data;
	data.coupons = data.coupons.filter(coupon => coupon.code !== code);
	data.coupons.unshift({ ...entry, code, uses: 0, createdAt: new Date().toISOString() });
	writeAdminData(data);
	return data;
};

export const updateCoupon = (code: string, patch: Partial<CouponEntry>): AdminData => {
	const data = readAdminData();
	data.coupons = data.coupons.map(coupon => (coupon.code === code ? { ...coupon, ...patch } : coupon));
	writeAdminData(data);
	return data;
};

export const deleteCoupon = (code: string): AdminData => {
	const data = readAdminData();
	data.coupons = data.coupons.filter(coupon => coupon.code !== code);
	writeAdminData(data);
	return data;
};

export const saveCartSnapshot = (snapshot: CartSnapshot): AdminData => {
	const data = readAdminData();
	const carts = (data.carts ?? []).filter(cart => cart.id !== snapshot.id);
	carts.unshift({ ...snapshot, at: new Date().toISOString() });
	data.carts = carts.slice(0, 100);
	writeAdminData(data);
	return data;
};

export const removeCartSnapshot = (id: string): AdminData => {
	const data = readAdminData();
	data.carts = (data.carts ?? []).filter(cart => cart.id !== id);
	writeAdminData(data);
	return data;
};

export const savePage = (page: Partial<ContentPage> & { id?: string }): AdminData => {
	const data = readAdminData();
	if (page.id) {
		data.pages = data.pages.map(entry => (entry.id === page.id ? { ...entry, ...page } : entry));
	} else {
		const title = String(page.title ?? '').trim() || 'صفحة جديدة';
		data.pages.push({
			id: `page_${Date.now()}`,
			title,
			slug: String(page.slug ?? '').trim() || title.replace(/\s+/g, '-'),
			type: page.type ?? 'general',
			body: page.body ?? '',
			bodyEn: page.bodyEn ?? '',
			published: page.published ?? false,
			inFooter: page.inFooter ?? false,
			createdAt: new Date().toISOString(),
			seoTitle: page.seoTitle ?? '',
			seoDescription: page.seoDescription ?? '',
		});
	}
	writeAdminData(data);
	return data;
};

export const addStockAlert = (alert: { productId: string; productTitle: string; handle: string; email: string; image?: string }): AdminData => {
	const data = readAdminData();
	const email = alert.email.trim().toLowerCase();
	const existing = (data.stockAlerts ?? []).find(entry => entry.productId === alert.productId && entry.email === email);
	if (!existing) {
		data.stockAlerts = [
			...(data.stockAlerts ?? []),
			{
				id: `alert_${Date.now()}`,
				productId: alert.productId,
				productTitle: alert.productTitle,
				handle: alert.handle,
				email,
				image: alert.image,
				createdAt: new Date().toISOString(),
			},
		];
		writeAdminData(data);
	}
	return data;
};

export const removeStockAlert = (id: string): AdminData => {
	const data = readAdminData();
	data.stockAlerts = (data.stockAlerts ?? []).filter(alert => alert.id !== id);
	writeAdminData(data);
	return data;
};

export const pendingStockAlerts = (productId: string): StockAlert[] =>
	(readAdminData().stockAlerts ?? []).filter(alert => alert.productId === productId && !alert.notifiedAt);

export const markStockAlertsNotified = (ids: string[]): void => {
	const data = readAdminData();
	const now = new Date().toISOString();
	data.stockAlerts = (data.stockAlerts ?? []).map(alert => (ids.includes(alert.id) ? { ...alert, notifiedAt: now } : alert));
	writeAdminData(data);
};

export const deletePage = (id: string): AdminData => {
	const data = readAdminData();
	data.pages = data.pages.filter(entry => entry.id !== id);
	writeAdminData(data);
	return data;
};

export const addExpense = (entry: Omit<ExpenseEntry, 'id'>): AdminData => {
	const data = readAdminData();
	data.expenses.unshift({ ...entry, id: `exp_${Date.now()}` });
	writeAdminData(data);
	return data;
};

export const removeExpense = (id: string): AdminData => {
	const data = readAdminData();
	data.expenses = data.expenses.filter(item => item.id !== id);
	writeAdminData(data);
	return data;
};

export const saveSettings = (patch: Partial<ShopSettings>): AdminData => {
	const data = readAdminData();
	data.settings = { ...data.settings, ...patch };
	writeAdminData(data);
	return data;
};
