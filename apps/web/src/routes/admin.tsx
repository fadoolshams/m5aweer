import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, Gift, Lock, TrendingUp, Users, Wallet, ArrowDown, ArrowUp, Check, FolderTree, GripVertical, List, MoreVertical, Package, Pencil, Plus, Search, Trash2, BarChart3, Code, CreditCard, DollarSign, Globe, LayoutGrid, Languages, Megaphone, Moon, Palette, Puzzle, Receipt, Settings as SettingsIcon, Sparkles, Store, Sun, Truck, TicketPercent, ShieldCheck, CalendarDays, Percent, Tag, ArrowRight, ChevronDown, ShoppingCart, SlidersHorizontal, MessageCircle, Power, Eye, EyeOff, Layers, Mic, X, RefreshCw, FileText, Clock, ImageIcon, GripVertical as GripIcon, Bell } from 'lucide-react';
import { categoryTiles, heroSlides, logoImage, promoSlides } from '@/constants/brand';
import ProductWizard, { type WizardInitial } from '@/components/admin/product-wizard';

type Status = 'pending' | 'paid' | 'failed' | 'processing' | 'shipped' | 'completed' | 'cancelled' | 'returned';

type AdminOrder = {
	number: number;
	createdAt: string;
	status: Status;
	trackingNumber?: string;
	reviewedAt?: string;
	statusChangedAt?: string;
	history?: { status: Status; at: string }[];
	items: { title: string; quantity: number; priceInCents: number; image?: string }[];
	customer?: Record<string, string | number | boolean | undefined>;
};

type MonthPoint = { key: string; label: string; sales: number; profit: number };

type Stats = {
	orders: number;
	paidOrders: number;
	revenue: number;
	lost: number;
	cogs: number;
	shippingCollected: number;
	paymentFees: number;
	adSpend: number;
	otherSpend: number;
	netProfit: number;
	margin: number;
	todayCount: number;
	inProgress: number;
	shipped: number;
	topProduct: { title: string; quantity: number } | null;
	months: MonthPoint[];
	changePercent: number;
	currentRevenue: number;
	walletBalance: number;
	payoutsTotal: number;
	countryShare: { country: string; count: number; percent: number }[];
};

type ExpenseEntry = { id: string; date: string; label: string; amount: number; category: 'ads' | 'packaging' | 'shipping' | 'other' };
type Product = { id: string; title: string; price?: string; stockCount?: number | null; image?: string | null; urlHandle?: string };
type Coupon = {
	code: string;
	kind: 'percent' | 'fixed';
	value: number;
	uses: number;
	enabled: boolean;
};

type BannerSlide = {
	id: string;
	image: string;
	active: boolean;
	imageMedium?: string;
	imageSmall?: string;
	title?: string;
	subtitle?: string;
	cta?: string;
	link?: string;
	duration?: string;
};

type CartSnapshot = {
	id: string;
	at: string;
	total: number;
	items: { title: string; qty: number; price: number; image?: string }[];
};

type AdminData = {
	productCosts: Record<string, number>;
	carts?: CartSnapshot[];
	coupons?: Coupon[];
	productMeta?: Record<
		string,
		{ priceFils?: number; costFils?: number; weightKg?: number; featured?: boolean; draft?: boolean; category?: string; categoryId?: string; categoryIds?: string[]; images?: string[]; nameEn?: string; description?: string; sku?: string; videoUrl?: string; hsCode?: string; origin?: string }
	>;
	categories: { id: string; name: string; productIds: string[]; parentId?: string | null; active?: boolean; featured?: boolean; description?: string; nameEn?: string; descriptionEn?: string; image?: string; order?: number }[];
	pages?: { id: string; title: string; slug: string; type: string; body: string; bodyEn: string; published: boolean; inFooter: boolean; createdAt: string; seoTitle: string; seoDescription: string }[];
	stockAlerts?: { id: string; productId: string; productTitle: string; handle: string; email: string; createdAt: string; notifiedAt?: string }[];
	expenses: ExpenseEntry[];
	settings: {
		paymentFeePercent: number;
		paymentFeeFixed: number;
		metaPixelId: string;
		googleAnalyticsId: string;
		clarityId: string;
		lowStockThreshold: number;
		payoutsTotal: number;
		stages?: {
			bhProcessingHours: number;
			intlProcessingHours: number;
			bhShippingHours: number;
			intlShippingHours: number;
			staleHours: number;
		};
		alerts?: { newOrders: boolean; late: boolean; readyToShip: boolean; stale: boolean; mode: 'banner' | 'badge' | 'both' };
		ai?: { enabled: boolean; token: string };
		igBot?: { enabled: boolean; igUserId: string; pageToken: string; appSecret: string; verifyToken: string; greeting: string; fallback: string; handoff: string; aiEnabled: boolean; knowledge: string };
		banners?: { id: string; name: string; transition: 'fade' | 'slide' | 'zoom'; overlayColor: string; active: boolean; slides: BannerSlide[] }[];
		payment?: { payByLink: boolean; thirdPartyPay: boolean; cod: boolean; tapEnabled: boolean; tapPublicKey?: string; tapSecretKey?: string };
		shipping?: {
			flow: 'single' | 'steps' | 'pickup';
			localCarrier?: { enabled: boolean; name: string; phone: string; fee: number; days: string; note: string; apiEnabled?: boolean; apiUrl?: string; apiKey?: string; apiAccount?: string };
			countries: { name: string; cities: string[] }[];
			giftOrders: boolean;
			giftCards: boolean;
			collectAddressLater: boolean;
			guestCheckout: boolean;
			phoneRequired: boolean;
			orderNotes: boolean;
			couponField: boolean;
		};
		currencies?: { code: string; country: string; active: boolean; rate: number; isDefault: boolean }[];
		menus?: { id: string; name: string; location: 'header' | 'footer'; active: boolean; items: { id: string; label: string; href: string }[] }[];
		generalCfg?: {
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
		loyalty?: {
			enabled: boolean;
			pointsPerCurrency: number;
			pointValue: number;
			signupBonus: number;
			referralHoldHours: number;
			minOrderForPoints: number | null;
			minRedeemPoints: number;
			maxPointsPerOrder: number | null;
			expiryDays: number | null;
			autoRedeem: boolean;
		};
	};
};

type Alert = {
	orderNumber: number;
	type: 'new' | 'late' | 'ready' | 'stale' | 'manual';
	label: string;
	action: string;
	hours: number;
	status: Status;
	name: string;
	country: string;
	bahrain: boolean;
	severity: 'high' | 'medium';
};

type AlertCounts = {
	all: { total: number; newOrders: number; late: number };
	bahrain: { total: number; newOrders: number; late: number };
	international: { total: number; newOrders: number; late: number };
};

type Tab = 'home' | 'alerts' | 'orders' | 'sales' | 'customers' | 'store' | 'reports' | 'loyalty' | 'marketing' | 'settings' | 'expenses' | 'ai' | 'content';
type StoreTab = 'categories' | 'products' | 'new' | 'inventory' | 'abandoned';
type SettingsTab = 'general' | 'menus' | 'payment' | 'shipping' | 'currency' | 'scripts' | 'addons';
type LoyaltyTab = 'settings' | 'logs';

/** Side-menu structure, mirroring the Lamma dashboard (labels, order and line icons). */
type SideMenuItem = {
	key: string;
	label: string;
	icon: React.ReactNode;
	/** Section not available in this dashboard yet — shows a notice instead of opening. */
	soon?: boolean;
	children?: { key: string; label: string; icon: React.ReactNode }[];
};

const SIDE_MENU: SideMenuItem[] = [
	{ key: 'ai', label: 'الذكاء الاصطناعي', icon: <Sparkles size={18} /> },
	{ key: 'home', label: 'التحليلات', icon: <BarChart3 size={18} /> },
	{
		key: 'sales',
		label: 'المبيعات',
		icon: <Receipt size={18} />,
		children: [
			{ key: 'orders', label: 'الطلبات', icon: <Receipt size={16} /> },
			{ key: 'sales', label: 'المبيعات', icon: <BarChart3 size={16} /> },
			{ key: 'customers', label: 'العملاء', icon: <Users size={16} /> },
			{ key: 'expenses', label: 'المصاريف', icon: <Wallet size={16} /> },
		],
	},
	{
		key: 'store',
		label: 'إدارة المتجر',
		icon: <Store size={18} />,
		children: [
			{ key: 'categories', label: 'التصنيفات', icon: <FolderTree size={16} /> },
			{ key: 'products', label: 'المنتجات', icon: <Package size={16} /> },
			{ key: 'inventory', label: 'إدارة المخزون', icon: <Package size={16} /> },
			{ key: 'abandoned', label: 'السلات المتروكة', icon: <Receipt size={16} /> },
			{ key: 'new', label: 'إضافة منتج', icon: <Plus size={16} /> },
		],
	},
	{
		key: 'content',
		label: 'إدارة المحتوى',
		icon: <LayoutGrid size={18} />,
		children: [{ key: 'pages', label: 'الصفحات التعريفية', icon: <FileText size={16} /> }],
	},
	{ key: 'themes', label: 'ثيمات المتجر', icon: <Palette size={18} />, soon: true },
	{
		key: 'marketing',
		label: 'التسويق',
		icon: <Megaphone size={18} />,
		children: [
			{ key: 'coupons', label: 'الكوبونات', icon: <List size={16} /> },
			{ key: 'banners', label: 'البنرات', icon: <LayoutGrid size={16} /> },
			{ key: 'offers', label: 'العروض الخاصة', icon: <Percent size={16} /> },
			{ key: 'stock-alerts', label: 'اعلمني عند التوفر', icon: <Bell size={16} /> },
			{ key: 'ig-bot', label: 'بوت إنستقرام', icon: <MessageCircle size={16} /> },
			{ key: 'loyalty', label: 'برنامج الولاء', icon: <Award size={16} /> },
		],
	},
	{ key: 'wallet', label: 'المحفظة', icon: <Wallet size={18} />, soon: true },
	{
		key: 'settings',
		label: 'الإعدادات',
		icon: <SettingsIcon size={18} />,
		children: [
			{ key: 'general', label: 'إعدادات عامة', icon: <SettingsIcon size={16} /> },
			{ key: 'menus', label: 'إعدادات القوائم', icon: <List size={16} /> },
			{ key: 'payment', label: 'إعدادات الدفع', icon: <CreditCard size={16} /> },
			{ key: 'shipping', label: 'إعدادات الشحن', icon: <Truck size={16} /> },
			{ key: 'currency', label: 'إعدادات العملة', icon: <DollarSign size={16} /> },
			{ key: 'scripts', label: 'إعدادات السكربتات', icon: <Code size={16} /> },
			{ key: 'addons', label: 'إضافات', icon: <Puzzle size={16} /> },
		],
	},
];

function BoyAvatar() {
	return (
		<svg viewBox="0 0 64 64" aria-hidden focusable="false">
			<path d="M9 63c2-12 11-19 23-19s21 7 23 19z" fill="#f1f3f5" />
			<path d="M27 46l5 6 5-6" fill="none" stroke="#c7ced5" strokeWidth="2" />
			<circle cx="32" cy="27" r="11" fill="#e7b68c" />
			<path d="M21 25c0-8 5-13 11-13s11 5 11 13c-2-5-6-8-11-8s-9 3-11 8z" fill="#2a221e" />
			<circle cx="28" cy="28" r="1.4" fill="#2a221e" />
			<circle cx="36" cy="28" r="1.4" fill="#2a221e" />
			<path d="M29 32.5c2 1.8 4 1.8 6 0" fill="none" stroke="#2a221e" strokeWidth="1.4" strokeLinecap="round" />
		</svg>
	);
}

function GirlAvatar() {
	return (
		<svg viewBox="0 0 64 64" aria-hidden focusable="false">
			<path d="M11 63c1-13 9-20 21-20s20 7 21 20z" fill="#f4d5cf" />
			<path d="M18 33c0-12 6-20 14-20s14 8 14 20c0 9-4 14-9 17H27c-5-3-9-8-9-17z" fill="#b9556f" />
			<circle cx="32" cy="28" r="9.6" fill="#eec39c" />
			<path d="M22.3 27c1-7 5-11 9.7-11s8.7 4 9.7 11c-2-4-5.6-6.5-9.7-6.5S24.3 23 22.3 27z" fill="#9d4560" />
			<circle cx="28.5" cy="28.5" r="1.3" fill="#2a221e" />
			<circle cx="35.5" cy="28.5" r="1.3" fill="#2a221e" />
			<path d="M29.5 32.6c1.6 1.5 3.4 1.5 5 0" fill="none" stroke="#2a221e" strokeWidth="1.3" strokeLinecap="round" />
		</svg>
	);
}

const AI_AGENTS: {
	key: string;
	name: string;
	role: string;
	tone: string;
	avatar: 'boy' | 'girl';
	icon: React.ReactNode;
	chips: string[];
	suggestions: string[];
}[] = [
	{
		key: 'fadel',
		name: 'فاضل',
		role: 'المنتجات والمخزون والفئات',
		tone: 'green',
		avatar: 'boy',
		icon: <Package size={18} />,
		chips: ['إضافة المنتجات', 'تحديث الأسعار', 'فحص المخزون'],
		suggestions: ['أضف منتجاً جديداً', 'فحص المنتجات منخفضة المخزون', 'تحديث سعر المنتج', 'اعرض التصنيفات'],
	},
	{
		key: 'hawra',
		name: 'حوراء',
		role: 'إعدادات المتجر والشحن',
		tone: 'orange',
		avatar: 'girl',
		icon: <SettingsIcon size={18} />,
		chips: ['ملف المتجر', 'مناطق الشحن', 'بوابات الدفع'],
		suggestions: ['افتح بيانات المتجر', 'طرق الشحن', 'إعدادات الدفع', 'إعدادات العملة'],
	},
	{
		key: 'ammar',
		name: 'عمار',
		role: 'تصميم المتجر والثيم',
		tone: 'purple',
		avatar: 'boy',
		icon: <Palette size={18} />,
		chips: ['إعدادات الثيم', 'بانر الصفحة الرئيسية', 'الألوان والخطوط'],
		suggestions: ['إعدادات البنرات', 'بنرات المتجر', 'الألوان والخطوط'],
	},
	{
		key: 'mariam',
		name: 'مريم',
		role: 'المبيعات والطلبات والتحليلات',
		tone: 'blue',
		avatar: 'girl',
		icon: <BarChart3 size={18} />,
		chips: ['تقارير المبيعات', 'تتبع الطلبات', 'أكثر المنتجات مبيعاً'],
		suggestions: ['ملخص المبيعات', 'آخر الطلبات', 'أكثر المنتجات مبيعاً'],
	},
];

const CURRENCY_OPTIONS: { code: string; country: string; label: string }[] = [
	{ code: 'BHD', country: 'BH', label: 'دينار بحريني' },
	{ code: 'SAR', country: 'SA', label: 'ريال سعودي' },
	{ code: 'AED', country: 'AE', label: 'درهم إماراتي' },
	{ code: 'KWD', country: 'KW', label: 'دينار كويتي' },
	{ code: 'QAR', country: 'QA', label: 'ريال قطري' },
	{ code: 'OMR', country: 'OM', label: 'ريال عماني' },
	{ code: 'USD', country: 'US', label: 'دولار أمريكي' },
	{ code: 'EGP', country: 'EG', label: 'جنيه مصري' },
	{ code: 'JOD', country: 'JO', label: 'دينار أردني' },
	{ code: 'GBP', country: 'GB', label: 'جنيه إسترليني' },
	{ code: 'EUR', country: 'EU', label: 'يورو' },
	{ code: 'TRY', country: 'TR', label: 'ليرة تركية' },
];

const STORE_MENU: { key: StoreTab; label: string; icon: React.ReactNode; real: boolean }[] = [
	{ key: 'categories', label: 'التصنيفات', icon: <FolderTree size={17} />, real: true },
	{ key: 'products', label: 'المنتجات', icon: <Package size={17} />, real: true },
	{ key: 'inventory', label: 'إدارة المخزون', icon: <Package size={17} />, real: true },
	{ key: 'abandoned', label: 'السلات المتروكة', icon: <ShoppingCart size={17} />, real: true },
];

const NAV: { key: Tab; icon: string; label: string }[] = [
	{ key: 'home', icon: '🏠', label: 'الرئيسية' },
	{ key: 'alerts', icon: '🔔', label: 'التنبيهات' },
	{ key: 'orders', icon: '🧾', label: 'الطلبات' },
	{ key: 'store', icon: '🏬', label: 'إدارة المتجر' },
	{ key: 'reports', icon: '📊', label: 'التقارير' },
	{ key: 'settings', icon: '⚙️', label: 'الإعدادات' },
];
// Kept for reference only; navigation now uses SIDE_MENU.
void NAV;

const STATUS_LABELS: Record<Status, string> = {
	pending: 'بانتظار الدفع',
	paid: 'مدفوع',
	processing: 'قيد التجهيز',
	shipped: 'تم الشحن',
	completed: 'مكتمل',
	failed: 'فشل الدفع',
	cancelled: 'ملغي',
	returned: 'مسترجع',
};

const STATUS_COLORS: Record<Status, string> = {
	pending: '#c08a2e',
	paid: '#1f7a6b',
	processing: '#8a4b63',
	shipped: '#2f5aa8',
	completed: '#2f7d32',
	failed: '#b3261e',
	cancelled: '#8d7b80',
	returned: '#6b4bb5',
};

const TIMELINE_LABELS: Record<Status, string> = {
	pending: 'تم تجهيز الطلب',
	paid: 'تم تجهيز الطلب',
	processing: 'تم تجهيز الطلب',
	shipped: 'تم الشحن',
	completed: 'مكتمل',
	cancelled: 'ملغي',
	returned: 'مسترجع',
	failed: 'فشل الدفع',
};

const PTYPES = [
	{ key: 'all', label: 'الكل' },
	{ key: 'simple', label: 'بسيط' },
	{ key: 'variant', label: 'متغير' },
	{ key: 'digital', label: 'رقمي' },
	{ key: 'bundle', label: 'حزمة' },
] as const;

const SEGMENTS = [
	{ key: 'all', label: 'الكل' },
	{ key: 'processing', label: 'قيد التجهيز' },
	{ key: 'shipped', label: 'تم الشحن' },
	{ key: 'completed', label: 'مكتمل' },
	{ key: 'cancelled', label: 'ملغي' },
] as const;

const FILTERS = ['all', 'pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled', 'returned'] as const;
const EXPENSE_LABELS: Record<ExpenseEntry['category'], string> = {
	ads: 'إعلانات',
	packaging: 'تغليف',
	shipping: 'شحن',
	other: 'أخرى',
};

const COUNTRY_FLAGS: Record<string, { code: string; emoji: string }> = {
	البحرين: { code: 'bh', emoji: '🇧🇭' },
	السعودية: { code: 'sa', emoji: '🇸🇦' },
	الإمارات: { code: 'ae', emoji: '🇦🇪' },
	قطر: { code: 'qa', emoji: '🇶🇦' },
	الكويت: { code: 'kw', emoji: '🇰🇼' },
	عُمان: { code: 'om', emoji: '🇴🇲' },
	الأردن: { code: 'jo', emoji: '🇯🇴' },
	العراق: { code: 'iq', emoji: '🇮🇶' },
};

/** Country flag — a tiny SVG-ish PNG from flagcdn, with a globe for unknown values. */
function Flag({ country }: { country: string }) {
	const meta = COUNTRY_FLAGS[country.trim()];
	if (!meta) {
		return (
			<span className="flag" aria-hidden>
				🌐
			</span>
		);
	}
	return (
		<img
			className="flag-img"
			src={`https://flagcdn.com/w40/${meta.code}.png`}
			srcSet={`https://flagcdn.com/w80/${meta.code}.png 2x`}
			width={22}
			height={15}
			alt={country}
			loading="lazy"
			onError={event => {
				const image = event.currentTarget;
				image.replaceWith(Object.assign(document.createElement('span'), { className: 'flag', textContent: meta.emoji }));
			}}
		/>
	);
}

const money = (cents: number) => `د.ب ${(cents / 1000).toFixed(3)}`;
const priceToFils = (price?: string): number => {
	const value = Number(String(price ?? '').replace(/[^\d.]/g, ''));
	return Number.isFinite(value) && value > 0 ? Math.round(value * 1000) : 0;
};

/** Simple responsive inline SVG line chart for two series. */
function LineChart({ points }: { points: MonthPoint[] }) {
	const w = 640;
	const h = 220;
	const pad = 34;
	const max = Math.max(1, ...points.map(p => Math.max(p.sales, p.profit)));
	const step = points.length > 1 ? (w - pad * 2) / (points.length - 1) : 0;
	const at = (index: number, value: number) => ({
		x: pad + index * step,
		y: h - pad - (value / max) * (h - pad * 2),
	});
	const path = (key: 'sales' | 'profit') =>
		points.map((point, index) => `${index === 0 ? 'M' : 'L'}${at(index, point[key]).x},${at(index, point[key]).y}`).join(' ');

	return (
		<svg viewBox={`0 0 ${w} ${h}`} className="dash-chart" role="img" aria-label="حركة المبيعات وصافي الأرباح">
			{[0, 0.25, 0.5, 0.75, 1].map(ratio => (
				<line key={ratio} x1={pad} x2={w - pad} y1={h - pad - ratio * (h - pad * 2)} y2={h - pad - ratio * (h - pad * 2)} stroke="#efe4da" strokeWidth="1" />
			))}
			<path d={path('sales')} fill="none" stroke="#2b3a5b" strokeWidth="3" strokeLinecap="round" />
			<path d={path('profit')} fill="none" stroke="#c8a24a" strokeWidth="3" strokeLinecap="round" />
			{points.map((point, index) => (
				<g key={point.key}>
					<circle cx={at(index, point.sales).x} cy={at(index, point.sales).y} r="4" fill="#2b3a5b" />
					<circle cx={at(index, point.profit).x} cy={at(index, point.profit).y} r="4" fill="#c8a24a" />
					<text x={at(index, 0).x} y={h - 10} textAnchor="middle" fontSize="12" fill="#8d7b80">
						{point.label}
					</text>
				</g>
			))}
		</svg>
	);
}

export default function AdminPage() {
	const [password, setPassword] = useState('');
	const [authed, setAuthed] = useState<boolean | null>(null);
	const [tab, setTab] = useState<Tab>('home');
	const [orders, setOrders] = useState<AdminOrder[]>([]);
	const [stats, setStats] = useState<Stats | null>(null);
	const [admin, setAdmin] = useState<AdminData | null>(null);
	const [alerts, setAlerts] = useState<Alert[]>([]);
	const [alertCounts, setAlertCounts] = useState<AlertCounts | null>(null);
	const [products, setProducts] = useState<Product[]>([]);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [dark, setDark] = useState(true);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState<'all' | Status>('all');
	const [countryFilter, setCountryFilter] = useState('all');
	const [range, setRange] = useState<30 | 7 | 90>(30);
	const [openOrder, setOpenOrder] = useState<number | null>(null);
	const [viewOrder, setViewOrder] = useState<number | null>(null);
	const [lightbox, setLightbox] = useState<string | null>(null);
	const [receipt, setReceipt] = useState<{ title: string; body: string } | null>(null);
	const [trackingDraft, setTrackingDraft] = useState<Record<number, string>>({});
	const [costDraft, setCostDraft] = useState<Record<string, string>>({});
	const [expense, setExpense] = useState({ label: '', amount: '', category: 'ads' as ExpenseEntry['category'] });
	const [settings, setSettings] = useState({
		paymentFeePercent: '2.75',
		lowStockThreshold: '3',
		payoutsTotal: '0',
		metaPixelId: '',
		googleAnalyticsId: '',
		clarityId: '',
		bhProcessingHours: '24',
		intlProcessingHours: '48',
		bhShippingHours: '72',
		intlShippingHours: '240',
		staleHours: '48',
		alertNew: true,
		alertLate: true,
		alertReady: true,
		alertStale: true,
		alertMode: 'both' as 'banner' | 'badge' | 'both',
	});
	const [toast, setToast] = useState('');
	const [loyaltyTab, setLoyaltyTab] = useState<LoyaltyTab>('settings');
	const [loyalty, setLoyalty] = useState({
		enabled: false,
		pointsPerCurrency: '1.0000',
		pointValue: '0.010000',
		signupBonus: '0',
		referralHoldHours: '24',
		minOrderForPoints: '',
		minRedeemPoints: '0',
		maxPointsPerOrder: '',
		expiryDays: '',
		autoRedeem: false,
	});
	const [loyaltyDirty, setLoyaltyDirty] = useState(false);
	const [payCfg, setPayCfg] = useState({ payByLink: false, thirdPartyPay: false, cod: false, tapEnabled: true, tapPublicKey: '', tapSecretKey: '' });
	const [tapSheet, setTapSheet] = useState(false);
	const [showTapSecret, setShowTapSecret] = useState(false);
	const [currAdd, setCurrAdd] = useState(false);
	const [currDraft, setCurrDraft] = useState({ code: '', rate: '' });
	const [aiCfg, setAiCfg] = useState({ enabled: false, token: '' });
	const [aiAgentKey, setAiAgentKey] = useState<string | null>(null);
	const [aiMessages, setAiMessages] = useState<{ role: 'user' | 'agent'; text: string; items?: string[] }[]>([]);
	const [aiInput, setAiInput] = useState('');
	const [aiBusy, setAiBusy] = useState(false);
	const aiAbortRef = useRef<AbortController | null>(null);
	const [invRows, setInvRows] = useState<{ productId: string; title: string; image: string; variantId: string; sku: string; variantCount: number; tracked: boolean; qty: number }[]>([]);
	const [invBusy, setInvBusy] = useState(false);
	const [invLoaded, setInvLoaded] = useState(false);
	const invFirstLoad = useRef(false);
	const [invQuery, setInvQuery] = useState('');
	const [contentTab, setContentTab] = useState<'list' | 'editor'>('list');
	const [pageEditId, setPageEditId] = useState<string | null>(null);
	const [pageLang, setPageLang] = useState<'ar' | 'en'>('ar');
	const [pageView, setPageView] = useState<'content' | 'seo'>('content');
	const [pageDraft, setPageDraft] = useState<{ title: string; slug: string; type: string; body: string; bodyEn: string; published: boolean; inFooter: boolean; seoTitle: string; seoDescription: string } | null>(null);
	const [pageQuery, setPageQuery] = useState('');
	const [pageSize, setPageSize] = useState(15);
	const [catTabView, setCatTabView] = useState<'all' | 'main'>('all');
	const [catFilterQuery, setCatFilterQuery] = useState('');
	const [catStatusView, setCatStatusView] = useState<'all' | 'active' | 'inactive'>('all');
	const [catSize, setCatSize] = useState(15);
	const [catExpand, setCatExpand] = useState<Record<string, boolean>>({});
	const [catEditId, setCatEditId] = useState<string | null>(null);
	const [catLang, setCatLang] = useState<'ar' | 'en'>('ar');
	const [catSection, setCatSection] = useState<'details' | 'class' | 'children'>('details');
	const [catForm, setCatForm] = useState<{ name: string; nameEn: string; description: string; descriptionEn: string; image: string; active: boolean; parentId: string | null } | null>(null);
	const [invStatus, setInvStatus] = useState<'all' | 'low' | 'out'>('all');
	const [invType, setInvType] = useState<'all' | 'simple' | 'variable'>('all');
	const [invDraft, setInvDraft] = useState<Record<string, string>>({});
	const [shipCfg, setShipCfg] = useState({
		flow: 'single' as 'single' | 'steps' | 'pickup',
		localCarrier: { enabled: true, name: '', phone: '', fee: '2', days: '1-3 أيام عمل', note: '', apiEnabled: false, apiUrl: '', apiKey: '', apiAccount: '' },
		countries: [] as { name: string; cities: string[] }[],
		giftOrders: true,
		giftCards: false,
		collectAddressLater: true,
		guestCheckout: true,
		phoneRequired: true,
		orderNotes: true,
		couponField: true,
	});
	const [currCfg, setCurrCfg] = useState<{ code: string; country: string; active: boolean; rate: string; isDefault: boolean }[]>([]);
	const [menusCfg, setMenusCfg] = useState<{ id: string; name: string; location: 'header' | 'footer'; active: boolean; items: { id: string; label: string; href: string }[] }[]>([]);
	const [genTab, setGenTab] = useState<'store' | 'invoices' | 'languages' | 'inventory' | 'whatsapp' | 'storeinfo' | 'brand'>('store');
	const [storeLang, setStoreLang] = useState<'ar' | 'en'>('ar');
	const [genCfg, setGenCfg] = useState({
		maintenance: false,
		weightUnit: 'kg' as 'kg' | 'g',
		dimensionUnit: 'cm' as 'cm' | 'mm' | 'in',
		timezone: 'GMT+3' as 'GMT+3' | 'GMT+4' | 'GMT+2' | 'GMT+0',
		invoiceFont: 'normal' as 'normal' | 'bold',
		invoiceSize: 'normal' as 'normal' | 'large' | 'xlarge',
		showSku: true,
		thankYouEn: '',
		thankYouAr: '',
		defaultLang: 'ar' as 'ar' | 'en',
		showEnglish: true,
		showLangSwitcher: true,
		merchantAlert: '2',
		customerAlert: '3',
		maxSuggestions: '4',
		productSort: 'latest' as 'latest' | 'best' | 'price-asc',
		pagination: true,
		waEnabled: false,
		waNumber: '',
		waPosition: 'bottom-right' as 'bottom-right' | 'bottom-left',
		waWelcome: 'Hello! I have a question about your products.',
		storeColor: '#000000',
		storePhone: '+973 39342005',
		storeEmail: 'makhaweeraleen@gmail.com',
		storeName: 'مخاوير العين',
		storeAddress: 'طريق 000، مدينة 000',
		storeTagline: 'حيث تلتقي الأصالة بالجمال',
		storeDescription: 'قصة مخاوير العين: حيث يلتقي التراث الأصيل بالأناقة العصرية\nمن قلب البحرين إلى أناقتكِ الراقية\nفي مخاوير العين، نؤمن بأن كل قطعة ملابس هي أكثر من مجرد قماش؛ إنها انعكاس لروح المرأة، ومرآة لتراثها الغني، وحلمٌ بأنوثة لا تعرف حدوداً. انطلاقاً من هذا الإيمان، وُلدت علامتنا التجارية، لتكون جسراً يربط بين عراقة التقاليد الإماراتية الأصيلة وبين لمسة الإبداع البحريني التي تتسم بالشغف والحرفية العالية.',
		crNumber: '',
		storeNameEn: '',
		storeAddressEn: '',
		storeTaglineEn: '',
		storeDescriptionEn: '',
		brandLogo: '',
		brandColor: '#000000',
		favicon: '/admin-icon.png',
	});
	const [menuEditId, setMenuEditId] = useState<string | null>(null);
	const [menuItemDraft, setMenuItemDraft] = useState<{ label: string; href: string } | null>(null);
	const [couponView, setCouponView] = useState<'list' | 'new'>('list');
	const [marketingTab, setMarketingTab] = useState<'coupons' | 'banners' | 'offers' | 'stock-alerts' | 'ig-bot'>('coupons');
	const [bannersCfg, setBannersCfg] = useState<{ id: string; name: string; transition: 'fade' | 'slide' | 'zoom'; overlayColor: string; active: boolean; slides: BannerSlide[] }[]>([]);
	const [bannerEditId, setBannerEditId] = useState<string | null>(null);
	const [bannerSettingsOpen, setBannerSettingsOpen] = useState(false);
	const [bannerSlideDraft, setBannerSlideDraft] = useState<{
		image: string;
		imageMedium: string;
		imageSmall: string;
		title: string;
		subtitle: string;
		cta: string;
		link: string;
		duration: string;
		active: boolean;
	} | null>(null);
	const [bannerSlideEditIndex, setBannerSlideEditIndex] = useState<number | null>(null);
	const [bannerSlideStep, setBannerSlideStep] = useState(1);
	const [stockAlertOpen, setStockAlertOpen] = useState<string | null>(null);
	const [igCfg, setIgCfg] = useState({
		enabled: false,
		igUserId: '',
		pageToken: '',
		appSecret: '',
		verifyToken: 'makhawir_ig_verify_2026',
		greeting: 'أهلاً وسهلاً فيج بمخاوير العين 🤍 كيف أقدر أساعدج؟',
		fallback: 'شكراً لرسالتج 🤍 فريق مخاوير العين بيرد عليج في أقرب وقت.',
		handoff: '',
		aiEnabled: true,
		knowledge: 'متجر مخاوير العين — ملابس وعباوات ومخاوير نسائية فاخرة في البحرين. الشحن داخل البحرين 2.000 د.ب ويوصل خلال 1-3 أيام عمل. الدفع إلكتروني آمن عبر الإنترنت.',
	});
	const [salesQuery, setSalesQuery] = useState('');
	const [salesStatus, setSalesStatus] = useState('all');
	const [salesFrom, setSalesFrom] = useState('');
	const [salesTo, setSalesTo] = useState('');
	const [couponDraft, setCouponDraft] = useState({
		code: '',
		kind: 'percent' as 'percent' | 'fixed',
		value: '',
		minOrder: '',
		maxUses: '',
		maxPerCustomer: '',
		startsAt: '',
		endsAt: '',
		categories: [] as string[],
		categoryQuery: '',
		includeSubcategories: true,
		stacksWithProductDiscounts: false,
		stacksWithSale: false,
		discountedBehavior: 'reject' as 'reject' | 'allow',
		enabled: true,
	});
	const [catView, setCatView] = useState<'all' | 'root'>('all');
	const [catQuery, setCatQuery] = useState('');
	const [catStatus, setCatStatus] = useState<'all' | 'active' | 'inactive'>('all');
	const [catMenu, setCatMenu] = useState<string | null>(null);
	const [catAdding, setCatAdding] = useState(false);
	const [dragCat, setDragCat] = useState<string | null>(null);
	const catSeeded = useRef(false);
	const [editing, setEditing] = useState<string | null>(null);
	const [metaDraft, setMetaDraft] = useState({
		name: '',
		description: '',
		status: 'published' as 'published' | 'draft',
		price: '',
		cost: '',
		weight: '',
		categoryId: '',
		categoryIds: [] as string[],
		featured: false,
		draft: false,
		images: [] as string[],
	});
	const [pSearch, setPSearch] = useState('');
	const [pTab, setPTab] = useState<'all' | 'draft' | 'featured' | 'out'>('all');
	const [pSort, setPSort] = useState<'new' | 'price-asc' | 'price-desc' | 'name'>('new');
	const [pView, setPView] = useState<'grid' | 'list'>('list');
	const [pType, setPType] = useState<'all' | 'simple' | 'variant' | 'digital' | 'bundle'>('all');
	const [pCategory, setPCategory] = useState('all');
	const [pPublish, setPPublish] = useState<'all' | 'published' | 'draft'>('all');
	const [pStock, setPStock] = useState<'all' | 'in' | 'low' | 'out'>('all');
	const importInput = useRef<HTMLInputElement>(null);
	const [storeTab, setStoreTab] = useState<StoreTab>('products');
	const [settingsTab, setSettingsTab] = useState<SettingsTab>('general');
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [installEvent, setInstallEvent] = useState<{ prompt: () => void } | null>(null);
	const [groupOpen, setGroupOpen] = useState<string | null>(null);
	const [storeOpen, setStoreOpen] = useState(true);
	const [storeEdit, setStoreEdit] = useState<{ id: string; name: string; description: string; status: 'published' | 'draft' } | null>(null);
	const [wizard, setWizard] = useState<Partial<WizardInitial> | null>(null);
	const [newProduct, setNewProduct] = useState({ name: '', price: '', description: '', stock: '', status: 'draft' as 'published' | 'draft', category: '' });
	const [catDraft, setCatDraft] = useState('');
	const [catRename, setCatRename] = useState<{ id: string; name: string } | null>(null);
	const [catAssignFor, setCatAssignFor] = useState<string | null>(null);
	const [selected, setSelected] = useState<string[]>([]);

	const toggleSelected = (productId: string) =>
		setSelected(current => (current.includes(productId) ? current.filter(id => id !== productId) : [...current, productId]));

	const bulkSetStatus = async (status: 'published' | 'draft') => {
		if (selected.length === 0) return;
		setBusy(true);
		for (const productId of selected) {
			await post({ action: 'store-product', productId, patch: { status } });
			await post({ action: 'product-meta', productId, meta: { draft: status === 'draft' } });
		}
		setBusy(false);
		flash(`تم تحديث ${selected.length} منتج في المتجر ✓`);
		setSelected([]);
		await load();
	};

	const bulkDelete = async () => {
		if (selected.length === 0) return;
		if (!window.confirm(`حذف ${selected.length} منتج من المتجر؟ ما يمكن التراجع.`)) return;
		setBusy(true);
		for (const productId of selected) {
			await post({ action: 'store-delete', productId });
		}
		setBusy(false);
		flash('تم حذف المنتجات المحددة من المتجر ✓');
		setSelected([]);
		await load();
	};

	const load = useCallback(async () => {
		const response = await fetch('/api/admin');
		if (response.status === 401) {
			setAuthed(false);
			return;
		}
		const data = (await response.json()) as { orders: AdminOrder[]; stats: Stats; admin: AdminData; alerts: Alert[]; alertCounts: AlertCounts };
		setOrders(data.orders ?? []);
		setStats(data.stats ?? null);
		setAdmin(data.admin ?? null);
		setAlerts(data.alerts ?? []);
		setAlertCounts(data.alertCounts ?? null);
		setAuthed(true);
		if (data.admin?.settings?.igBot) setIgCfg(prev => ({ ...prev, ...data.admin!.settings.igBot }));
		void syncStock();

		const s = data.admin?.settings;
		if (s) {
			setSettings({
				paymentFeePercent: String(s.paymentFeePercent ?? 2.75),
				lowStockThreshold: String(s.lowStockThreshold ?? 3),
				payoutsTotal: String((s.payoutsTotal ?? 0) / 1000),
				metaPixelId: s.metaPixelId ?? '',
				googleAnalyticsId: s.googleAnalyticsId ?? '',
				clarityId: s.clarityId ?? '',
				bhProcessingHours: String(s.stages?.bhProcessingHours ?? 24),
				intlProcessingHours: String(s.stages?.intlProcessingHours ?? 48),
				bhShippingHours: String(s.stages?.bhShippingHours ?? 72),
				intlShippingHours: String(s.stages?.intlShippingHours ?? 240),
				staleHours: String(s.stages?.staleHours ?? 48),
				alertNew: s.alerts?.newOrders ?? true,
				alertLate: s.alerts?.late ?? true,
				alertReady: s.alerts?.readyToShip ?? true,
				alertStale: s.alerts?.stale ?? true,
				alertMode: s.alerts?.mode ?? 'both',
			});
		}
		const loy = data.admin?.settings.loyalty;
		if (loy) {
			setLoyalty({
				enabled: Boolean(loy.enabled),
				pointsPerCurrency: Number(loy.pointsPerCurrency ?? 1).toFixed(4),
				pointValue: Number(loy.pointValue ?? 0.01).toFixed(6),
				signupBonus: String(loy.signupBonus ?? 0),
				referralHoldHours: String(loy.referralHoldHours ?? 24),
				minOrderForPoints: loy.minOrderForPoints == null ? '' : String(loy.minOrderForPoints),
				minRedeemPoints: String(loy.minRedeemPoints ?? 0),
				maxPointsPerOrder: loy.maxPointsPerOrder == null ? '' : String(loy.maxPointsPerOrder),
				expiryDays: loy.expiryDays == null ? '' : String(loy.expiryDays),
				autoRedeem: Boolean(loy.autoRedeem),
			});
			setLoyaltyDirty(false);
		}
		const pay = data.admin?.settings.payment;
		if (pay) setPayCfg({ payByLink: Boolean(pay.payByLink), thirdPartyPay: Boolean(pay.thirdPartyPay), cod: Boolean(pay.cod), tapEnabled: pay.tapEnabled !== false, tapPublicKey: pay.tapPublicKey ?? '', tapSecretKey: pay.tapSecretKey ?? '' });
		const ship = data.admin?.settings.shipping;
		if (ship) {
			setShipCfg({
				flow: ship.flow ?? 'single',
				localCarrier: {
					enabled: ship.localCarrier?.enabled !== false,
					name: ship.localCarrier?.name ?? '',
					phone: ship.localCarrier?.phone ?? '',
					fee: String(ship.localCarrier?.fee ?? 2),
					days: ship.localCarrier?.days ?? '1-3 أيام عمل',
					note: ship.localCarrier?.note ?? '',
					apiEnabled: ship.localCarrier?.apiEnabled === true,
					apiUrl: ship.localCarrier?.apiUrl ?? '',
					apiKey: ship.localCarrier?.apiKey ?? '',
					apiAccount: ship.localCarrier?.apiAccount ?? '',
				},
				countries: Array.isArray(ship.countries) ? ship.countries : [],
				giftOrders: ship.giftOrders !== false,
				giftCards: Boolean(ship.giftCards),
				collectAddressLater: ship.collectAddressLater !== false,
				guestCheckout: ship.guestCheckout !== false,
				phoneRequired: ship.phoneRequired !== false,
				orderNotes: ship.orderNotes !== false,
				couponField: ship.couponField !== false,
			});
		}
		const currencies = data.admin?.settings.currencies;
		if (Array.isArray(currencies)) setCurrCfg(currencies.map(item => ({ ...item, rate: String(item.rate) })));
		const menus = data.admin?.settings.menus;
		if (Array.isArray(menus)) setMenusCfg(menus);
		const ai = data.admin?.settings.ai;
		if (ai) setAiCfg({ enabled: Boolean(ai.enabled), token: ai.token ?? '' });
		const banners = data.admin?.settings.banners;
		if (Array.isArray(banners)) setBannersCfg(banners);
		const gc = data.admin?.settings.generalCfg;
		if (gc) setGenCfg(prev => ({ ...prev, ...gc }));
	}, []);

	useEffect(() => {
		void load();
	}, [load]);

	useEffect(() => {
		// First run on an empty dashboard: fill the categories page with the store's own categories.
		if (!admin || admin.categories.length > 0 || catSeeded.current) return;
		catSeeded.current = true;
		void fetch('/api/admin', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ action: 'category-seed' }),
		}).then(() => load());
	}, [admin, load]);

	useEffect(() => {
		const timer = window.setInterval(() => void load(), 60000);
		return () => window.clearInterval(timer);
	}, [load]);

	useEffect(() => {
		// Register the dashboard service worker so /admin can be installed as an app.
		if ('serviceWorker' in navigator) {
			void navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' }).catch(() => undefined);
		}
		const onPrompt = (event: Event) => {
			event.preventDefault();
			setInstallEvent({ prompt: () => (event as unknown as { prompt: () => void }).prompt() });
		};
		window.addEventListener('beforeinstallprompt', onPrompt);
		return () => window.removeEventListener('beforeinstallprompt', onPrompt);
	}, []);

	useEffect(() => {
		// Always open on analytics; sections are reached from the sidebar.
		setTab('home');
	}, []);

	useEffect(() => {
		if (products.length > 0) return;
		void fetch('/api/availability')
			.then(r => (r.ok ? r.json() : null))
			.then((raw: unknown) => {
				const list = Array.isArray(raw) ? raw : ((raw as { products?: unknown } | null)?.products ?? []);
				if (Array.isArray(list)) {
					setProducts(
						list
							.filter((row): row is Product => Boolean(row) && typeof (row as Product).id === 'string')
							.map(row => ({ id: row.id, title: row.title, price: row.price, stockCount: row.stockCount ?? null, image: row.image ?? null, urlHandle: (row as { urlHandle?: string }).urlHandle })),
					);
				}
			})
			.then(() => syncStock())
			.catch(() => undefined);
	}, [products.length]);

	const flash = (message: string) => {
		setToast(message);
		window.setTimeout(() => setToast(''), 2200);
	};

	const post = async (body: Record<string, unknown>) => {
		setBusy(true);
		const response = await fetch('/api/admin', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body),
		});
		setBusy(false);
		return response;
	};

	const syncStock = async () => {
		try {
			const response = await fetch('/api/admin', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'stock-map' }),
			});
			const data = (await response.json()) as { ok?: boolean; map?: Record<string, number> };
			if (data.ok && data.map) {
				const map = data.map;
				setProducts(list => list.map(product => ({ ...product, stockCount: map[product.id] ?? product.stockCount })));
			}
		} catch {
			/* ignore */
		}
	};

	const changeLoyalty = (patch: Partial<typeof loyalty>) => {
		setLoyalty(current => ({ ...current, ...patch }));
		setLoyaltyDirty(true);
	};

	const saveLoyalty = async () => {
		const optionalNumber = (value: string): number | null => {
			if (value.trim() === '') return null;
			const parsed = Number(value);
			return Number.isFinite(parsed) ? parsed : null;
		};
		await post({
			action: 'settings',
			settings: {
				loyalty: {
					enabled: loyalty.enabled,
					pointsPerCurrency: Number(loyalty.pointsPerCurrency) || 0,
					pointValue: Number(loyalty.pointValue) || 0,
					signupBonus: Number(loyalty.signupBonus) || 0,
					referralHoldHours: Number(loyalty.referralHoldHours) || 0,
					minOrderForPoints: optionalNumber(loyalty.minOrderForPoints),
					minRedeemPoints: Number(loyalty.minRedeemPoints) || 0,
					maxPointsPerOrder: optionalNumber(loyalty.maxPointsPerOrder),
					expiryDays: optionalNumber(loyalty.expiryDays),
					autoRedeem: loyalty.autoRedeem,
				},
			},
		});
		setLoyaltyDirty(false);
		flash('تم حفظ إعدادات الولاء');
		await load();
	};

	const resetCouponDraft = () => {
		setCouponDraft({
			code: '',
			kind: 'percent',
			value: '',
			minOrder: '',
			maxUses: '',
			maxPerCustomer: '',
			startsAt: '',
			endsAt: '',
			categories: [],
			categoryQuery: '',
			includeSubcategories: true,
			stacksWithProductDiscounts: false,
			stacksWithSale: false,
			discountedBehavior: 'reject',
			enabled: true,
		});
	};

	const saveCoupon = async () => {
		const optional = (value: string): number | null => {
			if (value.trim() === '') return null;
			const parsed = Number(value);
			return Number.isFinite(parsed) ? parsed : null;
		};
		if (!couponDraft.code.trim() || !couponDraft.value.trim()) {
			flash('رمز الكوبون وقيمة الخصم مطلوبان');
			return;
		}
		await post({
			action: 'coupon-add',
			coupon: {
				code: couponDraft.code.trim().toUpperCase(),
				kind: couponDraft.kind,
				value: Number(couponDraft.value) || 0,
				enabled: couponDraft.enabled,
				minOrder: optional(couponDraft.minOrder),
				maxUses: optional(couponDraft.maxUses),
				maxPerCustomer: optional(couponDraft.maxPerCustomer),
				startsAt: couponDraft.startsAt || null,
				endsAt: couponDraft.endsAt || null,
				categories: couponDraft.categories,
				includeSubcategories: couponDraft.includeSubcategories,
				stacksWithProductDiscounts: couponDraft.stacksWithProductDiscounts,
				stacksWithSale: couponDraft.stacksWithSale,
				discountedBehavior: couponDraft.discountedBehavior,
			},
		});
		resetCouponDraft();
		setCouponView('list');
		flash('تم إنشاء الكوبون ✓');
		await load();
	};

	const executeAiAction = async (action: Record<string, unknown>): Promise<string> => {
		if (!aiCfg.enabled || !aiCfg.token) return 'ربط الذكاء الاصطناعي غير مفعّل.';
		try {
			const response = await fetch('/api/ai', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ token: aiCfg.token, ...action }),
			});
			const result = (await response.json()) as {
				ok?: boolean;
				id?: string;
				error?: string;
				summary?: string;
				items?: Record<string, unknown>[];
			};
			if (!result.ok) {
				const reason = String(result.error ?? '');
				if (reason.includes('429')) return 'خدمة المتجر مشغولة مؤقتاً (تم تجاوز حد الطلبات). انتظر دقيقة وجرّب مرة ثانية.';
				return `تعذّر التنفيذ: ${reason || 'خطأ'}`;
			}
			if (typeof result.summary === 'string' && result.summary.trim()) return result.summary;
			if (action.action === 'low-stock') {
				const low = (result.items ?? []) as { title?: string; stock?: number }[];
				const total = Number((result as { total?: number }).total ?? 0);
				const tracked = Number((result as { tracked?: number }).tracked ?? 0);
				if (low.length) {
					return `منتجات مخزونها منخفض (3 أو أقل) من أصل ${total} منتج:\n${low.map(item => `${String(item.title ?? 'منتج')} — الكمية: ${Number(item.stock) || 0}`).join('\n')}`;
				}
				if (tracked === 0) return `المتجر فيه ${total} منتج، لكن تتبّع المخزون غير مفعّل على المنتجات فما فيه كميات مسجّلة. فعّل «تتبع المخزون» للمنتج من لوحة المنتجات.`;
				return `كل المنتجات المتتبَّعة (${tracked}) مخزونها جيد ✓`;
			}
			if (action.action === 'product-list' && Array.isArray(result.items)) {
				const quantityOf = (product: Record<string, unknown>) =>
					Number(product.inventory_quantity ?? product.stock ?? product.quantity ?? 0) || 0;
				const names = result.items.slice(0, 12).map(product => String(product.title ?? product.name ?? 'منتج'));
				return `عدد المنتجات في المتجر: ${result.items.length}\n${names.join('\n')}`;
			}
			return result.id ? `تم التنفيذ ✓ (معرّف المنتج: ${result.id})` : 'تم التنفيذ ✓';
		} catch {
			return 'تعذّر الاتصال بالمتجر.';
		}
	};

	const stopAi = () => {
		aiAbortRef.current?.abort();
		aiAbortRef.current = null;
		setAiBusy(false);
	};

	const sendAi = async (text: string) => {
		const clean = text.trim();
		if (!clean || !aiAgentKey) return;
		aiAbortRef.current?.abort();
		const controller = new AbortController();
		aiAbortRef.current = controller;
		const timeout = window.setTimeout(() => controller.abort(), 60000);
		const key = aiAgentKey;
		const history = [...aiMessages, { role: 'user' as const, text: clean }];
		setAiMessages(history);
		setAiInput('');
		if (!aiCfg.enabled || !aiCfg.token) {
			setAiMessages(list => [...list, { role: 'agent', text: 'ربط الذكاء الاصطناعي غير مفعّل حالياً.' }]);
			return;
		}
		setAiBusy(true);
		try {
			const response = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					token: aiCfg.token,
					agent: key,
					messages: history.map(message => ({
						role: message.role === 'user' ? 'user' : 'assistant',
						content: message.text,
					})),
				}),
				signal: controller.signal,
			});
			const payload = (await response.json()) as { ok?: boolean; reply?: string; error?: string };
			if (!payload.ok || !payload.reply) {
				setAiMessages(list => [...list, { role: 'agent', text: `تعذّر الحصول على الرد: ${payload.error ?? 'خطأ'}` }]);
				return;
			}
			const actionMatch = payload.reply.match(/```action\s*([\s\S]*?)```/);
			const visible = payload.reply.replace(/```action[\s\S]*?```/, '').trim();
			setAiMessages(list => [...list, { role: 'agent', text: visible || '...' }]);
			if (actionMatch) {
				try {
					const action = JSON.parse(actionMatch[1]) as Record<string, unknown>;
					const result = await executeAiAction(action);
					setAiMessages(list => [...list, { role: 'agent', text: result }]);
				} catch {
					/* ignore malformed action */
				}
			}
		} catch (error) {
			const aborted = error instanceof Error && error.name === 'AbortError';
			setAiMessages(list => [
				...list,
				{ role: 'agent', text: aborted ? 'تم إيقاف الطلب. جرب مرة ثانية.' : 'تعذّر الاتصال بخدمة الذكاء الاصطناعي.' },
			]);
		} finally {
			window.clearTimeout(timeout);
			if (aiAbortRef.current === controller) aiAbortRef.current = null;
			setAiBusy(false);
		}
	};

	useEffect(() => {
		if (tab === 'store' && storeTab === 'new' && !wizard) setWizard({});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tab, storeTab]);

	useEffect(() => {
		if (tab === 'store' && storeTab === 'inventory' && !invFirstLoad.current) {
			invFirstLoad.current = true;
			void loadInventory();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tab, storeTab]);

	useEffect(() => {
		if (tab === 'content' && admin && (admin.pages ?? []).length === 0) {
			void post({ action: 'page-seed' }).then(() => load());
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tab, admin?.pages?.length]);

	const openPageEditor = (pageId: string | null) => {
		const existing = pageId ? (admin?.pages ?? []).find(page => page.id === pageId) : null;
		setPageEditId(pageId);
		setPageLang('ar');
		setPageView('content');
		setPageDraft(
			existing
				? {
						title: existing.title,
						slug: existing.slug,
						type: existing.type,
						body: existing.body,
						bodyEn: existing.bodyEn,
						published: existing.published,
						inFooter: existing.inFooter,
						seoTitle: existing.seoTitle,
						seoDescription: existing.seoDescription,
					}
				: { title: '', slug: '', type: 'general', body: '', bodyEn: '', published: false, inFooter: false, seoTitle: '', seoDescription: '' },
		);
		setContentTab('editor');
	};

	const savePageDraft = async () => {
		if (!pageDraft) return;
		const payload = {
			...pageDraft,
			slug: (pageDraft.slug || pageDraft.title).trim().replace(/\s+/g, '-'),
			...(pageEditId ? { id: pageEditId } : {}),
		};
		await post({ action: 'page-save', contentPage: payload });
		flash('تم حفظ الصفحة ✓');
		await load();
		setContentTab('list');
		setPageEditId(null);
	};

	const openCategoryEditor = (categoryId: string | null) => {
		const existing = categoryId ? (admin?.categories ?? []).find(category => category.id === categoryId) : null;
		setCatEditId(categoryId);
		setCatLang('ar');
		setCatSection('details');
		setCatForm(
			existing
				? {
						name: existing.name,
						nameEn: existing.nameEn ?? '',
						description: existing.description ?? '',
						descriptionEn: existing.descriptionEn ?? '',
						image: existing.image ?? '',
						active: existing.active !== false,
						parentId: existing.parentId ?? null,
					}
				: { name: '', nameEn: '', description: '', descriptionEn: '', image: '', active: true, parentId: null },
		);
	};

	const saveCategoryDraft = async () => {
		if (!catForm || !catForm.name.trim()) {
			flash('اكتب اسم الفئة أولاً');
			return;
		}
		const patch = {
			name: catForm.name.trim(),
			nameEn: catForm.nameEn.trim(),
			description: catForm.description.trim(),
			descriptionEn: catForm.descriptionEn.trim(),
			image: catForm.image,
			active: catForm.active,
			parentId: catForm.parentId,
		};
		await post({ action: 'category-save', ...(catEditId ? { categoryId: catEditId } : {}), name: patch.name, parentId: patch.parentId, patch });
		flash('تم حفظ الفئة ✓');
		await load();
		setCatEditId(null);
	};

	const uploadCategoryImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) return;
		const form = new FormData();
		form.append('file', file);
		try {
			const response = await fetch('/api/upload', { method: 'POST', body: form });
			const result = (await response.json()) as { ok?: boolean; url?: string };
			if (result.ok && result.url) setCatForm(current => (current ? { ...current, image: result.url as string } : current));
			else flash('تعذّر رفع الصورة');
		} catch {
			flash('تعذّر رفع الصورة');
		}
	};

	const loadInventory = async () => {
		setInvBusy(true);
		try {
			const response = await post({ action: 'inventory-list' });
			const payload = (await response.json()) as { ok?: boolean; rows?: typeof invRows };
			if (payload.ok && Array.isArray(payload.rows)) {
				setInvRows(payload.rows);
				setInvDraft({});
				setInvLoaded(true);
			} else {
				flash('تعذّر جلب المخزون من المتجر، جرّب بعد قليل');
			}
		} catch {
			flash('تعذّر جلب المخزون');
		} finally {
			setInvBusy(false);
		}
	};

	const saveInventoryRow = async (row: { productId: string; variantId: string; qty: number }) => {
		const raw = invDraft[row.productId];
		if (raw === undefined) return;
		const quantity = Math.max(0, Math.round(Number(raw) || 0));
		setInvDraft(current => {
			const next = { ...current };
			delete next[row.productId];
			return next;
		});
		if (quantity === row.qty) return;
		setInvRows(list => list.map(item => (item.productId === row.productId ? { ...item, qty: quantity, tracked: true } : item)));
		const response = await post({ action: 'inventory-update', productId: row.productId, variantId: row.variantId, quantity });
		const payload = (await response.json()) as { ok?: boolean; error?: string; notified?: number; notifyError?: string };
		if (payload.ok) {
			flash(payload.notified ? `تم تحديث الكمية ✓ وأُرسل ${payload.notified} إشعار توفر` : 'تم تحديث الكمية ✓');
			if (payload.notifyError) flash(`تعذّر إرسال الإشعار: ${String(payload.notifyError).slice(0, 60)}`);
		}
		else {
			flash(String(payload.error ?? '').includes('429') ? 'خدمة المتجر مشغولة مؤقتاً، جرّب بعد دقيقة' : 'تعذّر تحديث الكمية');
			setInvRows(list => list.map(item => (item.productId === row.productId ? { ...item, qty: row.qty } : item)));
		}
	};

	const uploadBannerImage = async (event: React.ChangeEvent<HTMLInputElement>, field: 'image' | 'imageMedium' | 'imageSmall') => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (!file) return;
		const form = new FormData();
		form.append('file', file);
		try {
			const response = await fetch('/api/upload', { method: 'POST', body: form });
			const result = (await response.json()) as { ok?: boolean; url?: string };
			if (result.ok && result.url) {
				setBannerSlideDraft(draft => (draft ? { ...draft, [field]: result.url as string } : draft));
				flash('تم رفع الصورة ✓');
			} else {
				flash('تعذّر رفع الصورة');
			}
		} catch {
			flash('تعذّر رفع الصورة');
		}
	};

	const openSlideWizard = (index: number | null) => {
		setBannerSlideEditIndex(index);
		setBannerSlideStep(1);
		const existing = index === null ? null : bannersCfg.find(item => item.id === bannerEditId)?.slides[index] ?? null;
		setBannerSlideDraft(
			existing
				? {
						image: existing.image,
						imageMedium: existing.imageMedium ?? '',
						imageSmall: existing.imageSmall ?? '',
						title: existing.title ?? '',
						subtitle: existing.subtitle ?? '',
						cta: existing.cta ?? '',
						link: existing.link ?? '',
						duration: existing.duration ?? '5',
						active: existing.active,
					}
				: { image: '', imageMedium: '', imageSmall: '', title: '', subtitle: '', cta: '', link: '', duration: '5', active: true },
		);
	};

	const saveSlideWizard = (bannerId: string) => {
		if (!bannerSlideDraft) return;
		const banner = bannersCfg.find(item => item.id === bannerId);
		if (!banner) return;
		const base = {
			image: bannerSlideDraft.image.trim(),
			imageMedium: bannerSlideDraft.imageMedium.trim(),
			imageSmall: bannerSlideDraft.imageSmall.trim(),
			title: bannerSlideDraft.title.trim(),
			subtitle: bannerSlideDraft.subtitle.trim(),
			cta: bannerSlideDraft.cta.trim(),
			link: bannerSlideDraft.link.trim(),
			duration: bannerSlideDraft.duration.trim(),
			active: bannerSlideDraft.active,
		};
		const slides = bannerSlideEditIndex === null
			? [...banner.slides, { id: `slide-${Date.now()}`, ...base }]
			: banner.slides.map((slide, index) => (index === bannerSlideEditIndex ? { ...slide, ...base } : slide));
		setBannersCfg(list => list.map(item => (item.id === bannerId ? { ...item, slides } : item)));
		setBannerSlideDraft(null);
	};

	const saveBanners = async (override?: typeof bannersCfg) => {
		await post({ action: 'settings', settings: { banners: override ?? bannersCfg } });
		flash('تم حفظ البنرات ✓');
		await load();
	};

	const saveAi = async (override?: typeof aiCfg) => {
		await post({ action: 'settings', settings: { ai: override ?? aiCfg } });
		flash('تم حفظ إعدادات الذكاء الاصطناعي ✓');
		await load();
	};

	const generateAiToken = (): string => {
		const bytes = new Uint8Array(24);
		window.crypto.getRandomValues(bytes);
		return `ai_${Array.from(bytes).map(byte => byte.toString(16).padStart(2, '0')).join('')}`;
	};

	const saveGeneral = async () => {
		await post({ action: 'settings', settings: { generalCfg: genCfg } });
		flash('تم حفظ الإعدادات ✓');
		await load();
	};

	const savePayment = async (override?: typeof payCfg) => {
		await post({ action: 'settings', settings: { payment: override ?? payCfg } });
		flash('تم حفظ إعدادات الدفع ✓');
		await load();
	};

	const saveShipping = async () => {
		await post({ action: 'settings', settings: { shipping: { ...shipCfg, localCarrier: { ...shipCfg.localCarrier, fee: Number(shipCfg.localCarrier.fee) || 0 } } } });
		flash('تم حفظ إعدادات الشحن ✓');
		await load();
	};

	const saveCurrency = async (override?: typeof currCfg) => {
		await post({
			action: 'settings',
			settings: { currencies: (override ?? currCfg).map(item => ({ ...item, rate: Number(item.rate) || 0 })) },
		});
		flash('تم حفظ إعدادات العملة ✓');
		await load();
	};

	const saveMenus = async () => {
		await post({ action: 'settings', settings: { menus: menusCfg } });
		flash('تم حفظ القوائم ✓');
		await load();
	};

	const login = async () => {
		const response = await post({ action: 'login', password });
		if (!response.ok) {
			setError('كلمة المرور غير صحيحة');
			return;
		}
		setPassword('');
		setError('');
		await load();
	};

	const setStatus = async (number: number, status: Status) => {
		await post({ number, status });
		flash('تم تحديث حالة الطلب');
		await load();
	};

	const saveTracking = async (number: number, trackingNumber: string) => {
		await post({ number, trackingNumber, status: 'shipped' });
		setTrackingDraft(current => ({ ...current, [number]: '' }));
		flash('تم حفظ رقم التتبع وإشعار الشحن');
		await load();
	};

	const notifyWhatsapp = (order: AdminOrder, tracking: string) => {
		const phone = String(order.customer?.phone ?? '').replace(/\D/g, '');
		const text = `مرحباً ${String(order.customer?.name ?? '')} 🤍\nطلبك رقم #${order.number} من مخاوير العين تم شحنه.\n${tracking ? `رقم التتبع: ${tracking}\n` : ''}شكراً لثقتك بنا.`;
		window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
	};

	const openWizardFor = (product: Product) => {
		const meta = admin?.productMeta?.[product.id] ?? {};
		setWizard({
			id: product.id,
			nameAr: meta.nameEn ? product.title : product.title,
			nameEn: meta.nameEn ?? '',
			shortAr: '',
			shortEn: '',
			descAr: meta.description ?? '',
			descEn: '',
			price: String(((meta.priceFils ?? priceToFils(product.price)) || 0) / 1000),
			cost: (() => { const raw = meta.costFils ?? admin?.productCosts?.[product.id] ?? 0; return raw > 0 ? String(raw / 1000) : ''; })(),
			sku: meta.sku ?? '',
			stock: String(product.stockCount ?? 0),
			weight: String(meta.weightKg ?? 0.8),
			status: meta.draft ? 'draft' : 'published',
			featured: Boolean(meta.featured),
			images: meta.images?.length ? meta.images : product.image ? [product.image] : [],
			categoryIds: meta.categoryIds?.length ? meta.categoryIds : meta.categoryId ? [meta.categoryId] : [],
			videoUrl: meta.videoUrl ?? '',
			hsCode: meta.hsCode ?? '',
			origin: meta.origin ?? '',
			manageStock: true,
			inStock: (product.stockCount ?? 0) > 0,
			specs: [],
			customFields: [],
		});
	};

	const openEditor = (product: Product) => {
		const meta = admin?.productMeta?.[product.id] ?? {};
		setEditing(product.id);
		setMetaDraft({
			name: product.title,
			description: '',
			status: meta.draft ? 'draft' : 'published',
			price: String(((meta.priceFils ?? priceToFils(product.price)) || 0) / 1000),
			cost: String((meta.costFils ?? admin?.productCosts?.[product.id] ?? 0) / 1000),
			weight: String(meta.weightKg ?? 0.8),
			categoryId: meta.categoryId ?? '',
			categoryIds: meta.categoryIds?.length ? meta.categoryIds : meta.categoryId ? [meta.categoryId] : [],
			featured: Boolean(meta.featured),
			draft: Boolean(meta.draft),
			images: meta.images ?? [],
		});
	};

	/** Reads picked files, downsizes them on a canvas, uploads them to /uploads and appends their public URLs (max 8). */
	const readImages = async (files: FileList | null) => {
		if (!files || files.length === 0) return;
		setBusy(true);
		const picked: string[] = [];
		for (const file of Array.from(files).slice(0, 8)) {
			if (metaDraft.images.length + picked.length >= 8) break;
			try {
				const blob = await new Promise<Blob | null>(resolve => {
					const reader = new FileReader();
					reader.onload = () => {
						const image = new Image();
						image.onload = () => {
							const max = 1200;
							const scale = Math.min(1, max / Math.max(image.width, image.height));
							const canvas = document.createElement('canvas');
							canvas.width = Math.round(image.width * scale);
							canvas.height = Math.round(image.height * scale);
							const context = canvas.getContext('2d');
							if (!context) return resolve(file);
							context.drawImage(image, 0, 0, canvas.width, canvas.height);
							canvas.toBlob(result => resolve(result ?? file), 'image/jpeg', 0.86);
						};
						image.onerror = () => resolve(file);
						image.src = String(reader.result);
					};
					reader.onerror = () => resolve(file);
					reader.readAsDataURL(file);
				});
				const form = new FormData();
				form.append('file', blob ?? file, 'product.jpg');
				const response = await fetch('/api/upload', { method: 'POST', body: form });
				const result = (await response.json()) as { ok?: boolean; url?: string };
				if (result.ok && result.url) picked.push(result.url);
			} catch {
				/* skip failed file */
			}
		}
		setMetaDraft(current => ({ ...current, images: [...current.images, ...picked].slice(0, 8) }));
		setBusy(false);
	};

	const saveMeta = async (productId: string) => {
		setBusy(true);
		const store = await post({
			action: 'store-product',
			productId,
			patch: { name: metaDraft.name, description: metaDraft.description, status: metaDraft.status },
		});
		const storeResult = (await store.json()) as { ok: boolean; error?: string };
		if (!storeResult.ok) {
			setBusy(false);
			flash(`فشل تعديل المتجر: ${(storeResult.error ?? '').slice(0, 60)}`);
			return;
		}
		await post({ action: 'store-update', productId, images: metaDraft.images });
		await post({
			action: 'product-meta',
			productId,
			meta: {
				priceFils: Math.round((Number(metaDraft.price) || 0) * 1000),
				costFils: Math.round((Number(metaDraft.cost) || 0) * 1000),
				weightKg: Number(metaDraft.weight) || 0,
				category: (admin?.categories ?? []).filter(category => metaDraft.categoryIds.includes(category.id)).map(category => category.name).join('، '),
				categoryId: metaDraft.categoryIds[0] ?? '',
				categoryIds: metaDraft.categoryIds,
				featured: metaDraft.featured,
				draft: metaDraft.status === 'draft',
				images: metaDraft.images,
			},
		});
		await post({ action: 'category-assign-many', productId, categoryIds: metaDraft.categoryIds });
		setBusy(false);
		setEditing(null);
		flash('تم حفظ المنتج في المتجر ✓');
		await load();
	};

	const toggleFlag = async (productId: string, key: 'featured' | 'draft', value: boolean) => {
		await post({ action: 'product-meta', productId, meta: { [key]: value } });
		flash(key === 'featured' ? (value ? 'تم تمييز المنتج ⭐' : 'أُلغي التمييز') : value ? 'صار مسودة' : 'تم النشر');
		await load();
	};

	const saveStoreProduct = async () => {
		if (!storeEdit) return;
		const response = await post({
			action: 'store-product',
			productId: storeEdit.id,
			patch: { name: storeEdit.name, description: storeEdit.description, status: storeEdit.status },
		});
		const result = (await response.json()) as { ok: boolean; error?: string };
		if (!result.ok) {
			flash(`فشل التحديث: ${(result.error ?? '').slice(0, 60)}`);
			return;
		}
		await post({ action: 'product-meta', productId: storeEdit.id, meta: { draft: storeEdit.status === 'draft' } });
		setStoreEdit(null);
		flash('تم التحديث في المتجر ✓');
		await load();
	};

	const removeProduct = async (productId: string, title: string) => {
		if (!window.confirm(`تأكيد حذف «${title}» من المتجر؟ ما يمكن التراجع.`)) return;
		const response = await post({ action: 'store-delete', productId });
		const result = (await response.json()) as { ok: boolean; error?: string };
		flash(result.ok ? 'تم الحذف من المتجر ✓' : `فشل الحذف: ${(result.error ?? '').slice(0, 50)}`);
		await load();
	};

	const duplicateProduct = async (product: Product) => {
		const price = admin?.productMeta?.[product.id]?.priceFils ?? priceToFils(product.price);
		const response = await post({
			action: 'store-create',
			newProduct: { name: `${product.title} — نسخة`, priceInCents: price, status: 'draft', description: '' },
		});
		const result = (await response.json()) as { ok: boolean; id?: string; error?: string };
		if (!result.ok) {
			flash(`فشل النسخ: ${(result.error ?? '').slice(0, 60)}`);
			return;
		}
		flash('تم إنشاء نسخة (مسودة) ✓');
		await load();
	};

	const createProduct = async () => {
		if (!newProduct.name || !newProduct.price) {
			flash('الاسم والسعر مطلوبان');
			return;
		}
		const response = await post({
			action: 'store-create',
			newProduct: {
				name: newProduct.name,
				priceInCents: Math.round((Number(newProduct.price) || 0) * 1000),
				description: newProduct.description,
				status: newProduct.status,
				stock: Number(newProduct.stock) || 0,
			},
		});
		const result = (await response.json()) as { ok: boolean; id?: string; error?: string };
		if (!result.ok) {
			flash(`فشل الإنشاء: ${(result.error ?? '').slice(0, 60)}`);
			return;
		}
		if (newProduct.category && catDraft !== '__') {
			flash('تم إنشاء المنتج ✓ — الآن أضفه لتصنيفه من صفحة التصنيفات');
		} else {
			flash('تم إنشاء المنتج في المتجر ✓');
		}
		setNewProduct({ name: '', price: '', description: '', stock: '', status: 'draft', category: '' });
		setStoreTab('products');
		await load();
	};

	const categoryAction = async (action: string, payload: Record<string, unknown>, message: string) => {
		await post({ action, ...payload });
		flash(message);
		await load();
	};

	/** Categories shown on the dashboard page after the tab / status / search filters. */
	const visibleCategories = (admin?.categories ?? [])
		.filter(category => catView === 'all' || !category.parentId)
		.filter(category => (catStatus === 'all' ? true : catStatus === 'active' ? category.active !== false : category.active === false))
		.filter(category => !catQuery.trim() || category.name.includes(catQuery.trim()));

	const moveCategory = (id: string, direction: -1 | 1) => {
		const ids = (admin?.categories ?? []).map(category => category.id);
		const index = ids.indexOf(id);
		const target = index + direction;
		if (index < 0 || target < 0 || target >= ids.length) return;
		[ids[index], ids[target]] = [ids[target], ids[index]];
		void categoryAction('category-reorder', { ids }, 'تم تحديث ترتيب الفئات ✓');
	};

	const dropCategoryOn = (targetId: string) => {
		if (!dragCat || dragCat === targetId) return;
		const ids = (admin?.categories ?? []).map(category => category.id).filter(id => id !== dragCat);
		const targetIndex = ids.indexOf(targetId);
		if (targetIndex < 0) return;
		ids.splice(targetIndex, 0, dragCat);
		setDragCat(null);
		void categoryAction('category-reorder', { ids }, 'تم تحديث ترتيب الفئات ✓');
	};

	/** Downloads every product as CSV (name, price, stock, status, category). */
	const exportProducts = () => {
		const rows = [
			['الاسم', 'السعر', 'المخزون', 'الحالة', 'الفئة', 'المعرّف'],
			...products.map(product => {
				const meta = admin?.productMeta?.[product.id] ?? {};
				return [
					product.title,
					(((meta.priceFils ?? priceToFils(product.price)) || 0) / 1000).toFixed(3),
					product.stockCount ?? 0,
					meta.draft ? 'مسودة' : 'منشور',
					meta.category ?? '',
					product.id,
				];
			}),
		];
		const csv = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
		const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = `products-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);
		flash('تم تصدير المنتجات CSV ✓');
	};

	/** Imports products from a CSV file: الاسم,السعر,الكمية,الوصف — each becomes a real store product. */
	const importProducts = async (files: FileList | null) => {
		if (!files || files.length === 0) return;
		const text = await files[0].text();
		const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
		let created = 0;
		for (const line of lines) {
			if (/^(الاسم|name)/i.test(line)) continue;
			const [name, price, stock, description] = line.split(',').map(part => part.replace(/^"|"$/g, '').trim());
			if (!name || !price) continue;
			const response = await post({
				action: 'store-create',
				newProduct: {
					name,
					priceInCents: Math.round((Number(price.replace(/[^\d.]/g, '')) || 0) * 1000),
					stock: Number(stock) || 0,
					description: description ?? '',
					status: 'draft',
				},
			});
			const result = (await response.json()) as { ok: boolean };
			if (result.ok) created += 1;
		}
		flash(created > 0 ? `تم استيراد ${created} منتج (مسودة) ✓` : 'ما تم استيراد أي منتج — تأكد من صيغة CSV');
		await load();
	};

	const orderTotal = (order: AdminOrder) => {
		const total = Number(order.customer?.total);
		if (Number.isFinite(total) && total > 0) return Math.round(total * 1000);
		return order.items.reduce((sum, item) => sum + item.priceInCents * item.quantity, 0);
	};

	const openAlert = (number: number) => {
		void post({ action: 'review', number }).then(() => load());
		setOpenOrder(number);
		setTab('orders');
	};

	/** Opens the receipt inside the dashboard (a popup left mobile users without a way back). */
	const printDoc = (title: string, body: string) => setReceipt({ title, body });

	/** Arabic-aware normaliser so an order item finds its store product even with spelling differences. */
	const normalizeAr = (value: string) =>
		value
			.replace(/[\u064B-\u0652\u0640]/g, '')
			.replace(/[أإآا]/g, 'ا')
			.replace(/[ىي]/g, 'ي')
			.replace(/[ةه]/g, 'ه')
			.replace(/[^\p{L}\p{N}]+/gu, ' ')
			.trim()
			.toLowerCase();

	/** Finds the ordered product (image + id) with progressively looser matching. */
	const resolveProduct = (item: { title: string; image?: string }) => {
		const direct = item.image ? { image: item.image, id: '' } : null;
		const target = normalizeAr(item.title);
		if (direct) return direct;
		if (!target) return null;
		const exact = products.find(product => normalizeAr(product.title) === target);
		if (exact) return exact;
		const contains = products.find(product => {
			const name = normalizeAr(product.title);
			return name.includes(target) || target.includes(name);
		});
		if (contains) return contains;
		const words = target.split(' ').filter(word => word.length > 2);
		return products.find(product => words.length > 0 && words.every(word => normalizeAr(product.title).includes(word))) ?? null;
	};

	const productImageFor = (title: string) => resolveProduct({ title })?.image ?? '';

	const printShippingReceipt = (order: AdminOrder) =>
		printDoc(
			`إيصال شحن ${order.number}`,
			`<h1>مخـــاوير العيـن</h1>
			<div class="row"><span>إيصال الشحن</span><span>#${order.number}</span></div>
			<div class="hr"></div>
			<div class="big">${String(order.customer?.name ?? '')}</div>
			<div class="row"><span>رقم الزبون</span><span dir="ltr">${String(order.customer?.phone ?? '')}</span></div>
			<div class="row"><span>الدولة</span><span>${String(order.customer?.country ?? 'البحرين')}</span></div>
			<div class="row"><span>المنطقة</span><span>${String(order.customer?.region ?? '')}</span></div>
			<div class="row"><span>المدينة</span><span>${String(order.customer?.city ?? '')}</span></div>
			<div class="hr"></div>
			<div class="addr">${String(order.customer?.address ?? '')}</div>
			<div class="hr"></div>
			<div class="row"><span>طريقة الشحن</span><span>${String(order.customer?.shippingMethod ?? 'توصيل محلي')}</span></div>
			<div class="center">شكراً لتعاملكم معنا 🤍</div>`,
		);

	const printCustomerReceipt = (order: AdminOrder) => {
		const subtotal = order.items.reduce((sum, item) => sum + item.priceInCents * item.quantity, 0);
		const shipping = Math.round(Number(order.customer?.shippingCost ?? 0) * 1000);
		printDoc(
			`إيصال الزبون ${order.number}`,
			`<h1>مخـــاوير العيـن</h1>
			<div class="row"><span>إيصال الزبون</span><span>#${order.number}</span></div>
			<div class="row"><span>التاريخ</span><span dir="ltr">${new Date(order.createdAt).toLocaleDateString('en-GB')}</span></div>
			<div class="hr"></div>
			${order.items
				.map(item => {
					const image = productImageFor(item.title);
					return `<div class="item">
						${image ? `<img src="${image}" alt="" />` : '<span class="ph">👗</span>'}
						<div class="itxt"><b>${item.title}</b><div>${item.quantity} × ${money(item.priceInCents)}</div></div>
						<b>${money(item.priceInCents * item.quantity)}</b>
					</div>`;
				})
				.join('')}
			<div class="hr"></div>
			<div class="row"><span>المجموع الفرعي</span><span>${money(subtotal)}</span></div>
			<div class="row"><span>مبلغ التوصيل</span><span>${money(shipping)}</span></div>
			<div class="row bold"><span>الإجمالي</span><span>${money(subtotal + shipping)}</span></div>
			<div class="hr"></div>
			<div class="row"><span>الزبون</span><span>${String(order.customer?.name ?? '')}</span></div>
			<div class="row"><span>الهاتف</span><span dir="ltr">${String(order.customer?.phone ?? '')}</span></div>
			<div class="addr">عنوان الشحن: ${String(order.customer?.address ?? '')} · ${String(order.customer?.region ?? '')} · ${String(order.customer?.city ?? '')} · ${String(order.customer?.country ?? 'البحرين')}</div>
			<div class="hr"></div>
			<div class="center">شكراً لثقتك بمخاوير العين 🤍</div>
			<div class="center small">واتساب 97339342005 · مخاوير العين</div>`,
		);
	};

	const printInvoice = (order: AdminOrder) =>
		printDoc(
			`فاتورة ${order.number}`,
			`<h1>مخـــاوير العيـن</h1><div class="row"><span>فاتورة طلب</span><span>#${order.number}</span></div><div class="hr"></div>
			<div class="row"><span>العميل</span><span>${String(order.customer?.name ?? '')}</span></div>
			<div class="row"><span>الهاتف</span><span dir="ltr">${String(order.customer?.phone ?? '')}</span></div>
			<div class="row"><span>العنوان</span><span>${String(order.customer?.address ?? '')} ${String(order.customer?.region ?? '')}</span></div>
			<div class="hr"></div>
			<table>${order.items.map(item => `<tr><td>${item.title} × ${item.quantity}</td><td style="text-align:end">${money(item.priceInCents * item.quantity)}</td></tr>`).join('')}</table>
			<div class="hr"></div><div class="row bold"><span>المجموع</span><span>${money(orderTotal(order))}</span></div>`,
		);

	const printLabel = (order: AdminOrder) =>
		printDoc(
			`بوليصة ${order.number}`,
			`<h1>مخـــاوير العيــن · بوليصة شحن</h1><div class="row bold"><span>طلب</span><span>#${order.number}</span></div><div class="hr"></div>
			<div class="row"><span>المستلم</span><span>${String(order.customer?.name ?? '')}</span></div>
			<div class="row"><span>الهاتف</span><span dir="ltr">${String(order.customer?.phone ?? '')}</span></div>
			<div class="row"><span>الدولة</span><span>${String(order.customer?.country ?? 'البحرين')}</span></div>
			<div class="row"><span>المنطقة</span><span>${String(order.customer?.region ?? '')}</span></div>
			<div class="row"><span>العنوان</span><span>${String(order.customer?.address ?? '')}</span></div>
			<div class="hr"></div><div class="row"><span>طريقة الشحن</span><span>${String(order.customer?.shippingMethod ?? 'توصيل محلي')}</span></div>
			<div class="row"><span>المرجع</span><span>${order.trackingNumber ?? '—'}</span></div>`,
		);

	const exportCsv = () => {
		const rows = [
			['رقم الطلب', 'التاريخ', 'الحالة', 'العميل', 'الهاتف', 'الدولة', 'المنطقة', 'طريقة الشحن', 'عدد المنتجات', 'المبلغ'],
			...orders.map(order => [
				order.number,
				order.createdAt,
				STATUS_LABELS[order.status] ?? order.status,
				String(order.customer?.name ?? ''),
				String(order.customer?.phone ?? ''),
				String(order.customer?.country ?? ''),
				String(order.customer?.region ?? ''),
				String(order.customer?.shippingMethod ?? ''),
				order.items.reduce((sum, item) => sum + item.quantity, 0),
				(orderTotal(order) / 1000).toFixed(3),
			]),
		];
		const csv = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
		const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = `makhawir-orders-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);
		flash('تم تصدير الطلبات CSV');
	};

	const countries = [...new Set(orders.map(order => String(order.customer?.country ?? '').trim()).filter(Boolean))];
	const term = search.trim().toLowerCase();
		const inSegment = (order: AdminOrder, segment: 'all' | Status) =>
			segment === 'all'
				? true
				: segment === 'processing'
					? ['pending', 'paid', 'processing'].includes(order.status)
					: segment === 'shipped'
						? order.status === 'shipped'
						: segment === 'completed'
							? order.status === 'completed'
							: ['cancelled', 'returned', 'failed'].includes(order.status);
		const isBahrainOrder = (order: AdminOrder) => String(order.customer?.country ?? 'البحرين').trim() === 'البحرين';
	const sinceDays = Date.now() - range * 86400000;
	const shown = useMemo(
		() =>
			orders
				.filter(order => inSegment(order, statusFilter))
				.filter(order =>
					countryFilter === 'all'
						? true
						: countryFilter === '__bh'
							? isBahrainOrder(order)
							: countryFilter === '__intl'
								? !isBahrainOrder(order)
								: String(order.customer?.country ?? '') === countryFilter,
				)
				.filter(order => new Date(order.createdAt).getTime() >= sinceDays)
				.filter(order =>
					!term
						? true
						: String(order.number).includes(term) ||
							String(order.customer?.name ?? '').toLowerCase().includes(term) ||
							String(order.customer?.phone ?? '').includes(term) ||
							String(order.customer?.email ?? '').toLowerCase().includes(term),
				),
		[orders, statusFilter, countryFilter, sinceDays, term],
	);

	const inventoryValue = products.reduce((sum, product) => sum + (admin?.productCosts[product.id] ?? 0) * Math.max(0, product.stockCount ?? 0), 0);
	const lowStock = products.filter(p => p.stockCount !== null && p.stockCount !== undefined && p.stockCount <= (admin?.settings.lowStockThreshold ?? 3));

	if (authed === null) {
		return (
			<main className="dash">
				<Styles />
				<p style={{ padding: 24 }}>جاري التحميل…</p>
			</main>
		);
	}

	if (!authed) {
		return (
			<main className="dash light">
				<Styles />
				<div className="gate">
					<span className="gate-logo">🐴</span>
					<h1>لوحة تحكم مخاوير العين</h1>
					<p>أدخل كلمة المرور للمتابعة</p>
					<input
						type="password"
						placeholder="كلمة المرور"
						value={password}
						onChange={event => setPassword(event.target.value)}
						onKeyDown={event => {
							if (event.key === 'Enter') void login();
						}}
					/>
					{error ? <p className="gate-error">{error}</p> : null}
					<button type="button" disabled={busy} onClick={() => void login()}>
						{busy ? '…' : 'دخول'}
					</button>
				</div>
			</main>
		);
	}

	return (
		<main className={`dash${dark ? ' dark' : ' light'}`}>
			<Styles />

			<header className="top">
				<button type="button" className="icon" onClick={() => setDrawerOpen(true)} aria-label="القائمة">
					☰
				</button>
				<div className="top-title">
					<b>{tab === 'home' ? 'لوحة التحكم' : (SIDE_MENU.find(g => g.key === tab)?.label ?? (tab === 'alerts' ? 'التنبيهات' : 'لوحة التحكم'))}</b>
					<span>{tab === 'home' ? 'ملخص الأداء' : 'إدارة المتجر'}</span>
				</div>
				{tab !== 'home' || viewOrder !== null ? (
					<button
						type="button"
						className="icon"
						onClick={() => {
							if (viewOrder !== null) setViewOrder(null);
							else setTab('home');
						}}
						aria-label="رجوع"
					>
						↩️
					</button>
				) : null}
				<button type="button" className="icon" onClick={() => setDark(!dark)} aria-label="theme">
					{dark ? '☀️' : '🌙'}
				</button>
				<button type="button" className="icon bell" onClick={() => setTab('alerts')} aria-label="alerts">
					🔔
					{alertCounts && alertCounts.all.newOrders > 0 ? <span className="badge">{alertCounts.all.newOrders}</span> : null}
				</button>
			</header>

			{tab !== 'loyalty' && tab !== 'marketing' && tab !== 'settings' && tab !== 'ai' ? (
				<div className="range">
					{([7, 30, 90] as const).map(days => (
						<button key={days} type="button" className={range === days ? 'on' : ''} onClick={() => setRange(days)}>
							{days === 7 ? '٧ أيام' : days === 30 ? '٣٠ يوم' : '٩٠ يوم'}
						</button>
					))}
					<span className="range-note">تحديث تلقائي كل دقيقة</span>
				</div>
			) : null}

			{tab === 'home' && stats ? (
				<>
					<section className="kpis">
						<article className="kpi">
							<span className="kpi-label">المبيعات (Captured) 📈</span>
							<b dir="ltr">{money(stats.revenue)}</b>
							<span className={`kpi-change${stats.changePercent < 0 ? ' down' : ''}`}>
								مقارنة بالفترة السابقة {stats.changePercent >= 0 ? '▲' : '▼'} {Math.abs(stats.changePercent)}%
							</span>
						</article>
						<article className="kpi">
							<span className="kpi-label">صافي الأرباح التقديري 💰</span>
							<b dir="ltr">{money(stats.netProfit)}</b>
							<span className="kpi-note">بعد خصم التكلفة والشحن والرسوم · هامش {stats.margin}%</span>
						</article>
						<article className="kpi">
							<span className="kpi-label">إجمالي الطلبات 🧾</span>
							<b>{stats.orders} طلب</b>
							<span className="kpi-note">بقيمة <span dir="ltr">{money(orders.reduce((sum, order) => sum + orderTotal(order), 0))}</span> · كل الطلبات</span>
						</article>
						<article className="kpi">
							<span className="kpi-label">المدفوعات (Payouts) ✅</span>
							<b dir="ltr">{money(stats.payoutsTotal)}</b>
							<span className="kpi-note">تم تحويلها إلى الحساب البنكي</span>
						</article>
					</section>

					<section className="card">
						<h2>حركة المبيعات وصافي الأرباح</h2>
						<span className="legend">
							<i className="dot navy" /> المبيعات
							<i className="dot gold" /> الأرباح
						</span>
						<LineChart points={stats.months} />
					</section>

					{stats.countryShare.length > 0 ? (
						<section className="card">
							<h2>توزيع الطلبات حسب الدول</h2>
							{stats.countryShare.map(row => (
								<div key={row.country} className="bar-row">
									<span className="bar-name">
										<Flag country={row.country} />
										{row.country}
									</span>
									<span className="bar-track">
										<span className="bar-fill" style={{ width: `${Math.max(4, row.percent)}%` }} />
									</span>
									<span className="bar-value">{row.percent}%</span>
								</div>
							))}
						</section>
					) : null}

					<section className="card">
						<h2>أحدث الطلبات</h2>
						<div className="table">
							<div className="thead">
								<span>رقم الطلب</span>
								<span>العميل</span>
								<span>الدولة</span>
								<span>المبلغ</span>
								<span>الدفع</span>
								<span>الحالة</span>
							</div>
							{orders.slice(0, 8).map(order => (
								<button key={order.number} type="button" className="trow" onClick={() => setOpenOrder(order.number)}>
									<span dir="ltr">#{order.number}</span>
									<span>{String(order.customer?.name ?? '—')}</span>
									<span className="bar-name">
										<Flag country={String(order.customer?.country ?? '')} />
										{String(order.customer?.country ?? '—')}
									</span>
									<span dir="ltr">{money(orderTotal(order))}</span>
									<span>{order.status === 'pending' ? 'بانتظار' : 'Tap'}</span>
									<span className="pill" style={{ background: STATUS_COLORS[order.status] }}>
										{STATUS_LABELS[order.status]}
									</span>
								</button>
							))}
						</div>
					</section>
				</>
			) : null}

			{tab === 'orders' && viewOrder !== null
				? (() => {
						const order = orders.find(item => item.number === viewOrder);
						if (!order) return null;
						const subtotal = order.items.reduce((sum, item) => sum + item.priceInCents * item.quantity, 0);
						const shipping = Math.round(Number(order.customer?.shippingCost ?? 0) * 1000);
						const paidOrder = order.status !== 'pending' && order.status !== 'failed';
						return (
							<>
								<div className="od-head">
									<button type="button" className="mini-btn" onClick={() => setViewOrder(null)}>
										رجوع ←
									</button>
									<b>📦 تفاصيل الطلب</b>
									<span className="chip" dir="ltr">#{order.number}</span>
								</div>

								<div className="od-actions">
									<button type="button" onClick={() => printShippingReceipt(order)}>
										🚚 إيصال الشحن
									</button>
									<button type="button" onClick={() => printCustomerReceipt(order)}>
										🧾 إيصال الزبون
									</button>
								</div>

								<div className={`od-banner${paidOrder ? '' : ' wait'}`}>{paidOrder ? 'طلب مدفوع ✓' : 'بانتظار الدفع'}</div>

								<section className="card">
									<h2># معلومات الطلب</h2>
									<div className="line"><span>📅 تاريخ</span><span dir="ltr">{new Date(order.createdAt).toLocaleString('en-GB')}</span></div>
									<div className="line"><span>🚚 طريقة الشحن</span><span>{String(order.customer?.shippingMethod ?? 'توصيل محلي')}</span></div>
									<div className="line"><span>💳 الدفع</span><span>ONLINE · {paidOrder ? 'مدفوع' : 'بانتظار'}</span></div>
									<div className="line"><span>💰 المجموع</span><b dir="ltr">{money(orderTotal(order))}</b></div>
								</section>

								<section className="card">
									<h2>👤 معلومات العميل</h2>
									<div className="line"><span>{String(order.customer?.name ?? '—')}</span></div>
									<div className="line"><span>✉️</span><span dir="ltr">{String(order.customer?.email ?? '—')}</span></div>
									<div className="line"><span>📞</span><a dir="ltr" href={`https://wa.me/${String(order.customer?.phone ?? '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{String(order.customer?.phone ?? '—')}</a></div>
								</section>

								<section className="card">
									<h2>📍 عنوان الشحن والفاتورة</h2>
									<div className="oaddress">
										<span>{String(order.customer?.name ?? '')}</span>
										<span dir="ltr">{String(order.customer?.phone ?? '')}</span>
										<span>{String(order.customer?.address ?? '')} · {String(order.customer?.region ?? '')} · {String(order.customer?.city ?? '')}</span>
										<span>دولة: {String(order.customer?.country ?? 'البحرين')}</span>
									</div>
								</section>

								<section className="card">
									<h2>🧊 المنتجات المطلوبة</h2>
									{order.items.map(item => {
										const match = resolveProduct(item);
										return (
											<div key={item.title} className="oitem">
												<button type="button" className="oitem-img" onClick={() => (match?.image ? setLightbox(match.image) : undefined)}>
													{match?.image ? <img src={match.image} alt={item.title} /> : '👗'}
												</button>
												<div className="oitem-info">
													<b>{item.title}</b>
													<span>كود: {match ? match.id.replace(/[^a-zA-Z0-9]/g, '').slice(-6) : '—'}</span>
													<span dir="ltr">SKU: {match ? `SKU-${match.id.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase()}` : '—'}</span>
													<span>الكمية: {item.quantity} قطعة</span>
												</div>
												<b className="oitem-price" dir="ltr">{money(item.priceInCents * item.quantity)}</b>
											</div>
										);
									})}
								</section>

								<section className="card">
									<h2>💵 ملخص الطلب</h2>
									<div className="line"><span>المجموع الفرعي:</span><b dir="ltr">{money(subtotal)}</b></div>
									<div className="line"><span>الشحن:</span><b dir="ltr">{money(shipping)}</b></div>
									<div className="line"><span>المجموع النهائي:</span><b className="ototal" dir="ltr">{money(subtotal + shipping)}</b></div>
								</section>

								<section className="card">
									<h2>📝 ملاحظة الزبون</h2>
									<p className={order.customer?.note ? '' : 'empty'}>
										{order.customer?.note ? String(order.customer.note) : 'لا توجد ملاحظة على هذا الطلب.'}
									</p>
								</section>

								<section className="card">
									<h2>🕘 سجل حركة الطلب</h2>
									{order.history && order.history.length > 0 ? (
										<div className="timeline">
											{[...order.history].reverse().map((entry, index) => (
												<div key={`${entry.at}-${entry.status}-${index}`} className="tl-row">
													<span className={`tl-dot${index === 0 ? ' now' : ''}`} />
													<span className="tl-label">{TIMELINE_LABELS[entry.status]}</span>
													<span className="tl-at" dir="ltr">{new Date(entry.at).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
												</div>
											))}
										</div>
									) : (
										<p className="empty">لا يوجد سجل بعد.</p>
									)}
								</section>

								<section className="card">
									<h2>⚙️ تحديث حالة الطلب</h2>
									<div className="chips">
										{(['processing', 'shipped', 'completed', 'cancelled', 'returned'] as Status[]).map(status => (
											<button key={status} type="button" className={order.status === status ? 'on' : ''} disabled={busy} onClick={() => void setStatus(order.number, status)}>
												{TIMELINE_LABELS[status]}
											</button>
										))}
									</div>
								</section>
							</>
						);
					})()
				: null}

			{tab === 'orders' && viewOrder === null ? (
				<>
					<h1 className="admin-hello">الطلبات</h1>
					<div className="seg">
						{SEGMENTS.map(segment => (
							<button key={segment.key} type="button" className={statusFilter === segment.key ? 'on' : ''} onClick={() => setStatusFilter(segment.key as Status)}>
								{segment.label}
							</button>
						))}
					</div>

					<div className="filters">
						<input type="search" placeholder="ابحث برقم الطلب أو العميل أو الهاتف…" value={search} onChange={e => setSearch(e.target.value)} />
						<select value={countryFilter} onChange={e => setCountryFilter(e.target.value)}>
							<option value="all">كل الدول</option>
							<option value="__bh">البحرين</option>
							<option value="__intl">طلبات الشحن</option>
						</select>
						<span className="count">{shown.length} من {orders.length} طلب</span>
					</div>

					{[
						{ title: '🚚 طلبات الشحن', list: shown.filter(order => !isBahrainOrder(order)) },
						{ title: '🏠 طلبات البحرين', list: shown.filter(order => isBahrainOrder(order)) },
					].map(section => (
						<section key={section.title} className="ogroup">
							<h2 className="group-title">
								{section.title} <span className="count">{section.list.length} طلب</span>
							</h2>
							{section.list.length === 0 ? (
								<p className="empty">لا توجد طلبات في هذا القسم.</p>
							) : (
								section.list.map(order => {
									const open = openOrder === order.number;
									const payment = order.status === 'pending' ? 'بانتظار الدفع' : order.status === 'failed' ? 'فشل الدفع' : 'مدفوع';
									return (
										<article key={order.number} className="ocard">
											<div className="ocard-head">
												<b>طلب #{order.number}</b>
												<span className="chip">🚚 {String(order.customer?.shippingMethod ?? 'توصيل محلي')}</span>
												<span className="odot" style={{ background: STATUS_COLORS[order.status] }} />
											</div>

											<div className="orow">
												<b className="oname">{String(order.customer?.name ?? '—')}</b>
												<span className="odate" dir="ltr">
													{new Date(order.createdAt).toLocaleString('ar-BH', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}
												</span>
											</div>
											<div className="orow small">
												<span dir="ltr">✉️ {String(order.customer?.email ?? '—')}</span>
												<span dir="ltr">📞 {String(order.customer?.phone ?? '—')}</span>
											</div>
											<div className="orow">
												<b className="ototal" dir="ltr">{money(orderTotal(order))}</b>
												<span className="small">عدد المنتجات: {order.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
											</div>
											<div className="orow">
												<span className={`ostatus${order.status === 'pending' || order.status === 'failed' ? ' wait' : ''}`}>
													{payment} {order.status === 'pending' || order.status === 'failed' ? '⏳' : '✓'}
												</span>
												<span className="small">{STATUS_LABELS[order.status]}</span>
											</div>

											<div className="ocard-foot">
												<button type="button" onClick={() => setOpenOrder(open ? null : order.number)}>
													🚚 التوصيل والمزيد {open ? '▴' : '▾'}
												</button>
												<button type="button" onClick={() => setViewOrder(order.number)}>
													عرض الطلب ←
												</button>
											</div>

											{open ? (
												<div className="ocard-body">
													<h3 className="obody-title">المنتجات المطلوبة</h3>
													{order.items.map(item => {
														const match = resolveProduct(item);
														return (
															<div key={item.title} className="oitem">
																<button
															type="button"
															className="oitem-img"
															onClick={() => {
																if (match?.image) setLightbox(match.image);
															}}
														>
															{match?.image ? <img src={match.image} alt={item.title} /> : '👗'}
														</button>
																<div className="oitem-info">
																	<b>{item.title}</b>
																	<span>
																		كود المنتج: <span dir="ltr">{match ? `SKU-${match.id.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase()}` : '—'}</span>
																	</span>
																	<span>الكمية: {item.quantity} قطعة</span>
																</div>
																<b className="oitem-price" dir="ltr">{money(item.priceInCents * item.quantity)}</b>
															</div>
														);
													})}

													<h3 className="obody-title">عنوان الشحن</h3>
													<div className="oaddress">
														<span>{String(order.customer?.name ?? '')}</span>
														<span dir="ltr">{String(order.customer?.phone ?? '')}</span>
														<span>
															{String(order.customer?.address ?? '')} · {String(order.customer?.region ?? '')} · {String(order.customer?.city ?? '')}
														</span>
														<span>
															{String(order.customer?.country ?? 'البحرين')} · {String(order.customer?.shippingMethod ?? 'توصيل محلي')} ·{' '}
															<span dir="ltr">{money(Math.round(Number(order.customer?.shippingCost ?? 0) * 1000))}</span>
														</span>
														{order.customer?.note ? <span>📝 {String(order.customer.note)}</span> : null}
													</div>

													<div className="chips">
														{(['processing', 'shipped', 'completed', 'cancelled', 'returned'] as Status[]).map(status => (
															<button
																key={status}
																type="button"
																className={order.status === status ? 'on' : ''}
																disabled={busy}
																onClick={() => void setStatus(order.number, status)}
															>
																{STATUS_LABELS[status]}
															</button>
														))}
													</div>

													<div className="chips">
														<button type="button" onClick={() => printInvoice(order)}>
															🖨 فاتورة
														</button>
														<button type="button" onClick={() => setViewOrder(order.number)}>
															📦 تفاصيل الطلب
														</button>
													</div>

													{order.history && order.history.length > 0 ? (
														<div className="timeline">
															<h4>سجل حركة الطلب</h4>
															{[...order.history].reverse().map((entry, index) => (
																<div key={`${entry.at}-${entry.status}-${index}`} className="tl-row">
																	<span className={`tl-dot${index === 0 ? ' now' : ''}`} />
																	<span className="tl-label">{TIMELINE_LABELS[entry.status]}</span>
																	<span className="tl-at" dir="ltr">
																		{new Date(entry.at).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
																	</span>
																</div>
															))}
														</div>
													) : null}
												</div>
											) : null}
										</article>
									);
								})
							)}
						</section>
					))}
				</>
			) : null}

			{tab === 'store' ? (
				<>
					<h1 className="admin-hello">إدارة المتجر</h1>
					<p className="admin-hello-sub">التصنيفات والمنتجات والمخزون — تعديلات حقيقية تُطبَّق على متجرك مباشرة.</p>
					<button type="button" className="wide ghost" onClick={() => setStoreOpen(!storeOpen)}>
						{storeOpen ? '▲ إخفاء الأقسام' : '▼ عرض الأقسام (11 قسم)'}
					</button>
					{storeOpen ? (
						<nav className="store-menu">
							{STORE_MENU.map(item => (
								<button key={item.key} type="button" className={storeTab === item.key ? 'on' : ''} onClick={() => setStoreTab(item.key)}>
									<span aria-hidden>{item.icon}</span>
									{item.label}
									{item.real ? null : <i className="soon">بدون API</i>}
								</button>
							))}
						</nav>
					) : null}
				</>
			) : null}

			{tab === 'store' && storeTab === 'categories' && admin ? (() => {
				const allCats = admin.categories ?? [];
				const primaries = allCats.filter(category => !category.parentId);
				const childrenOf = (id: string) => allCats.filter(category => category.parentId === id);
				const query = catFilterQuery.trim().toLowerCase();
				let rows = primaries.filter(category => {
					const kids = childrenOf(category.id);
					const matchesQuery = !query || category.name.toLowerCase().includes(query) || kids.some(kid => kid.name.toLowerCase().includes(query));
					const matchesStatus = catStatusView === 'all' || (catStatusView === 'active' ? category.active !== false : category.active === false);
					return matchesQuery && matchesStatus;
				});
				if (catTabView === 'main') rows = rows.filter(category => childrenOf(category.id).length === 0);
				const total = rows.length;
				const visible = rows.slice(0, catSize);
				const tileImage = (name: string) => categoryTiles.find(tile => tile.title === name)?.image ?? '';
				return (
					<div className="cat" dir="rtl">
						<header className="cat-head">
							<span className="cat-head-ico" aria-hidden><FolderTree size={22} /></span>
							<div className="cat-head-text">
								<h1>الفئات</h1>
								<p>إدارة وتنظيم شجرة فئات منتجاتك</p>
							</div>
						</header>
						<button type="button" className="cat-add" onClick={() => openCategoryEditor(null)}>
							<Plus size={18} aria-hidden /> إضافة فئة رئيسية
						</button>

						<section className="cat-filter">
							<div className="cat-switch">
								<button type="button" className={catTabView === 'all' ? 'on' : ''} onClick={() => setCatTabView('all')}>
									<List size={15} aria-hidden /> كل الفئات
								</button>
								<button type="button" className={catTabView === 'main' ? 'on' : ''} onClick={() => setCatTabView('main')}>
									<FolderTree size={15} aria-hidden /> الفئات الرئيسية
								</button>
							</div>
							<div className="cat-search">
								<Search size={18} aria-hidden />
								<input type="text" placeholder="ابحث عن فئة..." value={catFilterQuery} onChange={event => setCatFilterQuery(event.target.value)} />
							</div>
							<div className="cat-chips">
								{(['all', 'active', 'inactive'] as const).map(key => (
									<button key={key} type="button" className={catStatusView === key ? 'cat-chip on' : 'cat-chip'} onClick={() => setCatStatusView(key)}>
										{key === 'all' ? 'الكل' : key === 'active' ? 'نشط' : 'غير نشط'}
									</button>
								))}
							</div>
						</section>

						<section className="cat-list">
							{visible.length === 0 ? (
								<div className="cat-empty">لا توجد فئات مطابقة.</div>
							) : (
								visible.map((category, index) => {
									const kids = childrenOf(category.id);
									const isOpen = catExpand[category.id] ?? false;
									const image = category.image || tileImage(category.name);
									return (
										<div key={category.id}>
											<div className="cat-row">
												<span className="cat-handle" aria-hidden><MoreVertical size={17} /></span>
												<button type="button" className="cat-row-main" onClick={() => openCategoryEditor(category.id)}>
													<span className="cat-thumb">{image ? <img src={image} alt="" loading="lazy" /> : <FolderTree size={18} aria-hidden />}</span>
													<span className="cat-row-text">
														<b>{category.name}</b>
														<small><Package size={12} aria-hidden /> {category.productIds.length}</small>
													</span>
												</button>
												<span className="cat-order">{index + 1}</span>
												{kids.length > 0 ? (
													<button type="button" className="cat-chev" aria-label="عرض الفئات الفرعية" onClick={() => setCatExpand(current => ({ ...current, [category.id]: !isOpen }))}>
														{isOpen ? '⌃' : '⌄'}
													</button>
												) : null}
											</div>
											{isOpen && kids.length > 0 ? (
												<div className="cat-kids">
													{kids.map((kid, kidIndex) => {
														const kidImage = kid.image || tileImage(kid.name);
														return (
															<button key={kid.id} type="button" className="cat-kid" onClick={() => openCategoryEditor(kid.id)}>
																<span className="cat-order">{kidIndex + 1}</span>
																<span className="cat-thumb sm">{kidImage ? <img src={kidImage} alt="" loading="lazy" /> : <FolderTree size={15} aria-hidden />}</span>
																<span className="cat-row-text">
																	<b>{kid.name}</b>
																	<small><Package size={12} aria-hidden /> {kid.productIds.length}</small>
																</span>
															</button>
														);
													})}
												</div>
											) : null}
										</div>
									);
								})
							)}
						</section>

						<footer className="cat-foot">
							<p>عرض 1 إلى {visible.length} من {total} نتيجة</p>
							<div className="cat-pager">
								<button type="button" disabled>‹</button>
								<span>صفحة 1 من 1</span>
								<button type="button" disabled>›</button>
								<select aria-label="عدد الصفوف" value={catSize} onChange={event => setCatSize(Number(event.target.value))}>
									<option value={15}>15</option>
									<option value={30}>30</option>
									<option value={50}>50</option>
								</select>
							</div>
						</footer>

						{catForm ? (
							<div className="catx-back">
								<div className="catx" role="dialog" aria-modal="true">
									<header className="catx-head">
										<button type="button" className="catx-back-btn" aria-label="رجوع" onClick={() => setCatEditId(null)}>→ رجوع</button>
										<h2>{catEditId ? 'تعديل الفئة' : 'إضافة فئة رئيسية'}</h2>
										<button type="button" className="catx-close" aria-label="إغلاق" onClick={() => setCatEditId(null)}>✕</button>
									</header>
									<div className="catx-tabs">
										{(['details', 'class', 'children'] as const).map(key => (
											<button key={key} type="button" className={catSection === key ? 'on' : ''} onClick={() => setCatSection(key)}>
												{key === 'details' ? 'التفاصيل' : key === 'class' ? 'التصنيف' : 'الفرعية'}
											</button>
										))}
									</div>
									<div className="catx-body">
										{catSection === 'details' ? (
											<>
												<section className="gp-card">
													<header className="gp-head">
														<span className="gp-head-ico" aria-hidden><Languages size={20} /></span>
														<div>
															<h2>المعلومات الأساسية</h2>
															<p>اسم الفئة ووصفها بكل لغة.</p>
														</div>
													</header>
													<div className="gp-body">
														<div className="gp-lang-tabs catx-lang">
															<button type="button" className={catLang === 'ar' ? 'on' : ''} onClick={() => setCatLang('ar')}>العربية</button>
															<button type="button" className={catLang === 'en' ? 'on' : ''} onClick={() => setCatLang('en')}>English</button>
														</div>
														<div className="gp-box">
															<label className="gp-label" htmlFor="catx-name">
																{catLang === 'ar' ? 'اسم الفئة' : 'Category name'} <span className="req">*</span>
															</label>
															<input
																id="catx-name"
																type="text"
																dir={catLang === 'en' ? 'ltr' : 'rtl'}
																className="gp-input"
																placeholder={catLang === 'ar' ? 'مثال: ملابس صيفية' : 'e.g. Summer clothes'}
																value={catLang === 'ar' ? catForm.name : catForm.nameEn}
																onChange={event => setCatForm({ ...catForm, [catLang === 'ar' ? 'name' : 'nameEn']: event.target.value })}
															/>
														</div>
														<div className="gp-box">
															<label className="gp-label" htmlFor="catx-desc">{catLang === 'ar' ? 'الوصف' : 'Description'}</label>
															<textarea
																id="catx-desc"
																rows={5}
																className="gp-input gp-textarea"
																value={catLang === 'ar' ? catForm.description : catForm.descriptionEn}
																onChange={event => setCatForm({ ...catForm, [catLang === 'ar' ? 'description' : 'descriptionEn']: event.target.value })}
															/>
														</div>
													</div>
												</section>

												<section className="gp-card">
													<header className="gp-head">
														<span className="gp-head-ico" aria-hidden><ImageIcon size={20} /></span>
														<div>
															<h2>الصورة</h2>
															<p>صورة تمثل الفئة (اختياري)</p>
														</div>
													</header>
													<div className="gp-body">
														{catForm.image ? (
															<div className="catx-img">
																<img src={catForm.image} alt="" />
																<button type="button" onClick={() => setCatForm({ ...catForm, image: '' })}>إزالة</button>
															</div>
														) : (
															<label className="catx-drop">
																<span className="catx-drop-ico" aria-hidden><Package size={18} /></span>
																<b>اضغط للرفع</b>
																<small>PNG أو JPG أو WEBP - حتى 5 ميجابايت</small>
																<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => void uploadCategoryImage(event)} />
															</label>
														)}
													</div>
												</section>
											</>
										) : catSection === 'class' ? (
											<section className="gp-card">
												<header className="gp-head">
													<span className="gp-head-ico" aria-hidden><FolderTree size={20} /></span>
													<div>
														<h2>التصنيف</h2>
														<p>حدد الفئة الأم إن كانت هذه فئة فرعية.</p>
													</div>
												</header>
												<div className="gp-body">
													<div className="gp-box">
														<label className="gp-label" htmlFor="catx-parent">الفئة الأم</label>
														<select
															id="catx-parent"
															className="gp-select"
															value={catForm.parentId ?? ''}
															onChange={event => setCatForm({ ...catForm, parentId: event.target.value || null })}
														>
															<option value="">بدون (فئة رئيسية)</option>
															{primaries.filter(item => item.id !== catEditId).map(item => (
																<option key={item.id} value={item.id}>{item.name}</option>
															))}
														</select>
													</div>
													<label className="bn-check">
														<span>الفئة نشطة</span>
														<input type="checkbox" checked={catForm.active} onChange={event => setCatForm({ ...catForm, active: event.target.checked })} />
													</label>
												</div>
											</section>
										) : (
											<section className="gp-card">
												<header className="gp-head">
													<span className="gp-head-ico" aria-hidden><FolderTree size={20} /></span>
													<div>
														<h2>الفئات الفرعية</h2>
														<p>الفئات الفرعية التابعة لهذه الفئة.</p>
													</div>
												</header>
												<div className="gp-body">
													{catEditId ? (
														childrenOf(catEditId).length === 0 ? (
															<p className="gp-hint">ما فيه فئات فرعية لهذه الفئة.</p>
														) : (
															childrenOf(catEditId).map(kid => (
																<button key={kid.id} type="button" className="cat-kid" onClick={() => openCategoryEditor(kid.id)}>
																	<span className="cat-row-text">
																		<b>{kid.name}</b>
																		<small><Package size={12} aria-hidden /> {kid.productIds.length}</small>
																	</span>
																</button>
																))
														)
													) : (
														<p className="gp-hint">احفظ الفئة أولاً ثم أضف لها فئات فرعية.</p>
													)}
												</div>
											</section>
										)}
									</div>
									<footer className="catx-foot">
										<button type="button" className="wiz-cancel" onClick={() => setCatEditId(null)}>إلغاء</button>
										<button type="button" className="wiz-next" disabled={busy} onClick={() => void saveCategoryDraft()}>حفظ التعديلات</button>
									</footer>
								</div>
							</div>
						) : null}
					</div>
				);
			})() : null}

			{tab === 'store' && storeTab === 'products' && admin ? (
				<>
					<div className="ph">
						<div>
							<h1 className="ph-title">المنتجات</h1>
							<p className="ph-sub">إدارة وتتبع مخزون منتجاتك</p>
						</div>
						<span className="ph-icon">🧊</span>
					</div>

					<div className="pill-row">
						<a className="pill-a" href="/shop" target="_blank" rel="noreferrer">👁 معاينة المتجر</a>
						<button type="button" className="pill-a" onClick={exportProducts}>⬇ تصدير</button>
						<button type="button" className="pill-a" onClick={() => importInput.current?.click()}>📄 استيراد</button>
						<input ref={importInput} type="file" accept=".csv,text/csv" hidden onChange={e => void importProducts(e.target.files)} />
					</div>

					<div className="pill-row">
						<button type="button" className="pill-primary" onClick={() => setStoreTab('new')}>+ إضافة منتج</button>
						<a className="pill-a" href="https://instagram.com/alaeen_m5aweer" target="_blank" rel="noreferrer">📸 إنستغرام</a>
					</div>

					<section className="stat-grid">
						<article className="stat">
							<span className="stat-ico">🧊</span>
							<div><span className="stat-label">إجمالي المنتجات</span><b>{products.length}</b></div>
						</article>
						<article className="stat">
							<span className="stat-ico ok">✓</span>
							<div><span className="stat-label">منشور</span><b className="ok">{products.filter(product => !admin.productMeta?.[product.id]?.draft).length}</b></div>
						</article>
						<article className="stat">
							<span className="stat-ico warn">⚠</span>
							<div><span className="stat-label">مسودة</span><b className="warn">{products.filter(product => admin.productMeta?.[product.id]?.draft).length}</b></div>
						</article>
						<article className="stat">
							<span className="stat-ico bad">⊗</span>
							<div><span className="stat-label">نفذ من المخزون</span><b className="bad">{products.filter(product => (product.stockCount ?? 0) <= 0).length}</b></div>
						</article>
					</section>

					<div className="filter-card">
						<div className="ftop">
							<div className="view-toggle">
								<button type="button" className={pView === 'list' ? 'on' : ''} onClick={() => setPView('list')} aria-label="عرض قائمة">☰</button>
								<button type="button" className={pView === 'grid' ? 'on' : ''} onClick={() => setPView('grid')} aria-label="عرض شبكي">▦</button>
							</div>
							<div className="type-tabs">
								{PTYPES.map(type => (
									<button key={type.key} type="button" className={pType === type.key ? 'on' : ''} onClick={() => setPType(type.key)}>
										{type.label}
									</button>
								))}
							</div>
						</div>

						<label className="flabel">البحث</label>
						<div className="fsearch">
							<span aria-hidden>🔍</span>
							<input type="search" placeholder="ابحث عن منتج..." value={pSearch} onChange={e => setPSearch(e.target.value)} />
						</div>

						<label className="flabel">الفئة</label>
						<select className="fsel" value={pCategory} onChange={e => setPCategory(e.target.value)}>
							<option value="all">كل الفئات</option>
							{admin.categories.map(category => (
								<option key={category.id} value={category.id}>{category.name}</option>
							))}
							<option value="__none">بدون فئة</option>
						</select>

						<label className="flabel">حالة النشر</label>
						<select className="fsel" value={pPublish} onChange={e => setPPublish(e.target.value as 'all' | 'published' | 'draft')}>
							<option value="all">كل الحالات</option>
							<option value="published">منشور</option>
							<option value="draft">مسودة</option>
						</select>

						<label className="flabel">المخزون</label>
						<select className="fsel" value={pStock} onChange={e => setPStock(e.target.value as 'all' | 'in' | 'low' | 'out')}>
							<option value="all">كل المنتجات</option>
							<option value="in">متوفر</option>
							<option value="low">متبقي قليل</option>
							<option value="out">نفذ من المخزون</option>
						</select>

						<label className="flabel">الترتيب حسب</label>
						<select className="fsel" value={pSort} onChange={e => setPSort(e.target.value as 'new' | 'price-asc' | 'price-desc' | 'name')}>
							<option value="new">↗ آخر إضافة</option>
							<option value="price-desc">السعر: الأعلى أولاً</option>
							<option value="price-asc">السعر: الأقل أولاً</option>
							<option value="name">الاسم (أ-ي)</option>
						</select>

						<label className="select-all">
							<input
								type="checkbox"
								checked={selected.length > 0 && selected.length === products.length}
								onChange={() => setSelected(selected.length === products.length ? [] : products.map(product => product.id))}
							/>
							<span>تحديد الكل</span>
						</label>
					</div>

					{selected.length > 0 ? (
						<div className="bulk-bar">
							<span>{selected.length} محدد</span>
							<button type="button" disabled={busy} onClick={() => void bulkSetStatus('published')}>نشر المحدد</button>
							<button type="button" disabled={busy} onClick={() => void bulkSetStatus('draft')}>تحويل لمسودة</button>
							<button type="button" className="danger" disabled={busy} onClick={() => void bulkDelete()}>حذف المحدد</button>
							<button type="button" onClick={() => setSelected([])}>إلغاء</button>
						</div>
					) : null}

					{(() => {
						const term = pSearch.trim().toLowerCase();
						const saleOf = (product: Product) => admin.productMeta?.[product.id]?.priceFils ?? priceToFils(product.price);
						const list = products
							.filter(product => {
								const meta = admin.productMeta?.[product.id] ?? {};
								const stock = product.stockCount ?? 0;
								if (pCategory !== 'all') {
									if (pCategory === '__none' ? Boolean(meta.categoryId) : meta.categoryId !== pCategory) return false;
								}
								if (pPublish === 'published' && meta.draft) return false;
								if (pPublish === 'draft' && !meta.draft) return false;
								if (pStock === 'out' && stock > 0) return false;
								if (pStock === 'in' && stock <= 0) return false;
								if (pStock === 'low' && !(stock > 0 && stock <= admin.settings.lowStockThreshold)) return false;
								if (pType !== 'all' && pType !== 'simple') return false;
								if (pTab === 'featured' && !meta.featured) return false;
								return true;
							})
							.filter(product => (!term ? true : product.title.toLowerCase().includes(term)))
							.sort((a, b) =>
								pSort === 'price-desc' ? saleOf(b) - saleOf(a) : pSort === 'price-asc' ? saleOf(a) - saleOf(b) : pSort === 'name' ? a.title.localeCompare(b.title, 'ar') : 0,
							);

						if (list.length === 0) return <p className="empty">لا توجد منتجات مطابقة لهذه الفلاتر.</p>;

						return (
							<div className={pView === 'grid' ? 'plist grid' : 'plist'}>
								{list.map(product => {
									const meta = admin.productMeta?.[product.id] ?? {};
									const cost = meta.costFils ?? admin.productCosts[product.id] ?? 0;
									const sale = saleOf(product);
									const margin = sale > 0 ? Math.round(((sale - cost) / sale) * 1000) / 10 : 0;
									const out = (product.stockCount ?? 0) <= 0;
									return (
								<article key={product.id} className="pcard">
									<div className="pcard-top">
										<div className="pcard-thumb">
											{product.image || meta.images?.[0] ? <img src={product.image || meta.images?.[0]} alt="" /> : <span className="pcard-thumb-empty">👗</span>}
											<label className="pcard-check">
												<input type="checkbox" checked={selected.includes(product.id)} onChange={() => toggleSelected(product.id)} aria-label="تحديد" />
											</label>
											<span className="pcard-state">
												{meta.draft ? 'مسودة' : out ? 'نفذ' : 'منشور'}
												{meta.draft ? '' : ' ✓'}
											</span>
										</div>
										<div className="pcard-info">
											<button
												type="button"
												className={meta.featured ? 'star on' : 'star'}
												onClick={() => void toggleFlag(product.id, 'featured', !meta.featured)}
												aria-label="مميز"
											>
												{meta.featured ? '★' : '☆'}
											</button>
											<b className="pcard-title">{product.title}</b>
											<span className="pcard-price">
												<small>BHD</small> <b dir="ltr">{(sale / 1000).toFixed(2)}</b>
											</span>
											<span className="pcard-meta">
												الشراء <b dir="ltr">{cost ? money(cost) : '—'}</b> · الهامش <b>{cost ? `${margin}%` : '—'}</b>
											</span>
											<span className="pcard-meta">
												SKU-{product.id.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase()} · بسيط 📦
											</span>
											<div className="pcard-foot">
												<button type="button" className="icon-btn" onClick={() => openWizardFor(product)} aria-label="تعديل">
													✏️
												</button>
												<button type="button" className="icon-btn" onClick={() => void duplicateProduct(product)} aria-label="نسخ">
													⧉
												</button>
												<button type="button" className="icon-btn danger" onClick={() => void removeProduct(product.id, product.title)} aria-label="حذف">
													🗑
												</button>
												<span className="pcard-stock">
													<i className="stock-dot" style={{ background: out ? '#b3261e' : '#059669' }} />
													متوفر <b>#{product.stockCount ?? 0}</b>
												</span>
											</div>
										</div>
									</div>

									{storeEdit?.id === product.id ? (
										<div className="pedit">
											<label className="field">
												<span>اسم المنتج في المتجر</span>
												<input type="text" value={storeEdit.name} onChange={e => setStoreEdit({ ...storeEdit, name: e.target.value })} />
											</label>
											<label className="field">
												<span>الوصف المختصر</span>
												<input
													type="text"
													value={storeEdit.description}
													onChange={e => setStoreEdit({ ...storeEdit, description: e.target.value })}
												/>
											</label>
											<label className="field">
												<span>حالة النشر في المتجر</span>
												<select value={storeEdit.status} onChange={e => setStoreEdit({ ...storeEdit, status: e.target.value as 'published' | 'draft' })}>
													<option value="published">منشور</option>
													<option value="draft">مسودة (مخفي)</option>
												</select>
											</label>
											<button type="button" className="wide" disabled={busy} onClick={() => void saveStoreProduct()}>
												حفظ في المتجر الحقيقي
											</button>
										</div>
									) : null}

									{editing === product.id ? (
										<div className="pedit">
											<label className="field">
												<span>١- اسم المنتج في المتجر</span>
												<input type="text" value={metaDraft.name} onChange={e => setMetaDraft({ ...metaDraft, name: e.target.value })} />
											</label>
											<label className="field">
												<span>٢- الوصف المختصر</span>
												<input type="text" value={metaDraft.description} onChange={e => setMetaDraft({ ...metaDraft, description: e.target.value })} />
											</label>
											<label className="field">
												<span>٣- حالة النشر في المتجر</span>
												<select value={metaDraft.status} onChange={e => setMetaDraft({ ...metaDraft, status: e.target.value as 'published' | 'draft' })}>
													<option value="published">منشور</option>
													<option value="draft">مسودة (مخفي)</option>
												</select>
											</label>
											<div className="prow">
												<label className="field">
													<span>٤- سعر البيع (د.ب)</span>
													<input type="number" step="0.001" value={metaDraft.price} onChange={e => setMetaDraft({ ...metaDraft, price: e.target.value })} />
												</label>
												<label className="field">
													<span>٥- سعر التكلفة (د.ب)</span>
													<input type="number" step="0.001" value={metaDraft.cost} onChange={e => setMetaDraft({ ...metaDraft, cost: e.target.value })} />
												</label>
											</div>
											<div className="prow">
												<label className="field">
													<span>٦- الوزن (كجم)</span>
													<input type="number" step="0.1" value={metaDraft.weight} onChange={e => setMetaDraft({ ...metaDraft, weight: e.target.value })} />
												</label>
												<div className="field">
													<span>٧- الفئات (يمكن اختيار أكثر من واحدة)</span>
													<div className="cat-multi">
														{(admin?.categories ?? []).filter(category => !category.parentId).map(parent => {
															const active = metaDraft.categoryIds.includes(parent.id);
															return (
																<button
																	key={parent.id}
																	type="button"
																	className={`cat-pick${active ? ' on' : ''}`}
																	onClick={() => setMetaDraft(current => ({
																		...current,
																		categoryIds: active ? current.categoryIds.filter(id => id !== parent.id) : [...current.categoryIds, parent.id],
																	}))}
																>
																	{active ? '✓ ' : ''}{parent.name}
																</button>
															);
														})}
													</div>
												</div>
											</div>

											<label className="field">
												<span>صور المنتج — يمكن اختيار أكثر من صورة</span>
												<input type="file" accept="image/*" multiple onChange={e => void readImages(e.target.files)} />
											</label>
											{metaDraft.images.length > 0 ? (
												<div className="img-grid">
													{metaDraft.images.map((src, index) => (
														<div key={`${index}-${src.slice(-12)}`} className="img-cell">
															<img src={src} alt="" />
															<button
																type="button"
																onClick={() => setMetaDraft({ ...metaDraft, images: metaDraft.images.filter((_, position) => position !== index) })}
																aria-label="حذف الصورة"
															>
																✕
															</button>
														</div>
													))}
												</div>
											) : null}
											<div className="toggles">
												<label>
													<input type="checkbox" checked={metaDraft.featured} onChange={e => setMetaDraft({ ...metaDraft, featured: e.target.checked })} />
													<span>منتج مميز ⭐ (يظهر في المميزة)</span>
												</label>
												<label>
													<input
														type="checkbox"
														checked={metaDraft.status === 'draft'}
														onChange={e => setMetaDraft({ ...metaDraft, status: e.target.checked ? 'draft' : 'published' })}
													/>
													<span>حفظ كمسودة (مخفي عن المتجر)</span>
												</label>
											</div>
											<button type="button" className="wide" disabled={busy} onClick={() => void saveMeta(product.id)}>
												حفظ التعديلات
											</button>
											{editing === product.id && product.urlHandle ? (
												<a className="wide ghost" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }} href={`/product/${product.urlHandle}`} target="_blank" rel="noreferrer">
													معاينة في المتجر ↗
												</a>
											) : null}
										</div>
									) : null}
								</article>
									);
								})}
							</div>
						);
					})()}
				</>
			) : null}

			{tab === 'expenses' && admin ? (
				<>
					<section className="card">
						<h2>سجل المصاريف</h2>
						<div className="filters">
							<input type="text" placeholder="البند (إعلانات، تغليف…)" value={expense.label} onChange={e => setExpense({ ...expense, label: e.target.value })} />
							<input type="number" step="0.001" placeholder="المبلغ د.ب" value={expense.amount} onChange={e => setExpense({ ...expense, amount: e.target.value })} />
							<select value={expense.category} onChange={e => setExpense({ ...expense, category: e.target.value as ExpenseEntry['category'] })}>
								{Object.entries(EXPENSE_LABELS).map(([key, label]) => (
									<option key={key} value={key}>
										{label}
									</option>
								))}
							</select>
							<button
								type="button"
								disabled={busy || !expense.label || !expense.amount}
								onClick={() =>
									void post({
										action: 'expense',
										expense: {
											date: new Date().toISOString().slice(0, 10),
											label: expense.label,
											amount: Math.round(Number(expense.amount) * 1000) || 0,
											category: expense.category,
										},
									}).then(() => {
										setExpense({ label: '', amount: '', category: expense.category });
										return load().then(() => flash('تم إضافة المصروف'));
									})
								}
							>
								إضافة مصروف
							</button>
						</div>

						{admin.expenses.length === 0 ? (
							<p className="empty">لا توجد مصاريف مسجلة بعد.</p>
						) : (
							admin.expenses.map(entry => (
								<div key={entry.id} className="line">
									<span>
										{entry.label} · <small>{EXPENSE_LABELS[entry.category]}</small>
									</span>
									<span dir="ltr">{money(entry.amount)}</span>
									<button type="button" onClick={() => void post({ action: 'expense-remove', expenseId: entry.id }).then(() => load())}>
										حذف
									</button>
								</div>
							))
						)}
					</section>
				</>
			) : null}

			{tab === 'reports' && stats ? (
				<>
					<section className="kpis">
						<article className="kpi">
							<span className="kpi-label">مبيعات الفترة ({range} يوم)</span>
							<b dir="ltr">{money(stats.currentRevenue)}</b>
							<span className={`kpi-change${stats.changePercent < 0 ? ' down' : ''}`}>مقارنة بالفترة السابقة {stats.changePercent}%</span>
						</article>
						<article className="kpi">
							<span className="kpi-label">تكلفة البضاعة المُباعة</span>
							<b dir="ltr">{money(stats.cogs)}</b>
						</article>
						<article className="kpi">
							<span className="kpi-label">رسوم بوابة الدفع</span>
							<b dir="ltr">{money(stats.paymentFees)}</b>
						</article>
						<article className="kpi">
							<span className="kpi-label">الشحن المحصّل</span>
							<b dir="ltr">{money(stats.shippingCollected)}</b>
						</article>
					</section>

					<section className="card">
						<h2>تصدير التقارير</h2>
						<button type="button" className="wide" onClick={exportCsv}>
							⬇️ تصدير الطلبات (Excel/CSV)
						</button>
					</section>

					<section className="card">
						<h2>ملخص شهري</h2>
						<table className="mini">
							<thead>
								<tr>
									<th>الشهر</th>
									<th>المبيعات</th>
									<th>الأرباح</th>
								</tr>
							</thead>
							<tbody>
								{stats.months.map(month => (
									<tr key={month.key}>
										<td>{month.label}</td>
										<td dir="ltr">{money(month.sales)}</td>
										<td dir="ltr">{money(month.profit)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</section>
				</>
			) : null}

			{tab === 'sales' && stats ? (() => {
				const PAY_LABELS: Record<string, { label: string; cls: string; counted: boolean }> = {
					paid: { label: 'CAPTURED', cls: 'cap', counted: true },
					completed: { label: 'CAPTURED', cls: 'cap', counted: true },
					shipped: { label: 'CAPTURED', cls: 'cap', counted: true },
					processing: { label: 'CAPTURED', cls: 'cap', counted: true },
					pending: { label: 'PENDING', cls: 'pen', counted: false },
					cancelled: { label: 'CANCELLED', cls: 'can', counted: false },
					returned: { label: 'REFUNDED', cls: 'can', counted: false },
					failed: { label: 'DECLINED', cls: 'dec', counted: false },
				};
				const rows = orders
					.map(order => {
						const info = PAY_LABELS[order.status] ?? { label: order.status.toUpperCase(), cls: 'pen', counted: false };
						const amount = (order.items ?? []).reduce((sum, item) => sum + item.priceInCents * item.quantity, 0);
						const customer = order.customer ?? {};
						const day = order.createdAt.slice(0, 10);
						return {
							number: order.number,
							day,
							email: String(customer.email ?? ''),
							name: String(customer.name ?? ''),
							phone: String(customer.phone ?? ''),
							status: info,
							amount,
						};
					})
					.sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : b.number - a.number));
				const filtered = rows.filter(row => {
					const query = salesQuery.trim().toLowerCase();
					if (query && !row.email.toLowerCase().includes(query) && !row.name.toLowerCase().includes(query)) return false;
					if (salesStatus !== 'all' && row.status.label !== salesStatus) return false;
					if (salesFrom && row.day < salesFrom) return false;
					if (salesTo && row.day > salesTo) return false;
					return true;
				});
				const listedTotal = rows.reduce((sum, row) => sum + row.amount, 0);
				const countedRows = rows.filter(row => row.status.counted);
				const countedTotal = countedRows.reduce((sum, row) => sum + row.amount, 0);
				const excludedRows = rows.filter(row => !row.status.counted);
				const excludedTotal = excludedRows.reduce((sum, row) => sum + row.amount, 0);
				const exportSalesCsv = () => {
					const csvRows = [
						['التاريخ', 'البريد الإلكتروني', 'الاسم', 'رقم الهاتف', 'حالة الدفع', 'المبلغ', 'الطريقة', 'الإيراد المحتسب', 'رقم الطلب'],
						...filtered.map(row => [
							row.day,
							row.email,
							row.name,
							row.phone,
							row.status.label,
							(row.amount / 1000).toFixed(3),
							'Tap للمدفوعات',
							row.status.counted ? (row.amount / 1000).toFixed(3) : '0.000',
							`#${row.number}`,
						]),
					];
					const csv = '\uFEFF' + csvRows.map(line => line.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
					const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
					const link = document.createElement('a');
					link.href = URL.createObjectURL(blob);
					link.download = 'sales.csv';
					link.click();
				};
				const statuses = ['CAPTURED', 'PENDING', 'CANCELLED', 'DECLINED', 'REFUNDED'];
				return (
					<div className="sl" dir="rtl">
						<header className="sl-head">
							<h1>المبيعات</h1>
							<p>عرض وإدارة مبيعات متجرك.</p>
						</header>

						<section className="sl-summary">
							<small>إجمالي الإيرادات (BHD)</small>
							<b dir="ltr">{(countedTotal / 1000).toFixed(3)}</b>
							<span>{countedRows.length} معاملة محسوبة من الإيرادات</span>
							<div className="sl-two">
								<div><small>إجمالي المبالغ المدرجة ({rows.length})</small><b dir="ltr">{(listedTotal / 1000).toFixed(3)}</b></div>
								<div><small>معاملات مستبعدة ({excludedRows.length})</small><b dir="ltr">{(excludedTotal / 1000).toFixed(3)}-</b></div>
							</div>
							<p className="sl-note">تُحتسب فقط المدفوعات المؤكدة المرتبطة بطلبات غير ملغاة. تشمل القيم جميع معاملات متجرك.</p>
						</section>

						<section className="sl-filter">
							<div className="cat-search">
								<Search size={18} aria-hidden />
								<input type="text" placeholder="ابحث بالبريد الإلكتروني..." value={salesQuery} onChange={event => setSalesQuery(event.target.value)} />
							</div>
							<select aria-label="كل الحالات" value={salesStatus} onChange={event => setSalesStatus(event.target.value)}>
								<option value="all">كل الحالات</option>
								{statuses.map(status => <option key={status} value={status}>{status}</option>)}
							</select>
							<select aria-label="كل العملات" value="BHD" onChange={() => undefined}>
								<option value="BHD">كل العملات (BHD)</option>
							</select>
							<button type="button" className="sl-csv" onClick={exportSalesCsv}>⬇ تصدير CSV</button>
							<div className="sl-dates">
								<label><span>من تاريخ:</span><input type="date" value={salesFrom} onChange={event => setSalesFrom(event.target.value)} /></label>
								<label><span>إلى تاريخ:</span><input type="date" value={salesTo} onChange={event => setSalesTo(event.target.value)} /></label>
							</div>
						</section>

						<section className="sl-table">
							<h2>سجل المدفوعات ومحاولات الدفع</h2>
							<div className="sl-scroll">
								<table>
									<thead>
										<tr>
											<th>تاريخ</th>
											<th>البريد الإلكتروني</th>
											<th>الاسم</th>
											<th>رقم الهاتف</th>
											<th>حالة الدفع</th>
											<th>المبلغ</th>
											<th>الطريقة</th>
											<th>الإيراد المحتسب</th>
											<th>تفاصيل الطلب</th>
										</tr>
									</thead>
									<tbody>
										{filtered.length === 0 ? (
											<tr><td colSpan={9} className="sl-empty">لا توجد معاملات مطابقة.</td></tr>
										) : filtered.map(row => (
											<tr key={row.number}>
												<td dir="ltr">{row.day}</td>
												<td dir="ltr">{row.email || '—'}</td>
												<td>{row.name || '—'}</td>
												<td dir="ltr">{row.phone || '—'}</td>
												<td><span className={`sl-badge ${row.status.cls}`}>{row.status.label}</span></td>
												<td dir="ltr">{(row.amount / 1000).toFixed(3)} BHD</td>
												<td>تاب للمدفوعات</td>
												<td dir="ltr">{row.status.counted ? `${(row.amount / 1000).toFixed(3)} BHD` : '0.000 BHD'}</td>
												<td><button type="button" className="sl-link" onClick={() => setTab('orders')}>#{row.number}</button></td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</section>
					</div>
				);
			})() : null}

			{tab === 'customers' ? (
				<>
					<h1 className="admin-hello">العملاء</h1>
					<p className="admin-hello-sub">قاعدة عملائك مبنية من طلباتك — أكثر عميلة شراءً، وعدد طلباتها، ودولتها.</p>
					{(() => {
						const map = new Map<string, { name: string; country: string; orders: number; total: number; last: string }>();
						for (const order of orders) {
							const name = String(order.customer?.name ?? '—');
							if (name.startsWith('تجربة')) continue;
							const key = `${name}|${String(order.customer?.phone ?? '')}`;
							const entry = map.get(key) ?? { name, country: String(order.customer?.country ?? '—'), orders: 0, total: 0, last: order.createdAt };
							entry.orders += 1;
							entry.total += orderTotal(order);
							if (new Date(order.createdAt) > new Date(entry.last)) entry.last = order.createdAt;
							map.set(key, entry);
						}
						const list = [...map.values()].sort((a, b) => b.total - a.total);
						if (list.length === 0) return <p className="empty">لا يوجد عملاء حقيقيون بعد (الطلبات التجريبية مستثناة).</p>;
						return list.map(customer => (
							<article key={`${customer.name}-${customer.last}`} className="pcard">
								<div className="pcard-info">
									<b className="pcard-title">👤 {customer.name}</b>
									<span className="pcard-meta">
										{customer.country} · {customer.orders} طلب · آخر طلب{' '}
										<span dir="ltr">{new Date(customer.last).toLocaleDateString('en-GB')}</span>
									</span>
									<span className="pcard-meta">
										إجمالي مشترياتها <b dir="ltr">{money(customer.total)}</b>
									</span>
								</div>
							</article>
						));
					})()}
				</>
			) : null}

						{tab === 'content' ? (() => {
				const pages = admin?.pages ?? [];
				const typeMeta: Record<string, { label: string; cls: string }> = {
					general: { label: 'صفحة عامة', cls: 'gen' },
					terms: { label: 'الشروط والأحكام', cls: 'terms' },
					privacy: { label: 'الخصوصية', cls: 'priv' },
					shipping: { label: 'سياسة الشحن', cls: 'ship' },
					returns: { label: 'سياسة عامة', cls: 'ret' },
					faq: { label: 'الأسئلة الشائعة', cls: 'faq' },
				};
				const hijri = (date: string) => {
					try {
						return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));
					} catch {
						return date.slice(0, 10);
					}
				};

				if (contentTab === 'editor' && pageDraft) {
					return (
						<div className="pg" dir="rtl">
							<header className="pg-head">
								<button
									type="button"
									className="pg-back"
									onClick={() => {
										setContentTab('list');
										setPageEditId(null);
									}}
								>
									رجوع للصفحات ←
								</button>
								<h1>{pageEditId ? 'تعديل الصفحة' : 'إنشاء صفحة'}</h1>
							</header>
							<button type="button" className="pg-save" disabled={busy} onClick={() => void savePageDraft()}>
								<Check size={17} aria-hidden /> حفظ التعديلات
							</button>

							<div className="pg-tabs">
								<button type="button" className={pageView === 'content' ? 'on' : ''} onClick={() => setPageView('content')}>
									<FileText size={15} aria-hidden /> محتوى الصفحة
								</button>
								<button type="button" className={pageView === 'seo' ? 'on' : ''} onClick={() => setPageView('seo')}>
									<Search size={15} aria-hidden /> إعدادات الصفحة (SEO والثقة)
								</button>
							</div>

							{pageView === 'content' ? (
								<>
									<section className="gp-card">
										<header className="gp-head">
											<span className="gp-head-ico" aria-hidden><Sparkles size={20} /></span>
											<div>
												<h2>نمط تحرير الصفحة</h2>
												<p>اختر بين المحرر التقليدي أو البنّاء المرئي.</p>
											</div>
										</header>
										<div className="gp-body">
											<div className="pg-modes">
												<button type="button" className="pg-mode on"><FileText size={15} aria-hidden /> محرر النصوص</button>
												<button type="button" className="pg-mode" onClick={() => flash('البنّاء المرئي غير متاح حالياً')}><Sparkles size={15} aria-hidden /> البنّاء المرئي</button>
											</div>
											<div className="pg-langrow">
												<div className="gp-lang-tabs">
													<button type="button" className={pageLang === 'ar' ? 'on' : ''} onClick={() => setPageLang('ar')}>العربية</button>
													<button type="button" className={pageLang === 'en' ? 'on' : ''} onClick={() => setPageLang('en')}>الإنجليزية</button>
												</div>
												<button
													type="button"
													className="gp-translate"
													onClick={() => setPageDraft({ ...pageDraft, bodyEn: pageDraft.body, seoTitle: pageDraft.seoTitle || pageDraft.title })}
												>
													<Languages size={15} aria-hidden /> ترجمة من الإنجليزية
												</button>
											</div>
											<div className="gp-field">
												<label className="gp-label" htmlFor="pg-title">{pageLang === 'ar' ? 'عنوان الصفحة' : 'Page title'} <span className="req">*</span></label>
												<input
													id="pg-title"
													type="text"
													className="gp-input"
													dir={pageLang === 'en' ? 'ltr' : 'rtl'}
													placeholder="مثال: سياسة الشحن والتوصيل"
													value={pageDraft.title}
													onChange={event => setPageDraft({ ...pageDraft, title: event.target.value })}
												/>
											</div>
											<div className="gp-field">
												<span className="gp-label">المحتوى</span>
												<div className="pg-editor">
													<div className="pg-toolbar" aria-hidden>
														<button type="button" tabIndex={-1}><Plus size={15} /></button>
														<span>Default Size</span>
														<span>Normal</span>
														<button type="button" tabIndex={-1}><b>B</b></button>
														<button type="button" tabIndex={-1}><i>I</i></button>
													</div>
													<textarea
														rows={10}
														className="pg-text"
														placeholder="اكتب محتوى الصفحة هنا..."
														dir={pageLang === 'en' ? 'ltr' : 'rtl'}
														value={pageLang === 'en' ? pageDraft.bodyEn : pageDraft.body}
														onChange={event => setPageDraft({ ...pageDraft, [pageLang === 'en' ? 'bodyEn' : 'body']: event.target.value })}
													/>
													<div className="pg-count">
														<span>RICH TEXT</span>
														<span>
															words - {((pageLang === 'en' ? pageDraft.bodyEn : pageDraft.body).trim().match(/\S+/g) ?? []).length} words -{' '}
															{(pageLang === 'en' ? pageDraft.bodyEn : pageDraft.body).length} characters
														</span>
													</div>
												</div>
											</div>
										</div>
									</section>
								</>
							) : (
								<section className="gp-card">
									<header className="gp-head">
										<span className="gp-head-ico" aria-hidden><Search size={20} /></span>
										<div>
											<h2>إعدادات الصفحة</h2>
											<p>الرابط، النوع، حالة النشر، وبيانات محركات البحث.</p>
										</div>
									</header>
									<div className="gp-body">
										<div className="gp-box">
											<label className="gp-label" htmlFor="pg-slug">الرابط (Slug)</label>
											<input id="pg-slug" type="text" dir="ltr" className="gp-input" value={pageDraft.slug} onChange={event => setPageDraft({ ...pageDraft, slug: event.target.value })} placeholder="policy-name" />
											<p className="gp-hint">يظهر الرابط بصيغة /p/اسم-الصفحة</p>
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="pg-type">نوع الصفحة</label>
											<select id="pg-type" className="gp-select" value={pageDraft.type} onChange={event => setPageDraft({ ...pageDraft, type: event.target.value })}>
												<option value="general">صفحة عامة</option>
												<option value="terms">الشروط والأحكام</option>
												<option value="privacy">الخصوصية</option>
												<option value="shipping">سياسة الشحن</option>
												<option value="returns">سياسة الاسترجاع</option>
												<option value="faq">الأسئلة الشائعة</option>
											</select>
										</div>
										<label className="bn-check">
											<span>منشورة</span>
											<input type="checkbox" checked={pageDraft.published} onChange={event => setPageDraft({ ...pageDraft, published: event.target.checked })} />
										</label>
										<label className="bn-check">
											<span>معروضة في الفوتر</span>
											<input type="checkbox" checked={pageDraft.inFooter} onChange={event => setPageDraft({ ...pageDraft, inFooter: event.target.checked })} />
										</label>
										<div className="gp-box">
											<label className="gp-label" htmlFor="pg-seotitle">عنوان SEO</label>
											<input id="pg-seotitle" type="text" className="gp-input" value={pageDraft.seoTitle} onChange={event => setPageDraft({ ...pageDraft, seoTitle: event.target.value })} />
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="pg-seodesc">وصف SEO</label>
											<textarea id="pg-seodesc" rows={3} className="gp-input gp-textarea" value={pageDraft.seoDescription} onChange={event => setPageDraft({ ...pageDraft, seoDescription: event.target.value })} />
										</div>
									</div>
								</section>
							)}
						</div>
					);
				}

				const filteredPages = pages.filter(page => !pageQuery.trim() || page.title.toLowerCase().includes(pageQuery.trim().toLowerCase()));
				const visiblePages = filteredPages.slice(0, pageSize);
				return (
					<div className="pg" dir="rtl">
						<header className="pg-head">
							<div className="pg-title">
								<h1>إدارة صفحات المحتوى</h1>
								<p>إنشاء وتخصيص صفحات المتجر، الشروط والأحكام، سياسات الخصوصية، وصفحات الهبوط.</p>
							</div>
						</header>
						<button type="button" className="pg-new" onClick={() => openPageEditor(null)}>
							<Plus size={17} aria-hidden /> إنشاء صفحة جديدة
						</button>

						<div className="pg-stats">
							<div className="pg-stat">
								<span className="pg-stat-ico"><FileText size={18} /></span>
								<small>إجمالي الصفحات</small>
								<b>{pages.length}</b>
							</div>
							<div className="pg-stat green">
								<span className="pg-stat-ico"><Check size={18} /></span>
								<small>الصفحات المنشورة</small>
								<b>{pages.filter(page => page.published).length}</b>
							</div>
							<div className="pg-stat yellow">
								<span className="pg-stat-ico"><Clock size={18} /></span>
								<small>المسودات</small>
								<b>{pages.filter(page => !page.published).length}</b>
							</div>
							<div className="pg-stat blue">
								<span className="pg-stat-ico"><Globe size={18} /></span>
								<small>معروضة بالفوتر</small>
								<b>{pages.filter(page => page.inFooter).length}</b>
							</div>
						</div>

						<section className="pg-list">
							<div className="pg-list-head">
								<span className="pg-list-ico" aria-hidden><FileText size={18} /></span>
								<h2>قائمة الصفحات</h2>
							</div>
							<div className="cat-search pg-search">
								<Search size={18} aria-hidden />
								<input type="text" placeholder="ابحث بالعنوان..." value={pageQuery} onChange={event => setPageQuery(event.target.value)} />
							</div>
							<div className="pg-thead">
								<span>عنوان الصفحة</span>
								<span>نوع الصفحة</span>
								<span>حالة النشر</span>
								<span>تاريخ الإنشاء</span>
							</div>
							{visiblePages.length === 0 ? (
								<div className="cat-empty">لا توجد صفحات مطابقة.</div>
							) : (
								visiblePages.map(page => {
									const meta = typeMeta[page.type] ?? typeMeta.general;
									return (
										<div key={page.id} className="pg-row">
											<button type="button" className="pg-row-title" onClick={() => openPageEditor(page.id)}>
												<b>{page.title}</b>
												<small dir="ltr">/p/{page.slug}</small>
											</button>
											<span className={`pg-type ${meta.cls}`}>{meta.label}</span>
											<span className={page.published ? 'pg-state on' : 'pg-state'}>{page.published ? 'منشور' : 'مسودة'}</span>
											<span className="pg-date">{hijri(page.createdAt)}</span>
											<button
												type="button"
												className="pg-del"
												aria-label="حذف الصفحة"
												onClick={() => {
													if (window.confirm(`حذف صفحة ${page.title}؟`)) void post({ action: 'page-delete', id: page.id }).then(() => load());
												}}
											>
												<Trash2 size={16} />
											</button>
										</div>
									);
								})
							)}
							<footer className="cat-foot pg-foot">
								<p>عرض 1 إلى {visiblePages.length} من {filteredPages.length} نتيجة</p>
								<div className="cat-pager">
									<button type="button" disabled>السابق</button>
									<button type="button" disabled>التالي</button>
									<select aria-label="عدد الصفوف" value={pageSize} onChange={event => setPageSize(Number(event.target.value))}>
										<option value={15}>15</option>
										<option value={30}>30</option>
										<option value={50}>50</option>
									</select>
								</div>
							</footer>
						</section>
					</div>
				);
			})() : null}

			{tab === 'ai' ? (() => {
				const agent = AI_AGENTS.find(item => item.key === aiAgentKey) ?? null;
				if (!agent) {
					return (
						<div className="aiw" dir="rtl">
							<header className="aiw-top">
								<span className="aiw-brand">
									<span className="aiw-spark" aria-hidden><Sparkles size={20} /></span>
									<span className="aiw-brand-text">
										<b>مساحة Alaeen الذكية</b>
										<small>فريقك، في مكان واحد</small>
									</span>
								</span>
								<span className="aiw-tools">
									<span className={aiCfg.enabled ? 'aiw-coin on' : 'aiw-coin'}><Sparkles size={14} aria-hidden /> {aiCfg.enabled ? 'متصل' : 'غير مربوط'}</span>
									<button type="button" className="aiw-plus-btn" aria-label="إضافة"><Plus size={18} /></button>
								</span>
							</header>
							<h1 className="aiw-h1">ما الذي تريد إنجازه في متجرك؟</h1>
							<p className="aiw-sub">اختر المساعد المناسب للمنتجات أو المبيعات أو إعدادات متجرك.</p>
							<div className="aiw-cards">
								{AI_AGENTS.map(item => (
									<button
										key={item.key}
										type="button"
										className={`aiw-card tone-${item.tone}`}
										onClick={() => {
											setAiAgentKey(item.key);
											setAiMessages([]);
											setAiInput('');
										}}
									>
										<span className="aiw-card-top">
											<span className={`aiw-avatar tone-${item.tone}`}>{item.avatar === 'girl' ? <GirlAvatar /> : <BoyAvatar />}</span>
											<span className="aiw-card-text">
												<b>{item.name}</b>
												<small>{item.role}</small>
											</span>
											<span className="aiw-chip-ico" aria-hidden>{item.icon}</span>
										</span>
										<span className="aiw-chips">
											{item.chips.map(chip => (
												<i key={chip}>{chip}</i>
											))}
										</span>
										<span className="aiw-card-foot">
											<span className="aiw-arrow" aria-hidden>↖</span>
											<span>ابدأ مع {item.name}</span>
										</span>
									</button>
								))}
							</div>
							<p className="aiw-hint">ستراجع التغييرات المقترحة قبل الموافقة على تنفيذها.</p>
							<p className="aiw-disclaimer">قد يرتكب الذكاء الاصطناعي أخطاء. تحقق من المعلومات المهمة.</p>
						</div>
					);
				}
				return (
					<div className="aiw" dir="rtl">
						<header className="aiw-top">
							<span className="aiw-brand">
								<span className={`aiw-avatar sm tone-${agent.tone}`}>{agent.avatar === 'girl' ? <GirlAvatar /> : <BoyAvatar />}</span>
								<span className="aiw-brand-text">
									<b>{agent.name}</b>
									<small>{agent.role}</small>
								</span>
							</span>
							<button
								type="button"
								className="aiw-plus-btn"
								aria-label="رجوع إلى المساعدين"
								onClick={() => {
									setAiAgentKey(null);
									setAiMessages([]);
								}}
							>
								✕
							</button>
						</header>

						{aiMessages.length === 0 ? (
							<>
								<div className="aiw-hero">
									<span className={`aiw-avatar lg tone-${agent.tone}`}>{agent.avatar === 'girl' ? <GirlAvatar /> : <BoyAvatar />}</span>
									<h1 className="aiw-h1">كيف يساعدك {agent.name} اليوم؟</h1>
									<p className="aiw-sub">{agent.role}</p>
									<p className="aiw-idea">فكرة واحدة تكفي للبداية</p>
									<div className="aiw-sugs">
										{agent.suggestions.map(suggestion => (
											<button key={suggestion} type="button" className="aiw-sug" onClick={() => void sendAi(suggestion)}>
												<span className="aiw-arrow" aria-hidden>↖</span>
												<span className="aiw-sug-text">{suggestion}</span>
												<span className="aiw-sug-ico" aria-hidden>{agent.icon}</span>
											</button>
										))}
									</div>
									<p className="aiw-hint">ستراجع التغييرات المقترحة قبل الموافقة على تنفيذها.</p>
								</div>
							</>
						) : (
							<div className="aiw-chat">
								{aiMessages.map((message, index) => (
									<div key={index} className={message.role === 'user' ? 'aiw-msg user' : 'aiw-msg bot'}>
										<p>{message.text}</p>
										{message.items && message.items.length > 0 ? (
											<ul>
												{message.items.map((entry, itemIndex) => (
													<li key={itemIndex}>{entry}</li>
												))}
											</ul>
										) : null}
									</div>
								))}
								{aiBusy ? (
									<div className="aiw-msg bot typing" aria-label="جارٍ الكتابة">
										<i />
										<i />
										<i />
									</div>
								) : null}
							</div>
						)}

						<form
							className="aiw-composer"
							onSubmit={event => {
								event.preventDefault();
								void sendAi(aiInput);
							}}
						>
							<textarea
								rows={2}
								placeholder={`اكتب رسالتك لـ ${agent.name}...`}
								value={aiInput}
								onChange={event => setAiInput(event.target.value)}
							/>
							<div className="aiw-composer-row">
								<button type="button" className="aiw-mic" aria-label="تسجيل صوتي">
									<Mic size={19} />
								</button>
								<select className="aiw-mode" aria-label="قوة الطلب" value="medium" onChange={() => undefined}>
									<option value="medium">متوسط</option>
									<option value="high">دقيق</option>
								</select>
								<button type="button" className="aiw-plus-btn" aria-label="إرفاق">
									<Plus size={18} />
								</button>
								{aiBusy ? (
									<button type="button" className="aiw-stop" aria-label="إيقاف" onClick={stopAi}>
										<i aria-hidden />
									</button>
								) : (
									<button type="submit" className="aiw-send" disabled={!aiInput.trim()}>
										إرسال
									</button>
								)}
							</div>
						</form>
						<p className="aiw-disclaimer">قد يرتكب الذكاء الاصطناعي أخطاء. تحقق من المعلومات المهمة.</p>
					</div>
				);
			})() : null}

			{tab === 'settings' ? (
				<div className="st-head" dir="rtl">
					<h1>إعدادات المتجر</h1>
					<p>التحكم في تشغيل المتجر، المنتجات، الدفع، الواتساب، والهوية التجارية في مكان واحد.</p>
					<div className="st-tabs">
						{(
							[
								['store', 'تشغيل المتجر', <SlidersHorizontal key="i" size={16} />],
								['checkout', 'إتمام الطلب والتوصيل', <ShoppingCart key="i" size={16} />],
								['invoices', 'الفواتير', <Receipt key="i" size={16} />],
								['languages', 'اللغات والموقع', <Languages key="i" size={16} />],
								['inventory', 'المنتجات والمخزون', <Package key="i" size={16} />],
								['whatsapp', 'الواتساب والتواصل', <MessageCircle key="i" size={16} />],
								['storeinfo', 'بيانات المتجر', <Store key="i" size={16} />],
								['brand', 'العلامة التجارية', <Palette key="i" size={16} />],
							] as const
						).map(([key, label, icon]) => {
							const active = key === 'checkout' ? settingsTab === 'shipping' : settingsTab === 'general' && genTab === key;
							return (
								<button
									key={key}
									type="button"
									className={active ? 'on' : ''}
									onClick={() => {
										if (key === 'checkout') {
											setSettingsTab('shipping');
											return;
										}
										setSettingsTab('general');
										setGenTab(key);
									}}
								>
									{icon}
									<span>{label}</span>
								</button>
							);
						})}
					</div>
				</div>
			) : null}

						{tab === 'settings' && settingsTab === 'payment' ? (
				<div className="st-page" dir="rtl">
					<section className="cp-card">
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<span className="cp-row-ico" aria-hidden><Receipt size={16} /></span>
									<div>
										<b>الدفع عبر رابط</b>
										<label>أظهر هذا الخيار عند الدفع وأرسل للعميل رابطاً من البنك أو مزود الدفع.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={payCfg.payByLink}
									aria-label="الدفع عبر رابط"
									className={payCfg.payByLink ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setPayCfg({ ...payCfg, payByLink: !payCfg.payByLink })}
								>
									<i />
								</button>
							</div>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<span className="cp-row-ico" aria-hidden><Users size={16} /></span>
									<div>
										<b>دع شخصاً آخر يدفع عني</b>
										<label>اسمح للعملاء بإنشاء رابط لشخص آخر للدفع باستخدام طرق الدفع الإلكتروني المدعومة في متجرك.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={payCfg.thirdPartyPay}
									aria-label="دع شخصاً آخر يدفع عني"
									className={payCfg.thirdPartyPay ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setPayCfg({ ...payCfg, thirdPartyPay: !payCfg.thirdPartyPay })}
								>
									<i />
								</button>
							</div>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-card-head">
							<span className="ico" aria-hidden><Globe size={20} /></span>
							<div>
								<h3>تاب للمدفوعات <span className="st-pill">tap</span></h3>
								<p>مع تاب تخطى كل الحدود بأعمالك من خلال منتجاتنا التي تسهل عليك استلام المدفوعات.</p>
							</div>
							<button type="button" className="cp-newbtn st-mini" onClick={() => setTapSheet(true)}>
								{payCfg.tapEnabled ? 'إدارة المفاتيح' : 'إعداد'}
							</button>
						</div>
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div>
										<b>مفعل</b>
										<label>استقبل المدفوعات الإلكترونية عبر تاب.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={payCfg.tapEnabled}
									aria-label="تفعيل تاب"
									className={payCfg.tapEnabled ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setPayCfg({ ...payCfg, tapEnabled: !payCfg.tapEnabled })}
								>
									<i />
								</button>
							</div>
							<div className="st-chips">
								{['BHD', 'QAR', 'KWD', 'AED', 'SAR', 'OMR'].map(code => (
									<span key={code} className="st-chip" dir="ltr">{code}</span>
								))}
							</div>
							<div className="st-kv">
								<span>المفتاح القابل للنشر</span>
								<span className="st-link" dir="ltr">{payCfg.tapPublicKey ? `${payCfg.tapPublicKey.slice(0, 12)}…` : 'غير مضاف'}</span>
							</div>
							<div className="st-kv">
								<a className="st-ext" href="https://tap.company" target="_blank" rel="noreferrer">زيارة الموقع الرسمي ↗</a>
								<span className="st-ready"><i aria-hidden /> {payCfg.tapPublicKey && payCfg.tapSecretKey ? 'جاهز للاستخدام' : 'بحاجة إلى المفاتيح'}</span>
							</div>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<span className="cp-row-ico" aria-hidden><Wallet size={16} /></span>
									<div>
										<b>الدفع عند الاستلام COD</b>
										<label>استقبل الدفع عند تسليم الطلب.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={payCfg.cod}
									aria-label="الدفع عند الاستلام"
									className={payCfg.cod ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setPayCfg({ ...payCfg, cod: !payCfg.cod })}
								>
									<i />
								</button>
							</div>
						</div>
					</section>

					<button type="button" className="cp-primary" disabled={busy} onClick={() => void savePayment()}>
						حفظ التغييرات
					</button>

					{tapSheet ? (
						<div className="sheet-back" onClick={() => setTapSheet(false)}>
							<div className="sheet" dir="rtl" role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}>
								<span className="sheet-grip" aria-hidden />
								<header className="sheet-head">
									<div>
										<h2>تاب للمدفوعات</h2>
										<p>مع تاب تخطى كل الحدود بأعمالك من خلال منتجاتنا التي تسهّل عليك استلام المدفوعات الرقمية في الإمارات والخليج والعالم.</p>
									</div>
									<span className="sheet-ico" aria-hidden><Globe size={22} /></span>
								</header>
								<div className="sheet-body">
									<div className="gp-box">
										<label className="gp-label" htmlFor="tap-secret">
											<span className="req">*</span> المفتاح السري
											<button
												type="button"
												className="sheet-eye"
												aria-label="إظهار أو إخفاء المفتاح السري"
												onClick={() => setShowTapSecret(value => !value)}
											>
												{showTapSecret ? <EyeOff size={17} /> : <Eye size={17} />}
											</button>
										</label>
										<input
											id="tap-secret"
											type={showTapSecret ? 'text' : 'password'}
											dir="ltr"
											autoComplete="off"
											className="gp-input"
											placeholder="sk_..."
											value={payCfg.tapSecretKey}
											onChange={e => setPayCfg({ ...payCfg, tapSecretKey: e.target.value })}
										/>
										<label className="gp-label" htmlFor="tap-public">
											<span className="req">*</span> المفتاح القابل للنشر
										</label>
										<input
											id="tap-public"
											type="text"
											dir="ltr"
											autoComplete="off"
											className="gp-input"
											placeholder="pk_live_..."
											value={payCfg.tapPublicKey}
											onChange={e => setPayCfg({ ...payCfg, tapPublicKey: e.target.value })}
										/>
									</div>
								</div>
								<footer className="sheet-foot">
									<button type="button" className="sheet-cancel" onClick={() => setTapSheet(false)}>
										إلغاء
									</button>
									<button
										type="button"
										className="sheet-save"
										disabled={busy || !payCfg.tapPublicKey.trim() || !payCfg.tapSecretKey.trim()}
										onClick={() => {
											const next = { ...payCfg, tapEnabled: true };
											setPayCfg(next);
											void savePayment(next).then(() => setTapSheet(false));
										}}
									>
										<SettingsIcon size={16} aria-hidden /> حفظ وتفعيل
									</button>
								</footer>
							</div>
						</div>
					) : null}
				</div>
			) : null}

			{tab === 'settings' && settingsTab === 'shipping' ? (
				<div className="st-page" dir="rtl">
					<section className="cp-card">
						<div className="cp-card-head">
							<span className="ico" aria-hidden><Truck size={20} /></span>
							<div>
								<h3>كيف يتم الطلب؟</h3>
								<p>تجربة الطلب، الدول، طرق التوصيل، الاستلام، والمواعيد في مكان واحد.</p>
							</div>
						</div>
						<div className="cp-body">
							{(
								[
									['single', 'صفحة واحدة', 'البيانات والشحن والدفع معاً'],
									['steps', 'ثلاث خطوات', 'بيانات العميل ← الشحن والدفع ← المراجعة'],
									['pickup', 'طريقة الاستلام والموعد أولاً', 'التوصيل أو الاستلام والموعد ← بيانات العميل ← الدفع'],
								] as const
							).map(([key, title, desc]) => (
								<button
									key={key}
									type="button"
									className={shipCfg.flow === key ? 'st-radio on' : 'st-radio'}
									onClick={() => setShipCfg({ ...shipCfg, flow: key })}
								>
									<span className="st-radio-dot" aria-hidden>{shipCfg.flow === key ? <Check size={13} /> : null}</span>
									<span className="st-radio-text">
										<b>{title}</b>
										<small>{desc}</small>
									</span>
								</button>
							))}
							<p className="st-note">الشحن حسب عنوان العميل. المواعيد متوقفة في هذه التجربة، وتبقى إعداداتها محفوظة.</p>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-card-head">
							<div className="st-grow">
								<h3>الدول وطرق الشحن</h3>
							</div>
							<button type="button" className="cp-newbtn st-mini" onClick={() => flash('إضافة طريقة شحن تتم من لوحة لاما')}>
								<Plus size={15} aria-hidden /> إضافة طريقة شحن
							</button>
						</div>
						<div className="cp-body">
							{shipCfg.countries.map((country, index) => (
								<div key={country.name} className="st-country">
									<div className="st-country-main">
										<b>{country.name}</b>
										<small>{country.cities.join('، ')}</small>
									</div>
									<div className="st-country-tools">
										<button type="button" aria-label="تعديل" onClick={() => flash('تعديل المدن متاح من لوحة لاما')}>
											<Pencil size={15} />
										</button>
										<button
											type="button"
											aria-label="حذف"
											onClick={() => setShipCfg({ ...shipCfg, countries: shipCfg.countries.filter((_, itemIndex) => itemIndex !== index) })}
										>
											<Trash2 size={15} />
										</button>
									</div>
								</div>
							))}
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-card-head">
							<span className="ico" aria-hidden><Truck size={20} /></span>
							<div>
								<h3>شركة الشحن المحلية (داخل البحرين)</h3>
								<p>شركة التوصيل اللي توصل طلبات البحرين — الاسم والرسوم ومدة التوصيل تظهر للزبون في صفحة الدفع.</p>
							</div>
						</div>
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div>
										<b>تفعيل شركة الشحن المحلية</b>
										<label>عند التفعيل تُطبَّق رسوم التوصيل المحلي المحفوظة أدناه في صفحة الدفع.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.localCarrier.enabled}
									aria-label="تفعيل شركة الشحن المحلية"
									className={shipCfg.localCarrier.enabled ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, enabled: !shipCfg.localCarrier.enabled } })}
								>
									<i />
								</button>
							</div>
							<div className="st-row2">
								<div className="gp-field">
									<span className="gp-label">اسم شركة الشحن</span>
									<input type="text" className="gp-input" placeholder="مثال: مندوب توصيل البحرين" value={shipCfg.localCarrier.name} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, name: e.target.value } })} />
								</div>
								<div className="gp-field">
									<span className="gp-label">رقم التواصل / واتساب الشركة</span>
									<input type="text" dir="ltr" className="gp-input" placeholder="+973 3x xxx xxx" value={shipCfg.localCarrier.phone} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, phone: e.target.value } })} />
								</div>
							</div>
							<div className="st-row2">
								<div className="gp-field">
									<span className="gp-label">سعر التوصيل داخل البحرين (د.ب)</span>
									<input type="text" inputMode="decimal" dir="ltr" className="gp-input" value={shipCfg.localCarrier.fee} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, fee: e.target.value } })} />
								</div>
								<div className="gp-field">
									<span className="gp-label">مدة التوصيل</span>
									<input type="text" className="gp-input" placeholder="1-3 أيام عمل" value={shipCfg.localCarrier.days} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, days: e.target.value } })} />
								</div>
							</div>
							<div className="gp-field">
								<span className="gp-label">ملاحظة تظهر للزبون (اختياري)</span>
								<input type="text" className="gp-input" placeholder="مثال: التوصيل إلى باب المنزل" value={shipCfg.localCarrier.note} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, note: e.target.value } })} />
							</div>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-card-head">
							<span className="ico" aria-hidden><Truck size={20} /></span>
							<div>
								<h3>ربط API شركة الشحن</h3>
								<p>إذا شركة الشحن توفر API أو مفاتيح ربط، خزنها هنا (الرابط، المفتاح، رقم الحساب/المندوب).</p>
							</div>
						</div>
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div>
										<b>تفعيل ربط API الشركة</b>
										<label>يبقى الربط محفوظاً حتى تتوفر مفاتيح الشركة.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.localCarrier.apiEnabled}
									aria-label="تفعيل ربط API الشركة"
									className={shipCfg.localCarrier.apiEnabled ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, apiEnabled: !shipCfg.localCarrier.apiEnabled } })}
								>
									<i />
								</button>
							</div>
							<div className="gp-field">
								<span className="gp-label">رابط API الشركة (Endpoint)</span>
								<input type="text" dir="ltr" className="gp-input" placeholder="https://api.carrier.com/v1" value={shipCfg.localCarrier.apiUrl} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, apiUrl: e.target.value } })} />
							</div>
							<div className="st-row2">
								<div className="gp-field">
									<span className="gp-label">مفتاح API (Token / Key)</span>
									<input type="text" dir="ltr" className="gp-input" placeholder="API key" value={shipCfg.localCarrier.apiKey} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, apiKey: e.target.value } })} />
								</div>
								<div className="gp-field">
									<span className="gp-label">رقم الحساب / المندوب / المتجر</span>
									<input type="text" dir="ltr" className="gp-input" placeholder="Account or pickup ID" value={shipCfg.localCarrier.apiAccount} onChange={e => setShipCfg({ ...shipCfg, localCarrier: { ...shipCfg.localCarrier, apiAccount: e.target.value } })} />
								</div>
							</div>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-body">
							<h3 className="st-h3">ترتيب أقسام إتمام الطلب</h3>
							<p className="st-note">اسحب المقبض لترتيب الأقسام داخل الصفحة. البيانات والشحن والدفع في مكان واحد.</p>
							<div className="st-steps">
								{['بيانات العميل', 'العنوان', 'الحقول الإضافية', 'الشحن', 'الدفع', 'ملاحظات الطلب'].map(step => (
									<div key={step} className="st-step">
										<GripVertical size={16} aria-hidden />
										<span>{step}</span>
									</div>
								))}
							</div>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div>
										<b>طلبات الهدايا</b>
										<label>بيانات المستلم ضمن خطوات الطلب الجارية.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.giftOrders}
									aria-label="طلبات الهدايا"
									className={shipCfg.giftOrders ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, giftOrders: !shipCfg.giftOrders })}
								>
									<i />
								</button>
							</div>
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div>
										<b>إتاحة بطاقات الإهداء</b>
										<label>يمكن للمشتري إضافة بطاقة ورسالة اختيارية.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.giftCards}
									aria-label="إتاحة بطاقات الإهداء"
									className={shipCfg.giftCards ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, giftCards: !shipCfg.giftCards })}
								>
									<i />
								</button>
							</div>
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div>
										<b>جمع عنوان المستلم لاحقاً</b>
										<label>يمكن للمشتري إدخال العنوان أو طلب التواصل معه، ثم التواصل معه لاحقاً مع دفع رسوم التوصيل عند إتمام الطلب.</label>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.collectAddressLater}
									aria-label="جمع عنوان المستلم لاحقاً"
									className={shipCfg.collectAddressLater ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, collectAddressLater: !shipCfg.collectAddressLater })}
								>
									<i />
								</button>
							</div>
						</div>
					</section>

					<section className="cp-card">
						<div className="cp-card-head">
							<span className="ico" aria-hidden><Users size={20} /></span>
							<div>
								<h3>بيانات العميل وخيارات الطلب</h3>
								<p>تطبق هذه الخيارات على كل تجارب إتمام الطلب.</p>
							</div>
						</div>
						<div className="cp-body">
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div><b>السماح بالطلب كزائر</b><label>الشراء بدون إنشاء حساب.</label></div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.guestCheckout}
									aria-label="السماح بالطلب كزائر"
									className={shipCfg.guestCheckout ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, guestCheckout: !shipCfg.guestCheckout })}
								>
									<i />
								</button>
							</div>
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div><b>رقم الهاتف إلزامي عند الدفع</b><label>رقم للتواصل بشأن التوصيل.</label></div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.phoneRequired}
									aria-label="رقم الهاتف إلزامي عند الدفع"
									className={shipCfg.phoneRequired ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, phoneRequired: !shipCfg.phoneRequired })}
								>
									<i />
								</button>
							</div>
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div><b>تفعيل ملاحظات العميل على الطلب</b><label>ملاحظة اختيارية بجانب الطلب.</label></div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.orderNotes}
									aria-label="تفعيل ملاحظات العميل على الطلب"
									className={shipCfg.orderNotes ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, orderNotes: !shipCfg.orderNotes })}
								>
									<i />
								</button>
							</div>
							<div className="cp-togglerow">
								<div className="cp-toggle-info">
									<div><b>تفعيل حقل كود الخصم</b><label>إدخال كود الخصم في السلة وصفحة الدفع.</label></div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={shipCfg.couponField}
									aria-label="تفعيل حقل كود الخصم"
									className={shipCfg.couponField ? 'cp-switch on' : 'cp-switch'}
									onClick={() => setShipCfg({ ...shipCfg, couponField: !shipCfg.couponField })}
								>
									<i />
								</button>
							</div>
						</div>
					</section>

					<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveShipping()}>
						حفظ التغييرات
					</button>
				</div>
			) : null}

						{tab === 'settings' && settingsTab === 'currency' ? (
				<div className="st-page" dir="rtl">
					<section className="gp-card">
						<header className="gp-head">
							<span className="gp-head-ico" aria-hidden><DollarSign size={20} /></span>
							<div>
								<h2>إعدادات العملات</h2>
								<p>قم بإدارة العملات المتاحة في متجرك وتعيين العملة الافتراضية.</p>
							</div>
						</header>
						<div className="gp-body">
							<div className="cc-add-row">
								<button type="button" className="cp-newbtn st-mini" onClick={() => { setCurrDraft({ code: '', rate: '' }); setCurrAdd(true); }}>
									<Plus size={15} aria-hidden /> إضافة عملة
								</button>
							</div>

							{currCfg.map(cur => (
								<article key={cur.code} className={cur.isDefault ? 'cc-card on' : 'cc-card'}>
									<div className="cc-top">
										<span className="cc-badge" dir="ltr">{cur.country}</span>
										<div className="cc-title">
											<b dir="ltr">{cur.code}</b>
											{cur.isDefault ? <span className="cc-default"><i aria-hidden>★</i> الافتراضي</span> : null}
										</div>
									</div>
									<div className="cc-status">
										<span className="cc-status-label">الحالة:</span>
										<button
											type="button"
											role="switch"
											aria-checked={cur.active}
											aria-label={`تفعيل ${cur.code}`}
											className={cur.active ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setCurrCfg(list => list.map(item => (item.code === cur.code ? { ...item, active: !item.active } : item)))}
										>
											<i />
										</button>
										<span className={cur.active ? 'cc-state on' : 'cc-state'}>{cur.active ? 'مفعل' : 'معطل'}</span>
									</div>
									<input
										type="text"
										inputMode="decimal"
										dir="ltr"
										aria-label={`سعر صرف ${cur.code}`}
										className="cc-rate"
										value={cur.rate}
										onChange={e => setCurrCfg(list => list.map(item => (item.code === cur.code ? { ...item, rate: e.target.value } : item)))}
									/>
									{cur.isDefault ? (
										<button type="button" className="cc-star on" disabled>
											<Check size={15} aria-hidden /> الافتراضي
										</button>
									) : (
										<button
											type="button"
											className="cc-star"
											onClick={() => setCurrCfg(list => list.map(item => ({ ...item, isDefault: item.code === cur.code })))}
										>
											تعيين كافتراضي
										</button>
									)}
								</article>
							))}
						</div>
					</section>

					<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveCurrency()}>
						حفظ التغييرات
					</button>

					{currAdd ? (
						<div className="sheet-back" onClick={() => setCurrAdd(false)}>
							<div className="sheet" dir="rtl" role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}>
								<span className="sheet-grip" aria-hidden />
								<header className="sheet-head">
									<div>
										<h2>إضافة عملة</h2>
										<p>اختر العملة التي تريد إضافتها وحدد سعر الصرف مقابل العملة الافتراضية.</p>
									</div>
									<span className="sheet-ico" aria-hidden><DollarSign size={22} /></span>
								</header>
								<div className="sheet-body">
									<div className="gp-box">
										<label className="gp-label" htmlFor="cc-new-code">العملة <span className="req">*</span></label>
										<select
											id="cc-new-code"
											className="gp-select"
											value={currDraft.code}
											onChange={e => {
												const code = e.target.value;
												const found = CURRENCY_OPTIONS.find(item => item.code === code);
												setCurrDraft(draft => ({ ...draft, code: found ? `${found.code}|${found.country}` : '' }));
											}}
										>
											<option value="">اختر العملة…</option>
											{CURRENCY_OPTIONS.filter(item => !currCfg.some(existing => existing.code === item.code)).map(item => (
												<option key={item.code} value={item.code}>{item.code} — {item.label}</option>
											))}
										</select>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="cc-new-rate">سعر الصرف مقابل {currCfg.find(item => item.isDefault)?.code ?? 'BHD'}</label>
										<input
											id="cc-new-rate"
											type="text"
											inputMode="decimal"
											dir="ltr"
											className="gp-input"
											placeholder="1.00"
											value={currDraft.rate}
											onChange={e => setCurrDraft({ ...currDraft, rate: e.target.value })}
										/>
									</div>
								</div>
								<footer className="sheet-foot">
									<button type="button" className="sheet-cancel" onClick={() => setCurrAdd(false)}>
										إلغاء
									</button>
									<button
										type="button"
										className="sheet-save"
										disabled={busy || !currDraft.code || !currDraft.rate.trim()}
										onClick={() => {
											const [code, country] = currDraft.code.split('|');
											if (!code) return;
											const next = [...currCfg, { code, country: country ?? code, active: true, rate: currDraft.rate.trim(), isDefault: false }];
											setCurrCfg(next);
											void saveCurrency(next).then(() => setCurrAdd(false));
										}}
									>
										<Plus size={16} aria-hidden /> إضافة العملة
									</button>
								</footer>
							</div>
						</div>
					) : null}
				</div>
			) : null}

			{tab === 'settings' && settingsTab === 'menus' ? (() => {
				const editingMenu = menusCfg.find(menu => menu.id === menuEditId) ?? null;
				const updateMenu = (id: string, patch: { name?: string; location?: 'header' | 'footer'; active?: boolean; items?: { id: string; label: string; href: string }[] }) =>
					setMenusCfg(list => list.map(menu => (menu.id === id ? { ...menu, ...patch } : menu)));
				if (editingMenu) {
					return (
						<div className="st-page" dir="rtl">
							<div className="st-menu-head">
								<button type="button" className="st-back" onClick={() => { setMenuEditId(null); setMenuItemDraft(null); }}>
									العودة للقائمة ←
								</button>
								<button type="button" className="cp-newbtn st-mini" disabled={busy} onClick={() => void saveMenus()}>
									<Check size={15} aria-hidden /> حفظ
								</button>
							</div>
							<h1>تعديل القائمة</h1>
							<section className="cp-card">
								<div className="cp-body">
									<div className="st-row2">
										<div className="cp-field">
											<label>اسم القائمة <i>*</i></label>
											<input
												type="text"
												value={editingMenu.name}
												onChange={e => updateMenu(editingMenu.id, { name: e.target.value })}
											/>
										</div>
										<div className="cp-field">
											<label>الموقع <i>*</i></label>
											<select
												value={editingMenu.location}
												onChange={e => updateMenu(editingMenu.id, { location: e.target.value as 'header' | 'footer' })}
											>
												<option value="footer">تذييل الصفحة</option>
												<option value="header">الهيدر</option>
											</select>
										</div>
									</div>
									<div className="cp-field">
										<label>النوع</label>
										<select value="normal" onChange={() => undefined}>
											<option value="normal">قائمة عادية</option>
										</select>
									</div>
									<div className="cp-togglerow">
										<div className="cp-toggle-info">
											<div>
												<b>نشط</b>
											</div>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={editingMenu.active}
											aria-label="نشط"
											className={editingMenu.active ? 'cp-switch on' : 'cp-switch'}
											onClick={() => updateMenu(editingMenu.id, { active: !editingMenu.active })}
										>
											<i />
										</button>
									</div>
								</div>
							</section>

							<section className="cp-card">
								<div className="cp-card-head">
									<div className="st-grow">
										<h3>عناصر القائمة</h3>
									</div>
									<button type="button" className="cp-newbtn st-mini" onClick={() => setMenuItemDraft({ label: '', href: '' })}>
										<Plus size={14} aria-hidden /> إضافة عنصر
									</button>
								</div>
								<div className="cp-body">
									{editingMenu.items.map(item => (
										<div key={item.id} className="st-menu-item">
											<GripVertical size={16} aria-hidden />
											<div className="st-menu-item-main">
												<b>{item.label}</b>
												<small dir="ltr">{item.href}</small>
											</div>
											<button
												type="button"
												aria-label="حذف العنصر"
												onClick={() => updateMenu(editingMenu.id, { items: editingMenu.items.filter(entry => entry.id !== item.id) })}
											>
												<Trash2 size={15} />
											</button>
										</div>
									))}
									{menuItemDraft ? (
										<div className="st-menu-add">
											<input
												type="text"
												placeholder="عنوان العنصر"
												value={menuItemDraft.label}
												onChange={e => setMenuItemDraft({ ...menuItemDraft, label: e.target.value })}
											/>
											<input
												type="text"
												placeholder="/path"
												dir="ltr"
												value={menuItemDraft.href}
												onChange={e => setMenuItemDraft({ ...menuItemDraft, href: e.target.value })}
											/>
											<button
												type="button"
												className="cp-primary st-mini"
												onClick={() => {
													if (!menuItemDraft.label.trim()) return;
													updateMenu(editingMenu.id, {
														items: [
															...editingMenu.items,
															{ id: `it_${Date.now()}`, label: menuItemDraft.label.trim(), href: menuItemDraft.href.trim() || '/' },
														],
													});
													setMenuItemDraft(null);
												}}
											>
												إضافة
											</button>
											<button type="button" className="cp-cancel st-mini" onClick={() => setMenuItemDraft(null)}>
												إلغاء
											</button>
										</div>
									) : null}
								</div>
							</section>
						</div>
					);
				}
				return (
					<div className="st-page" dir="rtl">
						<h1>إعدادات القوائم</h1>
						<p className="st-sub">قم بإنشاء وإدارة قوائم التنقل الخاصة بموقعك مع دعم السحب والإفلات.</p>
						<div className="st-menu-head">
							<h2>إدارة القوائم</h2>
							<button
								type="button"
								className="cp-newbtn st-mini"
								onClick={() => {
									const id = `menu_${Date.now()}`;
									setMenusCfg([...menusCfg, { id, name: 'قائمة جديدة', location: 'footer', active: true, items: [] }]);
									setMenuEditId(id);
								}}
							>
								<Plus size={15} aria-hidden /> إنشاء قائمة جديدة
							</button>
						</div>
						<div className="cp-list">
							{menusCfg.map(menu => (
								<div key={menu.id} className="cp-item st-menu-card">
									<div className="cp-item-main">
										<b>{menu.name}</b>
										<span>الموقع: {menu.location} · {menu.items.length} عنصر</span>
									</div>
									<span className={menu.active ? 'st-badge on' : 'st-badge'}>{menu.active ? 'نشط' : 'غير نشط'}</span>
									<button type="button" className="cp-newbtn st-mini" onClick={() => setMenuEditId(menu.id)}>
										تعديل
									</button>
									<button
										type="button"
										className="cp-del"
										aria-label="حذف القائمة"
										onClick={() => {
											if (window.confirm(`حذف قائمة ${menu.name}؟`)) {
												setMenusCfg(list => list.filter(item => item.id !== menu.id));
											}
										}}
									>
										<Trash2 size={15} />
									</button>
								</div>
							))}
						</div>
						<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveMenus()}>
							حفظ التغييرات
						</button>
					</div>
				);
			})() : null}

			{tab === 'settings' && settingsTab === 'addons' ? (
				<>
					<h1 className="admin-hello">إضافات</h1>
					<section className="card">
						<h2>الإضافات المثبّتة على لوحتك</h2>
						<div className="line">
							<span>🖨 طباعة الفاتورة والبوليصة (80mm)</span>
							<span className="pill" style={{ background: '#2f7d32' }}>
								مثبّتة
							</span>
						</div>
						<div className="line">
							<span>💬 إشعار الواتساب لكل طلب</span>
							<span className="pill" style={{ background: '#2f7d32' }}>
								مثبّتة
							</span>
						</div>
						<div className="line">
							<span>💳 بوابة Tap للدفع</span>
							<span className="pill" style={{ background: '#c08a2e' }}>
								تحتاج مفاتيح حقيقية
							</span>
						</div>
						<div className="line">
							<span>🚚 سمسا اكسبرس + توصيل محلي</span>
							<span className="pill" style={{ background: '#2f7d32' }}>
								مثبّتة
							</span>
						</div>
					</section>
				</>
			) : null}

			{tab === 'settings' && settingsTab === 'general' ? (
				<div className="st-page" dir="rtl">
					{genTab === 'store' ? (
						<>
							<section className="gp-card">
								<header className="gp-head">
									<span className="gp-head-ico" aria-hidden><SlidersHorizontal size={20} /></span>
									<div>
										<h2>إعدادات التشغيل وحالة المتجر</h2>
										<p>التحكم في وضع الصيانة، وحدات قياس الوزن والأبعاد، والمنطقة الزمنية.</p>
									</div>
								</header>
								<div className="gp-body">
									<div className="gp-box gp-toggle-box">
										<div className="gp-toggle-text">
											<b><Power size={17} aria-hidden /> وضع الصيانة (إيقاف المتجر مؤقتاً)</b>
											<p>عند تفعيل وضع الصيانة، لن يتمكن الزوار من تصفح المنتجات أو الشراء وستظهر لهم رسالة الصيانة.</p>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={genCfg.maintenance}
											aria-label="وضع الصيانة"
											className={genCfg.maintenance ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setGenCfg({ ...genCfg, maintenance: !genCfg.maintenance })}
										>
											<i />
										</button>
									</div>

									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-weight">وحدة قياس الوزن</label>
										<select
											id="gp-weight"
											className="gp-select"
											value={genCfg.weightUnit}
											onChange={e => setGenCfg({ ...genCfg, weightUnit: e.target.value as 'kg' | 'g' })}
										>
											<option value="kg">كيلوغرام (kg)</option>
											<option value="g">غرام (g)</option>
										</select>
										<p className="gp-hint">الوحدة المستخدمة في حساب تكاليف الشحن وتفاصيل المنتجات.</p>
									</div>

									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-dim">وحدة قياس الأبعاد</label>
										<select
											id="gp-dim"
											className="gp-select"
											value={genCfg.dimensionUnit}
											onChange={e => setGenCfg({ ...genCfg, dimensionUnit: e.target.value as 'cm' | 'mm' | 'in' })}
										>
											<option value="cm">سنتيمتر (cm)</option>
											<option value="mm">مليمتر (mm)</option>
											<option value="in">إنش (in)</option>
										</select>
										<p className="gp-hint">الوحدة المستخدمة في أبعاد المنتجات وحساب الشحن.</p>
									</div>

									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-tz">المنطقة الزمنية</label>
										<select
											id="gp-tz"
											className="gp-select"
											value={genCfg.timezone}
											onChange={e => setGenCfg({ ...genCfg, timezone: e.target.value as 'GMT+3' | 'GMT+4' | 'GMT+2' | 'GMT+0' })}
										>
											<option value="GMT+3">(GMT+3) البحرين</option>
											<option value="GMT+4">(GMT+4) دبي</option>
											<option value="GMT+2">(GMT+2) القاهرة</option>
											<option value="GMT+0">(GMT+0) لندن</option>
										</select>
										<p className="gp-hint">المنطقة الزمنية المستخدمة في الطلبات والتقارير.</p>
									</div>
								</div>
							</section>
							<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveGeneral()}>
								حفظ التغييرات
							</button>
						</>
					) : null}

										{genTab === 'invoices' ? (
						<>
							<section className="gp-card">
								<header className="gp-head">
									<span className="gp-head-ico" aria-hidden><Receipt size={20} /></span>
									<div>
										<h2>الفواتير والإيصالات</h2>
										<p>تطبق التغييرات على فواتير PDF والإيصالات الحرارية عند إنشائها أو تنزيلها مجدداً.</p>
									</div>
								</header>
								<div className="gp-body">
									<div className="gp-box">
										<span className="gp-label">حجم الخط</span>
										{(['normal', 'large', 'xlarge'] as const).map(size => (
											<button
												key={size}
												type="button"
												className={genCfg.invoiceSize === size ? 'gp-radio on' : 'gp-radio'}
												onClick={() => setGenCfg({ ...genCfg, invoiceSize: size })}
											>
												<span className="gp-radio-label">{size === 'normal' ? 'عادي' : size === 'large' ? 'كبير' : 'كبير جداً'}</span>
												<span className="gp-radio-dot" aria-hidden>{genCfg.invoiceSize === size ? <i /> : null}</span>
											</button>
										))}
									</div>
									<div className="gp-box gp-toggle-box">
										<div className="gp-toggle-text">
											<b>عرض رمز المنتج (SKU) تحت كل صنف</b>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={genCfg.showSku}
											aria-label="عرض رمز المنتج تحت كل صنف"
											className={genCfg.showSku ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setGenCfg({ ...genCfg, showSku: !genCfg.showSku })}
										>
											<i />
										</button>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-thx-en">رسالة الشكر بالإنجليزية</label>
										<input
											id="gp-thx-en"
											type="text"
											maxLength={160}
											dir="ltr"
											className="gp-input"
											value={genCfg.thankYouEn}
											onChange={e => setGenCfg({ ...genCfg, thankYouEn: e.target.value })}
										/>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-thx-ar">رسالة الشكر بالعربية</label>
										<input
											id="gp-thx-ar"
											type="text"
											maxLength={160}
											className="gp-input"
											value={genCfg.thankYouAr}
											onChange={e => setGenCfg({ ...genCfg, thankYouAr: e.target.value })}
										/>
									</div>
									<p className="gp-hint">حتى 160 حرفاً لكل لغة. اترك الحقل فارغاً للإبقاء على رسالة الإيصال الافتراضية وبدون رسالة في فاتورة PDF.</p>
								</div>
							</section>
							<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveGeneral()}>
								حفظ التغييرات
							</button>
						</>
					) : null}

					{genTab === 'languages' ? (
						<>
							<section className="gp-card">
								<header className="gp-head">
									<span className="gp-head-ico" aria-hidden><Languages size={20} /></span>
									<div>
										<h2>اللغات والموقع</h2>
										<p>لغة المتجر الأساسية واللغات الإضافية ومحول اللغة.</p>
									</div>
								</header>
								<div className="gp-body">
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-defaultlang">اللغة الأساسية</label>
										<select
											id="gp-defaultlang"
											className="gp-select"
											value={genCfg.defaultLang}
											onChange={e => setGenCfg({ ...genCfg, defaultLang: e.target.value as 'ar' | 'en' })}
										>
											<option value="ar">العربية</option>
											<option value="en">English</option>
										</select>
										<p className="gp-hint">اللغة الافتراضية التي يفتح بها المتجر للزوار.</p>
									</div>
									<div className="gp-box gp-toggle-box">
										<div className="gp-toggle-text">
											<b>English</b>
											<p>تفعيل اللغة الإنجليزية في المتجر.</p>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={genCfg.showEnglish}
											aria-label="تفعيل الإنجليزية"
											className={genCfg.showEnglish ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setGenCfg({ ...genCfg, showEnglish: !genCfg.showEnglish })}
										>
											<i />
										</button>
									</div>
									<div className="gp-box gp-toggle-box">
										<div className="gp-toggle-text">
											<b>إظهار محول اللغات</b>
											<p>إظهار زر تبديل اللغة في المتجر.</p>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={genCfg.showLangSwitcher}
											aria-label="إظهار محول اللغات"
											className={genCfg.showLangSwitcher ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setGenCfg({ ...genCfg, showLangSwitcher: !genCfg.showLangSwitcher })}
										>
											<i />
										</button>
									</div>
								</div>
							</section>
							<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveGeneral()}>
								حفظ التغييرات
							</button>
						</>
					) : null}

					{genTab === 'inventory' ? (
						<>
							<section className="gp-card">
								<header className="gp-head">
									<span className="gp-head-ico" aria-hidden><Package size={20} /></span>
									<div>
										<h2>المنتجات والمخزون</h2>
										<p>تنبيهات المخزون، الاقتراحات، ترتيب المنتجات، وترقيم الصفحات.</p>
									</div>
								</header>
								<div className="gp-body">
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-malert">حد تنبيه انخفاض المخزون للتاجر</label>
										<input
											id="gp-malert"
											type="number"
											min={0}
											className="gp-input"
											value={genCfg.merchantAlert}
											onChange={e => setGenCfg({ ...genCfg, merchantAlert: e.target.value })}
										/>
										<p className="gp-hint">التنبيه في لوحة التحكم عند وصول الكمية إلى هذا الحد.</p>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-calert">حد تنبيه انخفاض المخزون للعملاء</label>
										<input
											id="gp-calert"
											type="number"
											min={0}
											className="gp-input"
											value={genCfg.customerAlert}
											onChange={e => setGenCfg({ ...genCfg, customerAlert: e.target.value })}
										/>
										<p className="gp-hint">عرض تنبيه «الكمية محدودة» للعميل عند وصول الكمية إلى هذا الحد.</p>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-maxsug">أقصى عدد منتجات مقترحة</label>
										<input
											id="gp-maxsug"
											type="number"
											min={0}
											className="gp-input"
											value={genCfg.maxSuggestions}
											onChange={e => setGenCfg({ ...genCfg, maxSuggestions: e.target.value })}
										/>
										<p className="gp-hint">الحد الأقصى لعدد المنتجات المقترحة في صفحة المنتج.</p>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-sort">ترتيب المنتجات الافتراضي</label>
										<select
											id="gp-sort"
											className="gp-select"
											value={genCfg.productSort}
											onChange={e => setGenCfg({ ...genCfg, productSort: e.target.value as 'latest' | 'best' | 'price-asc' })}
										>
											<option value="latest">الأحدث أولاً</option>
											<option value="best">الأكثر مبيعاً</option>
											<option value="price-asc">السعر: الأقل أولاً</option>
										</select>
										<p className="gp-hint">الترتيب المستخدم لعرض المنتجات في صفحات المتجر.</p>
									</div>
									<div className="gp-box gp-toggle-box">
										<div className="gp-toggle-text">
											<b>ترقيم صفحات المنتجات</b>
											<p>تقسيم المنتجات على صفحات بدلاً من عرضها في صفحة واحدة.</p>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={genCfg.pagination}
											aria-label="ترقيم صفحات المنتجات"
											className={genCfg.pagination ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setGenCfg({ ...genCfg, pagination: !genCfg.pagination })}
										>
											<i />
										</button>
									</div>
								</div>
							</section>
							<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveGeneral()}>
								حفظ التغييرات
							</button>
						</>
					) : null}

										{genTab === 'whatsapp' ? (
						<>
							<section className="gp-card">
								<header className="gp-head">
									<span className="gp-head-ico" aria-hidden><MessageCircle size={20} /></span>
									<div>
										<h2>الواتساب والتواصل</h2>
										<p>زر الواتساب العائم في المتجر والرسائل التلقائية.</p>
									</div>
								</header>
								<div className="gp-body">
									<div className="gp-box gp-toggle-box">
										<div className="gp-toggle-text">
											<b><MessageCircle size={16} aria-hidden /> تفعيل زر الواتساب العائم للتواصل المباشر</b>
											<p>إظهار أيقونة واتساب عائمة في جميع صفحات المتجر تتيح للعملاء مراسلتك بضغطة زر.</p>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={genCfg.waEnabled}
											aria-label="تفعيل زر الواتساب"
											className={genCfg.waEnabled ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setGenCfg({ ...genCfg, waEnabled: !genCfg.waEnabled })}
										>
											<i />
										</button>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-wanum">رقم هاتف الواتساب (بالصيغة الدولية)</label>
										<input
											id="gp-wanum"
											type="tel"
											dir="ltr"
											className="gp-input"
											placeholder="e.g. 97333333333 or 966501234567"
											value={genCfg.waNumber}
											onChange={e => setGenCfg({ ...genCfg, waNumber: e.target.value })}
										/>
										<p className="gp-hint">أدخل رقم الهاتف مسبوقاً برمز الدولة وبدون إشارة + أو أصفار.</p>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-wapos">مكان ظهور زر الواتساب</label>
										<select
											id="gp-wapos"
											className="gp-select"
											value={genCfg.waPosition}
											onChange={e => setGenCfg({ ...genCfg, waPosition: e.target.value as 'bottom-right' | 'bottom-left' })}
										>
											<option value="bottom-right">أسفل اليمين</option>
											<option value="bottom-left">أسفل اليسار</option>
										</select>
										<p className="gp-hint">الموضع الذي تظهر فيه الأيقونة على شاشات الزوار.</p>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-wawelcome">الرسالة الترحيبية التلقائية</label>
										<textarea
											id="gp-wawelcome"
											rows={4}
											className="gp-input gp-textarea"
											value={genCfg.waWelcome}
											onChange={e => setGenCfg({ ...genCfg, waWelcome: e.target.value })}
										/>
										<p className="gp-hint">الرسالة التي تظهر مكتوبة وجاهزة في تطبيق الواتساب للعميل عند النقر على الزر.</p>
									</div>
								</div>
							</section>
							<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveGeneral()}>
								حفظ التغييرات
							</button>
						</>
					) : null}

										{genTab === 'storeinfo' ? (() => {
						const phoneParts = genCfg.storePhone.trim().split(/\s+/);
						const phoneCode = phoneParts[0]?.startsWith('+') ? phoneParts[0] : '+973';
						const phoneRest = (phoneParts[0]?.startsWith('+') ? phoneParts.slice(1) : phoneParts).join(' ');
						const isEn = storeLang === 'en';
						return (
							<>
								<section className="gp-card">
									<header className="gp-head">
										<span className="gp-head-ico" aria-hidden><Store size={20} /></span>
										<div>
											<h2>بيانات المتجر الأساسية</h2>
											<p>تحديث اسم المتجر، العناوين، أرقام الاتصال، وساعات العمل.</p>
										</div>
									</header>
									<div className="gp-body">
										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-color">لون المتجر</label>
											<div className="gp-color">
												<input
													id="gp-color"
													type="color"
													value={/^#[0-9a-f]{6}$/i.test(genCfg.storeColor) ? genCfg.storeColor : '#000000'}
													onChange={e => setGenCfg({ ...genCfg, storeColor: e.target.value })}
												/>
												<input
													type="text"
													dir="ltr"
													className="gp-input"
													value={genCfg.storeColor}
													onChange={e => setGenCfg({ ...genCfg, storeColor: e.target.value })}
												/>
											</div>
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-phonenum">رقم الهاتف</label>
											<div className="gp-phone-row">
												<span className="gp-phone-code" dir="ltr">{phoneCode}</span>
												<input
													id="gp-phonenum"
													type="tel"
													inputMode="numeric"
													dir="ltr"
													className="gp-input"
													value={phoneRest}
													onChange={e => setGenCfg({ ...genCfg, storePhone: `${phoneCode} ${e.target.value}` })}
												/>
											</div>
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-email">البريد الإلكتروني</label>
											<input
												id="gp-email"
												type="email"
												dir="ltr"
												className="gp-input"
												value={genCfg.storeEmail}
												onChange={e => setGenCfg({ ...genCfg, storeEmail: e.target.value })}
											/>
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-cr">رقم السجل التجاري</label>
											<input
												id="gp-cr"
												type="text"
												className="gp-input"
												value={genCfg.crNumber}
												onChange={e => setGenCfg({ ...genCfg, crNumber: e.target.value })}
											/>
											<p className="gp-hint">اختياري. يظهر على الفواتير بالعربية والإنجليزية.</p>
										</div>

										<div className="gp-lang-row">
											<div className="gp-lang-tabs">
												<button type="button" className={!isEn ? 'on' : ''} onClick={() => setStoreLang('ar')}>العربية</button>
												<button type="button" className={isEn ? 'on' : ''} onClick={() => setStoreLang('en')}>English</button>
											</div>
											<button
												type="button"
												className="gp-translate"
												onClick={() =>
													setGenCfg({
														...genCfg,
														storeNameEn: genCfg.storeName,
														storeAddressEn: genCfg.storeAddress,
														storeTaglineEn: genCfg.storeTagline,
														storeDescriptionEn: genCfg.storeDescription,
													})
												}
											>
												<Languages size={15} aria-hidden /> ترجمة من الإنجليزية
											</button>
										</div>

										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-name">{isEn ? 'اسم المتجر بالإنجليزية' : 'اسم المتجر العربي'}</label>
											<input
												id="gp-name"
												type="text"
												className="gp-input"
												dir={isEn ? 'ltr' : 'rtl'}
												value={isEn ? genCfg.storeNameEn : genCfg.storeName}
												onChange={e => setGenCfg({ ...genCfg, [isEn ? 'storeNameEn' : 'storeName']: e.target.value })}
											/>
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-address">{isEn ? 'عنوان المتجر بالإنجليزية' : 'عنوان المتجر العربي'}</label>
											<input
												id="gp-address"
												type="text"
												className="gp-input"
												dir={isEn ? 'ltr' : 'rtl'}
												value={isEn ? genCfg.storeAddressEn : genCfg.storeAddress}
												onChange={e => setGenCfg({ ...genCfg, [isEn ? 'storeAddressEn' : 'storeAddress']: e.target.value })}
											/>
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-tagline">{isEn ? 'شعار المتجر (Tagline) بالإنجليزية' : 'شعار المتجر (Tagline) بالعربي'}</label>
											<input
												id="gp-tagline"
												type="text"
												className="gp-input"
												dir={isEn ? 'ltr' : 'rtl'}
												value={isEn ? genCfg.storeTaglineEn : genCfg.storeTagline}
												onChange={e => setGenCfg({ ...genCfg, [isEn ? 'storeTaglineEn' : 'storeTagline']: e.target.value })}
											/>
										</div>
										<div className="gp-box">
											<label className="gp-label" htmlFor="gp-desc">{isEn ? 'وصف المتجر بالإنجليزية' : 'وصف المتجر بالعربي'}</label>
											<textarea
												id="gp-desc"
												rows={8}
												className="gp-input gp-textarea"
												dir={isEn ? 'ltr' : 'rtl'}
												value={isEn ? genCfg.storeDescriptionEn : genCfg.storeDescription}
												onChange={e => setGenCfg({ ...genCfg, [isEn ? 'storeDescriptionEn' : 'storeDescription']: e.target.value })}
											/>
										</div>
									</div>
								</section>
								<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveGeneral()}>
									حفظ التغييرات
								</button>
							</>
						);
					})() : null}

					{genTab === 'brand' ? (
						<>
							<section className="gp-card">
								<header className="gp-head">
									<span className="gp-head-ico" aria-hidden><Palette size={20} /></span>
									<div>
										<h2>العلامة التجارية</h2>
										<p>شعار المتجر، لون العلامة، وأيقونة الموقع.</p>
									</div>
								</header>
								<div className="gp-body">
									<div className="gp-box">
										<span className="gp-label">الشعار الحالي</span>
										<div className="gp-logo-preview">
											<img src={genCfg.brandLogo || logoImage} alt="شعار المتجر" />
										</div>
										<label className="gp-label" htmlFor="gp-logo">رابط الشعار</label>
										<input
											id="gp-logo"
											type="text"
											dir="ltr"
											className="gp-input"
											placeholder="/media/logo.png"
											value={genCfg.brandLogo}
											onChange={e => setGenCfg({ ...genCfg, brandLogo: e.target.value })}
										/>
										<p className="gp-hint">اتركه فارغاً لاستخدام الشعار الافتراضي.</p>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-brandcolor">لون العلامة التجارية</label>
										<div className="gp-color">
											<input
												id="gp-brandcolor"
												type="color"
												value={/^#[0-9a-f]{6}$/i.test(genCfg.brandColor) ? genCfg.brandColor : '#000000'}
												onChange={e => setGenCfg({ ...genCfg, brandColor: e.target.value })}
											/>
											<input
												type="text"
												dir="ltr"
												className="gp-input"
												value={genCfg.brandColor}
												onChange={e => setGenCfg({ ...genCfg, brandColor: e.target.value })}
											/>
										</div>
									</div>
									<div className="gp-box">
										<label className="gp-label" htmlFor="gp-fav">أيقونة الموقع (Favicon)</label>
										<input
											id="gp-fav"
											type="text"
											dir="ltr"
											className="gp-input"
											value={genCfg.favicon}
											onChange={e => setGenCfg({ ...genCfg, favicon: e.target.value })}
										/>
									</div>
								</div>
							</section>
							<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveGeneral()}>
								حفظ التغييرات
							</button>
						</>
					) : null}
				</div>
			) : null}

			{tab === 'settings' && admin ? (
				<>
	

					{settingsTab === 'scripts' ? (
					<section className="card">
						<h2>ربط التتبع</h2>
						<label className="field">
							<span>Meta Pixel ID</span>
							<input type="text" dir="ltr" value={settings.metaPixelId} onChange={e => setSettings({ ...settings, metaPixelId: e.target.value })} />
						</label>
						<label className="field">
							<span>Google Analytics ID</span>
							<input type="text" dir="ltr" value={settings.googleAnalyticsId} onChange={e => setSettings({ ...settings, googleAnalyticsId: e.target.value })} />
						</label>
						<label className="field">
							<span>Microsoft Clarity ID</span>
							<input type="text" dir="ltr" value={settings.clarityId} onChange={e => setSettings({ ...settings, clarityId: e.target.value })} />
						</label>
					</section>
					) : null}

					{['general', 'payment', 'shipping', 'currency', 'menus'].includes(settingsTab) ? null : (
						<>
					<button
						type="button"
						className="wide"
						disabled={busy}
						onClick={() =>
							void post({
								action: 'settings',
								settings: {
									paymentFeePercent: Number(settings.paymentFeePercent) || 0,
									lowStockThreshold: Number(settings.lowStockThreshold) || 0,
									payoutsTotal: Math.round((Number(settings.payoutsTotal) || 0) * 1000),
									metaPixelId: settings.metaPixelId,
									googleAnalyticsId: settings.googleAnalyticsId,
									clarityId: settings.clarityId,
									stages: {
										bhProcessingHours: Number(settings.bhProcessingHours) || 0,
										intlProcessingHours: Number(settings.intlProcessingHours) || 0,
										bhShippingHours: Number(settings.bhShippingHours) || 0,
										intlShippingHours: Number(settings.intlShippingHours) || 0,
										staleHours: Number(settings.staleHours) || 0,
									},
									alerts: {
										newOrders: settings.alertNew,
										late: settings.alertLate,
										readyToShip: settings.alertReady,
										stale: settings.alertStale,
										mode: settings.alertMode,
									},
								},
							}).then(() => load().then(() => flash('تم حفظ الإعدادات')))
						}
					>
						حفظ الإعدادات
					</button>

					<button
						type="button"
						className="wide ghost"
						onClick={() => void post({ action: 'logout' }).then(() => setAuthed(false))}
					>
						خروج
					</button>
						</>
					)}
				</>
			) : null}


			{tab === 'marketing' ? (
				<div className="cp-page" dir="rtl">
															{marketingTab === 'ig-bot' ? (() => {
						const webhookUrl = 'https://obliging-forestgreen-chamois-20.hostingersite.com/api/ig-webhook';
						const field = (key: keyof typeof igCfg, label: string, placeholder = '', type: 'text' | 'password' | 'area' = 'text') => (
							<label className="ig-field">
								<span>{label}</span>
								{type === 'area' ? (
									<textarea rows={4} value={String(igCfg[key] ?? '')} placeholder={placeholder} onChange={event => setIgCfg({ ...igCfg, [key]: event.target.value })} />
								) : (
									<input type={type} dir={type === 'password' ? 'ltr' : undefined} value={String(igCfg[key] ?? '')} placeholder={placeholder} onChange={event => setIgCfg({ ...igCfg, [key]: event.target.value })} />
								)}
							</label>
						);
						return (
							<div className="st-page ig" dir="rtl">
								<header className="ab-head">
									<div>
										<h1>بوت إنستقرام</h1>
										<p>ردود تلقائية على رسائل إنستقرام عبر Meta API الرسمي (آمن ولا يعرّض الحساب للحظر).</p>
									</div>
									<span className="ab-ico" aria-hidden><MessageCircle size={22} /></span>
								</header>

								<section className="ig-card">
									<div className="ig-row">
										<div>
											<b>تشغيل البوت</b>
											<small>لما يكون مغلق ما يرد على أي رسالة.</small>
										</div>
										<button type="button" role="switch" aria-checked={igCfg.enabled} className={igCfg.enabled ? 'sw on' : 'sw'} onClick={() => setIgCfg({ ...igCfg, enabled: !igCfg.enabled })}><i /></button>
									</div>
									<div className="ig-row">
										<div>
											<b>ردود الذكاء الاصطناعي</b>
											<small>يفهم سؤال الزبونة ويرد بالعربي من معلومات المتجر تحت. إذا انطفأ يرد بالرسالة الاحتياطية.</small>
										</div>
										<button type="button" role="switch" aria-checked={igCfg.aiEnabled} className={igCfg.aiEnabled ? 'sw on' : 'sw'} onClick={() => setIgCfg({ ...igCfg, aiEnabled: !igCfg.aiEnabled })}><i /></button>
									</div>
								</section>

								<section className="ig-card">
									<h2>بيانات الربط من Meta</h2>
									{field('igUserId', 'Instagram User ID', 'مثال: 17841400000000000')}
									{field('pageToken', 'Access Token (توكن الصفحة / إنستقرام)', 'EAAG…', 'password')}
									{field('appSecret', 'App Secret (للتحقق من صحة الرسائل)', '', 'password')}
									<label className="ig-field">
										<span>Verify Token (تكتبه في إعدادات الويبهوك عند Meta)</span>
										<input dir="ltr" value={igCfg.verifyToken} onChange={event => setIgCfg({ ...igCfg, verifyToken: event.target.value })} />
									</label>
									<div className="ig-url">
										<span>رابط الويبهوك (Callback URL)</span>
										<code dir="ltr">{webhookUrl}</code>
									</div>
								</section>

								<section className="ig-card">
									<h2>تخصيص الردود</h2>
									{field('greeting', 'رد الترحيب')}
									{field('fallback', 'رسالة احتياطية (لو الذكاء الاصطناعي متوقف أو فشل)')}
									<textarea rows={5} value={igCfg.knowledge} onChange={event => setIgCfg({ ...igCfg, knowledge: event.target.value })} />
									<span className="ig-hint">معلومات المتجر اللي يعتمد عليها الذكاء الاصطناعي (الشحن، الأسعار، المقاسات، الاستبدال...) — حدّثيها بأي وقت.</span>
								</section>

								<section className="ig-card ig-steps">
									<h2>خطوات التفعيل (مرة واحدة)</h2>
									<ol>
										<li>حوّلي حساب إنستقرام إلى <b>حساب احترافي (Business)</b> واربطيه بصفحة فيسبوك.</li>
										<li>من <b>developers.facebook.com</b> أنشئ تطبيق Business وأضف له منتج <b>Instagram</b> (Instagram API setup).</li>
										<li>في <b>Webhooks</b> اضبطي Callback URL: رابط الويبهوك فوق، و Verify Token: القيمة اللي فوق، واشتركي بحقل <code>messages</code>.</li>
										<li>انسخي <b>Instagram User ID</b> و<b>Access Token</b> و<b>App Secret</b> من لوحة التطبيق وحطيها هنا ثم اضغطي حفظ.</li>
									</ol>
								</section>

								<button type="button" className="ig-save" onClick={async () => { await post({ action: 'settings', settings: { igBot: igCfg } }); flash('تم حفظ إعدادات بوت إنستقرام ✓'); await load(); }}>حفظ الإعدادات</button>
							</div>
						);
					})() : marketingTab === 'stock-alerts' ? (() => {
						const alerts = admin?.stockAlerts ?? [];
						const groups = new Map<string, { productId: string; title: string; handle: string; list: typeof alerts }>();
						for (const alert of alerts) {
							const entry = groups.get(alert.productId) ?? { productId: alert.productId, title: alert.productTitle || 'منتج', handle: alert.handle, list: [] };
							entry.list.push(alert);
							groups.set(alert.productId, entry);
						}
						const rows = [...groups.values()].sort((a, b) => b.list.length - a.list.length);
						const pending = alerts.filter(alert => !alert.notifiedAt).length;
						const notified = alerts.length - pending;
						const hijri = (date: string) => {
							try {
								return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));
							} catch {
								return date.slice(0, 10);
							}
						};
						return (
							<div className="st-page sa" dir="rtl">
								<header className="ab-head">
									<div>
										<h1>اعلمني عند التوفر</h1>
										<p>الزبائن اللي طلبوا تنبيههم عند رجوع المنتج للمخزون.</p>
									</div>
									<span className="ab-ico" aria-hidden><Bell size={22} /></span>
								</header>

								<div className="ab-stats">
									<div className="ab-stat"><small>منتجات عليها طلبات</small><b>{rows.length}</b></div>
									<div className="ab-stat"><small>لم يتم إعلامهم</small><b>{pending}</b></div>
									<div className="ab-stat"><small>تم إعلامهم</small><b>{notified}</b></div>
								</div>

								{alerts.length === 0 ? (
									<div className="ab-empty">
										<Bell size={26} aria-hidden />
										<b>ما فيه طلبات تنبيه حالياً</b>
										<p>لما يطلب زبون تنبيهه عند توفر منتج، يظهر هنا مع إيميله وعدد الزبائن المنتظرين.</p>
									</div>
								) : (
									<div className="ab-list">
										{rows.map(group => {
											const open = stockAlertOpen === group.productId;
											const waiting = group.list.filter(alert => !alert.notifiedAt).length;
											return (
												<article key={group.productId} className="sa-card">
													<button type="button" className="sa-head" onClick={() => setStockAlertOpen(open ? null : group.productId)}>
														<span className="sa-ico" aria-hidden>
															{(() => {
																const img = products.find(product => product.id === group.productId)?.image;
																return img ? <img src={img} alt="" /> : <Bell size={18} />;
															})()}
														</span>
														<span className="sa-text">
															<b>{group.title}</b>
															<small>{group.list.length} زبائن يريدون إعلامهم عند التوفر{waiting ? ` · ${waiting} لم يتم إعلامهم` : ' · تم إعلامهم جميعاً'}</small>
														</span>
														<span className="sa-count">{group.list.length}</span>
														<span className="sa-chev" aria-hidden>{open ? '⌃' : '⌄'}</span>
													</button>
													{open ? (
														<div className="sa-body">
															{group.list.map(alert => (
																<div key={alert.id} className="sa-row">
																	<span className="sa-mail" aria-hidden>✉</span>
																	<span className="sa-info">
																		<b dir="ltr">{alert.email}</b>
																		<small>{hijri(alert.createdAt)}</small>
																	</span>
																	<span className={alert.notifiedAt ? 'sa-badge sent' : 'sa-badge'}>{alert.notifiedAt ? 'تم إعلامهم' : 'لم يتم الإعلام'}</span>
																	<button
																		type="button"
																		className="sa-del"
																		aria-label="حذف الطلب"
																		onClick={() => void post({ action: 'stock-alert-remove', id: alert.id }).then(() => load())}
																	>
																		<Trash2 size={15} />
																	</button>
																</div>
																))}
																<div className="sa-actions">
																	{waiting > 0 ? (
																		<button
																			type="button"
																			className="sa-send"
																			onClick={async () => {
																				const response = await post({ action: 'stock-alert-send', productId: group.productId });
																				const result = (await response.json()) as { sent?: number; failed?: number; error?: string };
																				if (result.sent) flash(`تم إرسال ${result.sent} إشعار ✓`);
																				if (result.failed) flash(`تعذّر ${result.failed}: ${String(result.error ?? '').slice(0, 80)}`);
																				await load();
																			}}
																		>
																			إرسال الإشعارات الآن
																		</button>
																	) : null}
																	{group.handle ? (
																		<a className="sa-link" href={`/product/${encodeURIComponent(group.handle)}`} target="_blank" rel="noreferrer">فتح صفحة المنتج ↗</a>
																	) : null}
																</div>
															</div>
														) : null}
												</article>
											);
										})}
									</div>
								)}
							</div>
						);
					})() : marketingTab === 'banners' ? (() => {
						const editingBanner = bannersCfg.find(item => item.id === bannerEditId) ?? null;
						const updateBanner = (
							id: string,
							patch: Partial<{ name: string; transition: 'fade' | 'slide' | 'zoom'; overlayColor: string; active: boolean; slides: BannerSlide[] }>,
						) => setBannersCfg(list => list.map(item => (item.id === id ? { ...item, ...patch } : item)));

						if (editingBanner) {
							return (
								<div className="st-page">
									<div className="bn-sh-head">
										<button
											type="button"
											className="bn-add"
											onClick={() => openSlideWizard(null)}
										>
											<Plus size={16} aria-hidden /> إضافة
										</button>
										<span className="bn-sh-title">
											<span className="bn-icon"><Layers size={20} aria-hidden /></span>
											<h2>الشرائح</h2>
											<span className="bn-count">{editingBanner.slides.length}</span>
										</span>
									</div>

									<div className="bn-slides">
										{editingBanner.slides.map((slide, index) => (
											<div key={slide.id} className="bn-slide-row">
												<span className="bn-grip" aria-hidden><GripVertical size={20} /></span>
												<div className="bn-thumb-wrap">
													<span className="bn-chip">صورة</span>
													<img className="bn-thumb" src={slide.image} alt="" loading="lazy" />
												</div>
												<div className="bn-slide-actions">
<button
														type="button"
														className={slide.active ? 'bn-status on' : 'bn-status'}
														onClick={() =>
															updateBanner(editingBanner.id, {
																slides: editingBanner.slides.map(entry => (entry.id === slide.id ? { ...entry, active: !entry.active } : entry)),
															})
														}
													>
														{slide.active ? 'Active' : 'Inactive'}
													</button>
<button
														type="button"
														aria-label="تعديل الشريحة"
														onClick={() => openSlideWizard(index)}
													>
														<Pencil size={18} />
													</button>
<button
														type="button"
														aria-label="حذف الشريحة"
														onClick={() => updateBanner(editingBanner.id, { slides: editingBanner.slides.filter(entry => entry.id !== slide.id) })}
													>
														<Trash2 size={18} />
													</button>
												</div>
											</div>
										))}
									</div>

									<div className="bn-adv">
										<h2>التكوينات المتقدمة</h2>
										<p>وصف التكوينات المتقدمة...</p>
									</div>

									<section className="cp-card bn-set">
										<button type="button" className="bn-set-head" onClick={() => setBannerSettingsOpen(open => !open)}>
											<span>إعدادات البنر</span>
											<i aria-hidden>{bannerSettingsOpen ? '⌃' : '⌄'}</i>
										</button>
										{bannerSettingsOpen ? (
											<div className="cp-body">
												<div className="cp-field">
													<label>اسم البنر</label>
													<input
														type="text"
														dir="ltr"
														value={editingBanner.name}
														onChange={e => updateBanner(editingBanner.id, { name: e.target.value })}
													/>
												</div>
												<div className="st-row2">
													<div className="cp-field">
														<label>نوع الحركة</label>
														<select
															value={editingBanner.transition}
															onChange={e => updateBanner(editingBanner.id, { transition: e.target.value as 'fade' | 'slide' | 'zoom' })}
														>
															<option value="fade">Fade</option>
															<option value="slide">Slide</option>
															<option value="zoom">Zoom</option>
														</select>
													</div>
													<div className="cp-field">
														<label>لون التراكب (اختياري)</label>
														<div className="gp-color">
															<input
																type="color"
																value={/^#[0-9a-f]{6}$/i.test(editingBanner.overlayColor) ? editingBanner.overlayColor : '#001d4a'}
																onChange={e => updateBanner(editingBanner.id, { overlayColor: e.target.value })}
															/>
															<input
																type="text"
																dir="ltr"
																value={editingBanner.overlayColor}
																onChange={e => updateBanner(editingBanner.id, { overlayColor: e.target.value })}
															/>
														</div>
													</div>
												</div>
												<label className="bn-check">
													<span>نشط</span>
													<input
														type="checkbox"
														checked={editingBanner.active}
														onChange={e => updateBanner(editingBanner.id, { active: e.target.checked })}
													/>
												</label>
												<div className="bn-foot">
													<button type="button" className="cp-cancel st-mini" onClick={() => setBannerEditId(null)}>
														إلغاء
													</button>
													<button type="button" className="cp-newbtn st-mini" disabled={busy} onClick={() => void saveBanners().then(() => setBannerEditId(null))}>
														حفظ
													</button>
												</div>
											</div>
										) : null}
									</section>

									{bannerSlideDraft ? (
										<div className="wiz-back">
											<div className="wiz" dir="rtl" role="dialog" aria-modal="true">
												<header className="wiz-head">
													<button type="button" className="wiz-close" aria-label="إغلاق" onClick={() => setBannerSlideDraft(null)}>✕</button>
													<div className="wiz-titles">
														<h2>{bannerSlideEditIndex === null ? 'إضافة شريحة' : 'تحديث الشريحة'}</h2>
														<small>الخطوة {bannerSlideStep} من 3</small>
													</div>
												</header>
												<div className="wiz-progress"><i style={{ width: `${(bannerSlideStep / 3) * 100}%` }} /></div>
												<div className="wiz-steps" aria-hidden>
													<span className={bannerSlideStep === 1 ? 'on' : ''}>1</span>
													<i className={bannerSlideStep > 1 ? 'on' : ''} />
													<span className={bannerSlideStep === 2 ? 'on' : ''}>2</span>
													<i className={bannerSlideStep > 2 ? 'on' : ''} />
													<span className={bannerSlideStep === 3 ? 'on' : ''}>3</span>
												</div>

												<div className="wiz-body">
													{bannerSlideStep === 1 ? (
														<>
															<p className="wiz-label">النوع <b>*</b></p>
															<div className="wiz-types">
																<button type="button" className="wiz-type on">
																	<Layers size={22} aria-hidden />
																	<span>صورة</span>
																</button>
																<button type="button" className="wiz-type" disabled>
																	<span>فيديو</span>
																</button>
															</div>

															<div className="wiz-card">
																<div className="wiz-card-head">
																	<span className="wiz-dim" dir="ltr">500 × 1920</span>
																	<span className="wiz-card-title">صورة للشاشات الكبيرة <em className="wiz-req">مطلوب</em></span>
																</div>
																{bannerSlideDraft.image ? (
																	<>
																		<div className="wiz-preview">
																			<img src={bannerSlideDraft.image} alt="" />
																			<span className="wiz-ok" aria-hidden>✓</span>
																			<span className="wiz-over">
																				<button type="button" onClick={() => setBannerSlideDraft({ ...bannerSlideDraft, image: '' })}><X size={15} aria-hidden /> إزالة</button>
																				<button type="button" onClick={() => flash('التحسين التلقائي غير متاح حالياً')}><Sparkles size={15} aria-hidden /> تحسين</button>
																				<button type="button" onClick={() => window.open(bannerSlideDraft.image, '_blank')}><Search size={15} aria-hidden /> معاينة</button>
																			</span>
																		</div>
																		<div className="wiz-url">
																			<button type="button" aria-label="حذف الصورة" onClick={() => setBannerSlideDraft({ ...bannerSlideDraft, image: '' })}><X size={16} /></button>
																			<button type="button" aria-label="معاينة" onClick={() => window.open(bannerSlideDraft.image, '_blank')}><Eye size={16} /></button>
																			<span dir="ltr">{bannerSlideDraft.image}</span>
																		</div>
																	</>
																) : (
																	<div className="wiz-drop">
																		<label className="wiz-upload">
																			<span>ارفع صورة</span>
																			<small dir="ltr">8MB</small>
																			<input type="file" accept="image/*" onChange={event => void uploadBannerImage(event, 'image')} />
																		</label>
																	</div>
																)}
															</div>

															<div className="wiz-card">
																<div className="wiz-card-head">
																	<span className="wiz-dim" dir="ltr">400 × 1024</span>
																	<span className="wiz-card-title">صورة للشاشات المتوسطة <em className="wiz-opt">اختياري</em></span>
																</div>
																{bannerSlideDraft.imageMedium ? (
																	<div className="wiz-url">
																		<button type="button" aria-label="حذف الصورة" onClick={() => setBannerSlideDraft({ ...bannerSlideDraft, imageMedium: '' })}><X size={16} /></button>
																		<span dir="ltr">{bannerSlideDraft.imageMedium}</span>
																	</div>
																) : (
																	<label className="wiz-upload">
																		<span>ارفع صورة</span>
																		<small dir="ltr">8MB</small>
																		<input type="file" accept="image/*" onChange={event => void uploadBannerImage(event, 'imageMedium')} />
																	</label>
																)}
															</div>

															<div className="wiz-card">
																<div className="wiz-card-head">
																	<span className="wiz-dim" dir="ltr">350 × 768</span>
																	<span className="wiz-card-title">صورة للشاشات الصغيرة <em className="wiz-opt">اختياري</em></span>
																</div>
																{bannerSlideDraft.imageSmall ? (
																	<div className="wiz-url">
																		<button type="button" aria-label="حذف الصورة" onClick={() => setBannerSlideDraft({ ...bannerSlideDraft, imageSmall: '' })}><X size={16} /></button>
																		<span dir="ltr">{bannerSlideDraft.imageSmall}</span>
																	</div>
																) : (
																	<label className="wiz-upload">
																		<span>ارفع صورة</span>
																		<small dir="ltr">8MB</small>
																		<input type="file" accept="image/*" onChange={event => void uploadBannerImage(event, 'imageSmall')} />
																	</label>
																)}
															</div>
														</>
													) : bannerSlideStep === 2 ? (
														<>
															<div className="wiz-field">
																<label htmlFor="wiz-title">العنوان</label>
																<input id="wiz-title" type="text" value={bannerSlideDraft.title} onChange={event => setBannerSlideDraft({ ...bannerSlideDraft, title: event.target.value })} placeholder="اكتب عنوان الشريحة" />
															</div>
															<div className="wiz-field">
																<label htmlFor="wiz-sub">العنوان الفرعي</label>
																<input id="wiz-sub" type="text" value={bannerSlideDraft.subtitle} onChange={event => setBannerSlideDraft({ ...bannerSlideDraft, subtitle: event.target.value })} placeholder="نص توضيحي قصير" />
															</div>
															<div className="wiz-field">
																<label htmlFor="wiz-cta">نص الزر</label>
																<input id="wiz-cta" type="text" value={bannerSlideDraft.cta} onChange={event => setBannerSlideDraft({ ...bannerSlideDraft, cta: event.target.value })} placeholder="تسوق الآن" />
															</div>
															<div className="wiz-field">
																<label htmlFor="wiz-link">رابط الزر</label>
																<input id="wiz-link" type="text" dir="ltr" value={bannerSlideDraft.link} onChange={event => setBannerSlideDraft({ ...bannerSlideDraft, link: event.target.value })} placeholder="/shop" />
															</div>
														</>
													) : (
														<>
															<div className="wiz-field">
																<label htmlFor="wiz-dur">مدة العرض (بالثواني)</label>
																<input id="wiz-dur" type="number" min={1} value={bannerSlideDraft.duration} onChange={event => setBannerSlideDraft({ ...bannerSlideDraft, duration: event.target.value })} />
															</div>
															<label className="bn-check">
																<span>نشطة</span>
																<input type="checkbox" checked={bannerSlideDraft.active} onChange={event => setBannerSlideDraft({ ...bannerSlideDraft, active: event.target.checked })} />
															</label>
														</>
													)}
												</div>

												<footer className="wiz-foot">
													{bannerSlideStep === 1 ? (
														<button type="button" className="wiz-cancel" onClick={() => setBannerSlideDraft(null)}>إلغاء</button>
													) : (
														<button type="button" className="wiz-cancel" onClick={() => setBannerSlideStep(step => step - 1)}>السابق →</button>
													)}
													{bannerSlideStep < 3 ? (
														<button
															type="button"
															className="wiz-next"
															disabled={bannerSlideStep === 1 && !bannerSlideDraft.image.trim()}
															onClick={() => setBannerSlideStep(step => step + 1)}
														>
															← التالي
														</button>
													) : (
														<button type="button" className="wiz-next" onClick={() => saveSlideWizard(editingBanner.id)}>
															حفظ الشريحة
														</button>
													)}
												</footer>
											</div>
										</div>
									) : null}
								</div>
							);
						}

						return (
							<div className="st-page">
								<header className="bn-head">
									<button
										type="button"
										className="bn-add"
										onClick={() => {
											const id = `banner-${Date.now()}`;
											setBannersCfg(list => [...list, { id, name: 'New Banner', transition: 'fade', overlayColor: '#001d4a', active: true, slides: [] }]);
											setBannerEditId(id);
										}}
									>
										<Plus size={16} aria-hidden /> إضافة
									</button>
									<span className="bn-sh-title">
										<span className="bn-count">{bannersCfg.length}</span>
										<h2>البنرات</h2>
										<span className="bn-icon"><LayoutGrid size={20} aria-hidden /></span>
									</span>
								</header>

								<div className="bn-list">
									{bannersCfg.map(banner => (
										<article key={banner.id} className="bn-row">
											<button type="button" className="bn-row-main" onClick={() => setBannerEditId(banner.id)}>
												<span className="bn-row-icon" aria-hidden><Layers size={20} /></span>
												<span className="bn-row-text">
													<b dir="ltr">{banner.name}</b>
													<span className="bn-pill">{banner.slides.length} شريحة</span>
												</span>
											</button>
											<div className="bn-row-actions">
												<button
													type="button"
													aria-label="حذف البنر"
													onClick={() => {
														if (window.confirm(`حذف بنر ${banner.name}؟`)) {
															const next = bannersCfg.filter(item => item.id !== banner.id);
															setBannersCfg(next);
															void saveBanners(next);
														}
													}}
												>
													<Trash2 size={17} />
												</button>
												<button type="button" aria-label="تعديل البنر" onClick={() => setBannerEditId(banner.id)}>
													<Pencil size={17} />
												</button>
												<button
													type="button"
													className={banner.active ? 'bn-status on' : 'bn-status'}
													onClick={() => updateBanner(banner.id, { active: !banner.active })}
												>
													{banner.active ? 'Active' : 'Inactive'}
												</button>
											</div>
										</article>
									))}
								</div>
							</div>
						);
					})() : marketingTab === 'offers' ? (() => {
						const activeOffers = (admin?.coupons ?? []).filter(coupon => coupon.enabled);
						return (
							<div className="st-page">
								<header className="ab-head">
									<div>
										<h1>العروض الخاصة</h1>
										<p>العروض والخصومات النشطة حالياً في متجرك.</p>
									</div>
									<span className="ab-ico" aria-hidden><Percent size={22} /></span>
								</header>
								{activeOffers.length === 0 ? (
									<div className="ab-empty">
										<Percent size={26} aria-hidden />
										<b>لا توجد عروض نشطة حالياً</b>
										<p>أنشئ كوبون خصم من قسم الكوبونات وسيظهر هنا كعرض خاص نشط.</p>
									</div>
								) : (
									<div className="ab-list">
										{activeOffers.map(offer => (
											<article key={offer.code} className="ab-card">
												<div className="ab-card-head">
													<span className="ab-card-id" dir="ltr">{offer.code}</span>
													<span className="st-badge on">نشط</span>
												</div>
												<div className="ab-item">
													<span>قيمة الخصم</span>
													<span>{offer.kind === 'percent' ? `${offer.value}%` : `${offer.value} د.ب`}</span>
												</div>
												<div className="ab-item">
													<span>مرات الاستخدام</span>
													<span>{offer.uses}</span>
												</div>
											</article>
										))}
									</div>
								)}
							</div>
						);
					})() : couponView === 'new' ? (
						<>
							<div className="cp-head">
								<div>
									<button type="button" className="cp-back" onClick={() => setCouponView('list')}>
										<ArrowRight size={15} aria-hidden /> كوبون جديد
									</button>
									<h1>إنشاء كوبون خصم</h1>
									<p>أنشئ رمزًا واضحًا وحدد قيمة الخصم وشروط استخدامه.</p>
								</div>
							</div>

							<section className="cp-card">
								<div className="cp-card-head">
									<span className="ico" aria-hidden><TicketPercent size={20} /></span>
									<div>
										<h3>بيانات الخصم</h3>
										<p>حدد الرمز ونوع الخصم وقيمته.</p>
									</div>
								</div>
								<div className="cp-body">
									<div className="cp-field">
										<label>رمز الكوبون <i>*</i></label>
										<div className="cp-input-wrap">
											<span className="ic" aria-hidden><TicketPercent size={16} /></span>
											<input
												type="text"
												value={couponDraft.code}
												placeholder="مثال: SUMMER25"
												style={couponDraft.code ? { borderColor: '#8a5f1c' } : undefined}
												onChange={e => setCouponDraft({ ...couponDraft, code: e.target.value.toUpperCase() })}
											/>
										</div>
										<small>سيكتب العميل هذا الرمز عند إتمام الطلب.</small>
									</div>
									<div className="cp-field">
										<label>نوع الخصم <i>*</i></label>
										<select
											value={couponDraft.kind}
											onChange={e => setCouponDraft({ ...couponDraft, kind: e.target.value as 'percent' | 'fixed' })}
										>
											<option value="percent">نسبة مئوية</option>
											<option value="fixed">مبلغ ثابت</option>
										</select>
									</div>
									<div className="cp-field">
										<label>قيمة الخصم <i>*</i></label>
										<div className="cp-input-wrap">
											<span className="ic" aria-hidden>
												{couponDraft.kind === 'percent' ? <Percent size={16} /> : <DollarSign size={16} />}
											</span>
											<input
												inputMode="decimal"
												value={couponDraft.value}
												onChange={e => setCouponDraft({ ...couponDraft, value: e.target.value })}
											/>
										</div>
									</div>
								</div>
							</section>

							<section className="cp-card">
								<div className="cp-card-head">
									<span className="ico" aria-hidden><ShieldCheck size={20} /></span>
									<div>
										<h3>شروط الاستخدام</h3>
										<p>اترك الحدود فارغة إذا كان الاستخدام غير محدود.</p>
									</div>
								</div>
								<div className="cp-body">
									<div className="cp-field">
										<label>الحد الأدنى للطلب</label>
										<div className="cp-input-wrap">
											<span className="ic" aria-hidden><Tag size={16} /></span>
											<input
												inputMode="decimal"
												value={couponDraft.minOrder}
												onChange={e => setCouponDraft({ ...couponDraft, minOrder: e.target.value })}
											/>
										</div>
									</div>
									<div className="cp-field">
										<label>إجمالي مرات الاستخدام</label>
										<div className="cp-input-wrap">
											<span className="ic" aria-hidden><Users size={16} /></span>
											<input
												inputMode="numeric"
												value={couponDraft.maxUses}
												placeholder="غير محدود"
												onChange={e => setCouponDraft({ ...couponDraft, maxUses: e.target.value })}
											/>
										</div>
									</div>
									<div className="cp-field">
										<label>الحد لكل عميل</label>
										<div className="cp-input-wrap">
											<span className="ic" aria-hidden><Users size={16} /></span>
											<input
												inputMode="numeric"
												value={couponDraft.maxPerCustomer}
												placeholder="غير محدود"
												onChange={e => setCouponDraft({ ...couponDraft, maxPerCustomer: e.target.value })}
											/>
										</div>
									</div>
								</div>
							</section>

							<section className="cp-card">
								<div className="cp-card-head">
									<span className="ico" aria-hidden><CalendarDays size={20} /></span>
									<div>
										<h3>مدة الصلاحية</h3>
										<p>يمكنك تشغيل الكوبون دون تحديد تواريخ.</p>
									</div>
								</div>
								<div className="cp-body">
									<div className="cp-field">
										<label>تاريخ البداية</label>
										<div className="cp-input-wrap">
											<span className="ic" aria-hidden><CalendarDays size={16} /></span>
											<input
												type="date"
												value={couponDraft.startsAt}
												onChange={e => setCouponDraft({ ...couponDraft, startsAt: e.target.value })}
											/>
										</div>
									</div>
									<div className="cp-field">
										<label>تاريخ النهاية</label>
										<div className="cp-input-wrap">
											<span className="ic" aria-hidden><CalendarDays size={16} /></span>
											<input
												type="date"
												value={couponDraft.endsAt}
												onChange={e => setCouponDraft({ ...couponDraft, endsAt: e.target.value })}
											/>
										</div>
									</div>
								</div>
							</section>

							<section className="cp-card">
								<div className="cp-card-head">
									<span className="ico" aria-hidden><FolderTree size={20} /></span>
									<div>
										<h3>الفئات المشمولة</h3>
										<p>اترك الاختيار فارغًا ليشمل الكوبون جميع الفئات. يُحسب الخصم على المنتجات المشمولة فقط، قبل الضريبة والشحن.</p>
									</div>
								</div>
								<div className="cp-body">
									<div className="cp-field">
										<label>البحث عن فئة</label>
										<input
											type="search"
											value={couponDraft.categoryQuery}
											placeholder="ابحث عن فئة..."
											onChange={e => setCouponDraft({ ...couponDraft, categoryQuery: e.target.value })}
										/>
									</div>
									{(admin?.categories ?? [])
										.filter(category => !couponDraft.categoryQuery.trim() || category.name.includes(couponDraft.categoryQuery.trim()))
										.map(category => (
											<label key={category.id} className="cp-check">
												<input
													type="checkbox"
													checked={couponDraft.categories.includes(category.name)}
													onChange={e =>
														setCouponDraft({
															...couponDraft,
															categories: e.target.checked
																? [...couponDraft.categories, category.name]
																: couponDraft.categories.filter(name => name !== category.name),
														})
													}
												/>
												<span>{category.name}</span>
											</label>
										))}
									<label className="cp-check">
										<input
											type="checkbox"
											checked={couponDraft.includeSubcategories}
											onChange={e => setCouponDraft({ ...couponDraft, includeSubcategories: e.target.checked })}
										/>
										<span>تضمين الفئات الفرعية للفئات المحددة</span>
									</label>
								</div>
							</section>

							<section className="cp-card">
								<div className="cp-card-head">
									<span className="ico" aria-hidden><Sparkles size={20} /></span>
									<div>
										<h3>التفعيل والتوافق</h3>
										<p>تحكم في حالة الكوبون وإمكانية جمعه مع التخفيضات الأخرى.</p>
									</div>
								</div>
								<div className="cp-body">
									<div className="cp-togglerow">
										<div className="cp-toggle-info">
											<span className="cp-row-ico" aria-hidden><Check size={16} /></span>
											<div>
												<b>الكوبون نشط</b>
												<label>يمكن للعملاء استخدامه خلال مدة الصلاحية.</label>
											</div>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={couponDraft.enabled}
											aria-label="الكوبون نشط"
											className={couponDraft.enabled ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setCouponDraft({ ...couponDraft, enabled: !couponDraft.enabled })}
										>
											<i />
										</button>
									</div>
									<div className="cp-togglerow">
										<div className="cp-toggle-info">
											<span className="cp-row-ico" aria-hidden><Tag size={16} /></span>
											<div>
												<b>يعمل مع خصومات المنتجات</b>
												<label>يسمح بجمع الكوبون مع خصم المنتج العادي.</label>
											</div>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={couponDraft.stacksWithProductDiscounts}
											aria-label="يعمل مع خصومات المنتجات"
											className={couponDraft.stacksWithProductDiscounts ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setCouponDraft({ ...couponDraft, stacksWithProductDiscounts: !couponDraft.stacksWithProductDiscounts })}
										>
											<i />
										</button>
									</div>
									<div className="cp-togglerow">
										<div className="cp-toggle-info">
											<span className="cp-row-ico" aria-hidden><Percent size={16} /></span>
											<div>
												<b>يعمل مع العروض الخاصة</b>
												<label>يسمح بجمع الكوبون مع أسعار العروض الخاصة.</label>
											</div>
										</div>
										<button
											type="button"
											role="switch"
											aria-checked={couponDraft.stacksWithSale}
											aria-label="يعمل مع العروض الخاصة"
											className={couponDraft.stacksWithSale ? 'cp-switch on' : 'cp-switch'}
											onClick={() => setCouponDraft({ ...couponDraft, stacksWithSale: !couponDraft.stacksWithSale })}
										>
											<i />
										</button>
									</div>
									<div className="cp-field">
										<label>عند وجود منتجات مخفضة في السلة</label>
										<select
											value={couponDraft.discountedBehavior}
											onChange={e => setCouponDraft({ ...couponDraft, discountedBehavior: e.target.value as 'reject' | 'allow' })}
										>
											<option value="reject">رفض الكوبون للسلة</option>
											<option value="allow">السماح بالكوبون</option>
										</select>
										<small>لا يمكن استخدام الكوبون إذا احتوت السلة على أي منتج مخفض. هذا هو السلوك الافتراضي للكوبونات الحالية.</small>
									</div>
								</div>
							</section>

							<div className="cp-actions">
								<button type="button" className="cp-primary" disabled={busy} onClick={() => void saveCoupon()}>
									{busy ? '…' : 'إنشاء الكوبون'}
								</button>
								<button
									type="button"
									className="cp-cancel"
									onClick={() => {
										setCouponView('list');
										resetCouponDraft();
									}}
								>
									إلغاء
								</button>
							</div>
						</>
					) : (
						<>
							<div className="cp-head">
								<div>
									<h1>الكوبونات</h1>
									<p>أنشئ رموز خصم وتحكم في شروط استخدامها.</p>
								</div>
								<button
									type="button"
									className="cp-newbtn"
									onClick={() => {
										resetCouponDraft();
										setCouponView('new');
									}}
								>
									<Plus size={16} aria-hidden /> إنشاء كوبون
								</button>
							</div>
							{(admin?.coupons ?? []).length === 0 ? (
								<p className="cp-empty">لا توجد كوبونات بعد.</p>
							) : (
								<div className="cp-list">
									{(admin?.coupons ?? []).map(coupon => (
										<div key={coupon.code} className="cp-item">
											<div className="cp-item-main">
												<b dir="ltr">{coupon.code}</b>
												<span>
													{coupon.kind === 'percent' ? `${coupon.value}%` : `${coupon.value} د.ب`} · استُخدم {coupon.uses} مرة
												</span>
											</div>
											<button
												type="button"
												role="switch"
												aria-checked={coupon.enabled}
												aria-label="تفعيل الكوبون"
												className={coupon.enabled ? 'cp-switch on' : 'cp-switch'}
												onClick={() => void post({ action: 'coupon-toggle', code: coupon.code }).then(() => load())}
											>
												<i />
											</button>
											<button
												type="button"
												className="cp-del"
												aria-label="حذف الكوبون"
												onClick={() => {
													if (window.confirm(`حذف الكوبون ${coupon.code}؟`)) {
														void post({ action: 'coupon-delete', code: coupon.code }).then(() => load());
													}
												}}
											>
												<Trash2 size={16} />
											</button>
										</div>
									))}
								</div>
							)}
						</>
					)}
				</div>
			) : null}


			{tab === 'loyalty' ? (
				<section className="loy" dir="rtl">
					<header className="loy-head">
						<h1>إعدادات برنامج الولاء</h1>
						<p>إدارة نقاط الولاء والمكافآت والإحالات في متجرك.</p>
					</header>

					<div className="loy-tabs" role="tablist" aria-label="برنامج الولاء">
						<button
							type="button"
							role="tab"
							aria-selected={loyaltyTab === 'settings'}
							className={loyaltyTab === 'settings' ? 'on' : ''}
							onClick={() => setLoyaltyTab('settings')}
						>
							الإعدادات
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={loyaltyTab === 'logs'}
							className={loyaltyTab === 'logs' ? 'on' : ''}
							onClick={() => setLoyaltyTab('logs')}
						>
							السجلات
						</button>
					</div>

					<div className="loy-locked">
						<strong>
							<Lock size={18} strokeWidth={2.2} aria-hidden /> نظام الولاء والإحالات إضافة مدفوعة
						</strong>
						<p>اشتر إضافة الولاء والإحالات لتفعيلها وإدارتها من هنا.</p>
						<button type="button" onClick={() => flash('شراء إضافة الولاء والإحالات يتم من لوحة لاما')}>
							شراء الإضافة
						</button>
					</div>

					{loyaltyTab === 'settings' ? (
						<>
							<div className="loy-toggle">
								<div className="loy-toggle-info">
									<Award size={18} aria-hidden />
									<div>
										<b>تفعيل برنامج الولاء</b>
										<span>{loyalty.enabled ? 'مفعل' : 'معطل'}</span>
									</div>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={loyalty.enabled}
									aria-label="تفعيل برنامج الولاء"
									className={loyalty.enabled ? 'loy-switch on' : 'loy-switch'}
									onClick={() => changeLoyalty({ enabled: !loyalty.enabled })}
								>
									<i />
								</button>
							</div>

							<label className="loy-field">
								<span>نقاط لكل عملة منفقة</span>
								<input
									inputMode="decimal"
									value={loyalty.pointsPerCurrency}
									onChange={event => changeLoyalty({ pointsPerCurrency: event.target.value })}
								/>
							</label>
							<label className="loy-field">
								<span>قيمة النقطة (بالعملة)</span>
								<input
									inputMode="decimal"
									value={loyalty.pointValue}
									onChange={event => changeLoyalty({ pointValue: event.target.value })}
								/>
							</label>
							<label className="loy-field">
								<span>نقاط المكافأة للعميل الجديد (محل)</span>
								<input
									inputMode="numeric"
									value={loyalty.signupBonus}
									onChange={event => changeLoyalty({ signupBonus: event.target.value })}
								/>
							</label>
							<label className="loy-field">
								<span>فترة الانتظار قبل منح المُحيل (ساعات)</span>
								<input
									inputMode="numeric"
									value={loyalty.referralHoldHours}
									onChange={event => changeLoyalty({ referralHoldHours: event.target.value })}
								/>
							</label>
							<label className="loy-field">
								<span>الحد الأدنى للطلب لكسب النقاط (اختياري)</span>
								<input
									inputMode="decimal"
									value={loyalty.minOrderForPoints}
									onChange={event => changeLoyalty({ minOrderForPoints: event.target.value })}
								/>
							</label>
							<label className="loy-field">
								<span>الحد الأدنى للنقاط للاستبدال</span>
								<input
									inputMode="numeric"
									value={loyalty.minRedeemPoints}
									onChange={event => changeLoyalty({ minRedeemPoints: event.target.value })}
								/>
							</label>
							<label className="loy-field">
								<span>الحد الأقصى للنقاط في الطلب الواحد (اختياري)</span>
								<input
									inputMode="numeric"
									value={loyalty.maxPointsPerOrder}
									onChange={event => changeLoyalty({ maxPointsPerOrder: event.target.value })}
								/>
							</label>
							<label className="loy-field">
								<span>مدة صلاحية النقاط (بالأيام) (اختياري)</span>
								<input
									inputMode="numeric"
									value={loyalty.expiryDays}
									onChange={event => changeLoyalty({ expiryDays: event.target.value })}
								/>
							</label>

							<div className="loy-toggle">
								<div>
									<b>استبدال النقاط تلقائياً عند الدفع</b>
								</div>
								<button
									type="button"
									role="switch"
									aria-checked={loyalty.autoRedeem}
									aria-label="استبدال النقاط تلقائياً عند الدفع"
									className={loyalty.autoRedeem ? 'loy-switch on' : 'loy-switch'}
									onClick={() => changeLoyalty({ autoRedeem: !loyalty.autoRedeem })}
								>
									<i />
								</button>
							</div>

							<button type="button" className="loy-save" disabled={!loyaltyDirty || busy} onClick={() => void saveLoyalty()}>
								{busy ? '…' : 'حفظ التغييرات'}
							</button>
						</>
					) : (
						<>
							<h2 className="loy-sub">نظرة عامة</h2>
							<div className="loy-stats">
								<div className="loy-stat">
									<span className="loy-ico blue"><Users size={20} aria-hidden /></span>
									<div>
										<small>إجمالي العملاء</small>
										<b>0</b>
									</div>
								</div>
								<div className="loy-stat">
									<span className="loy-ico green"><Wallet size={20} aria-hidden /></span>
									<div>
										<small>النقاط المتاحة</small>
										<b>0</b>
									</div>
								</div>
								<div className="loy-stat">
									<span className="loy-ico yellow"><TrendingUp size={20} aria-hidden /></span>
									<div>
										<small>النقاط المعلّقة</small>
										<b>0</b>
									</div>
								</div>
								<div className="loy-stat">
									<span className="loy-ico purple"><Gift size={20} aria-hidden /></span>
									<div>
										<small>إجمالي المكتسبة</small>
										<b>0</b>
									</div>
								</div>
							</div>

							<section className="loy-card">
								<h3>
									<Award size={18} aria-hidden /> ملخص الحركات
								</h3>
								<div className="loy-rows">
									{['إجمالي الحركات', 'معلّقة', 'منجزة', 'ملغاة'].map(label => (
										<div key={label} className="loy-row">
											<small>{label}</small>
											<b>0</b>
										</div>
									))}
								</div>
							</section>

							<section className="loy-card">
								<h3>آخر الحركات</h3>
								<p className="loy-empty">لا توجد حركات بعد.</p>
							</section>

							<section className="loy-card">
								<h3>أفضل العملاء</h3>
								<p className="loy-empty">لا يوجد عملاء بمحافظ نقاط بعد.</p>
							</section>

							<button type="button" className="loy-all" onClick={() => flash('لا توجد حركات ولاء بعد')}>
								عرض جميع الحركات
							</button>
						</>
					)}
				</section>
			) : null}


			{tab === 'alerts' ? (
				<>
					{alertCounts ? (
						<section className="kpis">
							<article className="kpi">
								<span className="kpi-label">طلبات جديدة تحتاج مراجعة</span>
								<b>{alertCounts.all.newOrders}</b>
								<span className="kpi-note">من إجمالي {alertCounts.all.total} تنبيه</span>
							</article>
							<article className="kpi">
								<span className="kpi-label">طلبات متأخرة</span>
								<b>{alertCounts.all.late}</b>
								<span className="kpi-note">تجاوزت المدة المسموحة</span>
							</article>
							<article className="kpi">
								<span className="kpi-label">البحرين</span>
								<b>
									{alertCounts.bahrain.newOrders} · {alertCounts.bahrain.late}
								</b>
								<span className="kpi-note">جديد · متأخر</span>
							</article>
							<article className="kpi">
								<span className="kpi-label">الشحن الدولي</span>
								<b>
									{alertCounts.international.newOrders} · {alertCounts.international.late}
								</b>
								<span className="kpi-note">جديد · متأخر</span>
							</article>
						</section>
					) : null}

					{alerts.length === 0 ? (
						<p className="empty">لا توجد تنبيهات حالياً — كل الطلبات على المسار 🎉</p>
					) : (
						alerts.map(alert => (
							<article key={`${alert.orderNumber}-${alert.type}`} className={`alert ${alert.severity}`}>
								<div className="alert-head">
									<span className="pill" style={{ background: alert.severity === 'high' ? '#b3261e' : '#c08a2e' }}>
										{alert.type === 'new'
											? 'جديد'
											: alert.type === 'late'
												? 'متأخر'
												: alert.type === 'ready'
													? 'جاهز للشحن'
													: alert.type === 'stale'
														? 'بدون تحديث'
														: 'تدخل يدوي'}
									</span>
									<span dir="ltr">#{alert.orderNumber}</span>
									<span className="alert-hours">{alert.hours} ساعة</span>
								</div>
								<div className="alert-body">
									<b>{alert.label}</b>
									<span>
										👤 {alert.name} · {alert.country} · {STATUS_LABELS[alert.status]}
									</span>
									<span>الإجراء المطلوب: {alert.action}</span>
								</div>
								<button type="button" className="wide" onClick={() => openAlert(alert.orderNumber)}>
									افتح الطلب وحدّثه
								</button>
							</article>
						))
					)}
				</>
			) : null}

			{toast ? <div className="toast">{toast}</div> : null}

			{receipt ? (
				<div className="receipt-modal">
					<div className="receipt-head">
						<button type="button" className="mini-btn" onClick={() => setReceipt(null)}>
							رجوع ←
						</button>
						<b>{receipt.title}</b>
						<button type="button" className="mini-btn" onClick={() => window.print()}>
							🖨 طباعة
						</button>
					</div>
					<div className="receipt-sheet" dangerouslySetInnerHTML={{ __html: receipt.body }} />
				</div>
			) : null}

			{lightbox ? (
				<div className="lightbox">
					<div className="lightbox-head">
						<button type="button" onClick={() => setLightbox(null)}>
							رجوع ←
						</button>
						<b>صورة المنتج</b>
						<span />
					</div>
					<button type="button" className="lightbox-img" onClick={() => setLightbox(null)} aria-label="إغلاق الصورة">
						<img src={lightbox} alt="" />
					</button>
				</div>
			) : null}

			{wizard ? (
				<ProductWizard
					initial={wizard}
					categories={(admin?.categories ?? []).map(category => ({ id: category.id, name: category.name }))}
					alerts={(admin?.stockAlerts ?? []).filter(alert => wizard.id && alert.productId === wizard.id).map(alert => ({ id: alert.id, email: alert.email, createdAt: alert.createdAt, notifiedAt: alert.notifiedAt }))}
					onClose={() => {
						setWizard(null);
						if (storeTab === 'new') setStoreTab('products');
					}}
					onSaved={() => {
						setWizard(null);
						setStoreTab('products');
						void load();
					}}
				/>
			) : null}

			{drawerOpen ? <button type="button" className="drawer-overlay" aria-label="إغلاق" onClick={() => setDrawerOpen(false)} /> : null}

			<aside className={`drawer${drawerOpen ? ' open' : ''}`} dir="rtl">
				<div className="drawer-head">
					<span className="drawer-brand">Lamma</span>
				</div>

				<nav className="drawer-nav">
					{SIDE_MENU.map(group => {
						const active = tab === group.key || (group.children ?? []).some(child => child.key === tab);
						return (
							<div key={group.key} className="drawer-group">
								<button
									type="button"
									className={active ? 'g on' : 'g'}
									onClick={() => {
										if (group.soon) {
											flash('هذا القسم غير متوفر في لوحتك حالياً');
											return;
										}
										if (group.children) {
											setGroupOpen(current => (current === group.key ? null : group.key));
											return;
										}
										setTab(group.key as Tab);
										setDrawerOpen(false);
									}}
								>
									<span className="ico" aria-hidden>{group.icon}</span>
									<span>{group.label}</span>
									{group.children || group.soon ? <i className="chev">{groupOpen === group.key ? '⌄' : '‹'}</i> : null}
								</button>

								{group.children && groupOpen === group.key ? (
									<div className="drawer-sub">
										{group.children.map(child => (
											<button
												key={child.key}
												type="button"
												className={
													group.key === 'store'
														? tab === 'store' && storeTab === (child.key as StoreTab)
															? 'on'
															: ''
														: group.key === 'settings'
															? tab === 'settings' && settingsTab === (child.key as SettingsTab)
																? 'on'
																: ''
															: group.key === 'content'
																? tab === 'content'
																	? 'on'
																	: ''
																: group.key === 'marketing'
																? tab === 'marketing'
																	? 'on'
																	: ''
																: tab === (child.key as Tab)
																	? 'on'
																	: ''
												}
												onClick={() => {
													if (group.key === 'store') {
														setTab('store');
														setStoreTab(child.key as StoreTab);
													} else if (group.key === 'settings') {
														setTab('settings');
														setSettingsTab(child.key as SettingsTab);
													} else if (group.key === 'content') {
														setTab('content');
														setContentTab('list');
													} else if (group.key === 'marketing') {
														if (child.key === 'loyalty') {
															setTab('loyalty');
														} else {
															setTab('marketing');
															setCouponView('list');
															setMarketingTab(child.key as 'coupons' | 'banners' | 'offers' | 'stock-alerts' | 'ig-bot');
														}
													} else {
														setTab(child.key as Tab);
													}
													setDrawerOpen(false);
												}}
											>
												<span className="ico" aria-hidden>{child.icon}</span>
												{child.label}
											</button>
										))}
									</div>
								) : null}
							</div>
						);
					})}

					<a className="drawer-go" href="/" target="_blank" rel="noreferrer">
						<span className="ico" aria-hidden><Globe size={18} /></span>
						<span>انتقل للمتجر</span>
					</a>
				</nav>

				<div className="drawer-foot">
					{installEvent ? (
						<button
							type="button"
							className="install"
							onClick={() => {
								installEvent.prompt();
								setInstallEvent(null);
							}}
						>
							📲 ثبّت التطبيق على جوالك
						</button>
					) : null}
					<div className="drawer-tools">
						<button type="button" onClick={() => setDark(!dark)} aria-label="تبديل الوضع">
							{dark ? <Sun size={17} /> : <Moon size={17} />}
						</button>
						<button type="button" onClick={() => window.location.assign('/shop')} aria-label="اللغة">
							<Languages size={17} />
						</button>
					</div>
					<div className="drawer-store">
						<img src={logoImage} alt="" />
						<div>
							<b>مخاوير العين</b>
							<span dir="ltr">makhaweeraleen@gmail.com</span>
							<small>Owner · مخاوير العين</small>
						</div>
					</div>
					<button type="button" className="drawer-logout" onClick={() => void post({ action: 'logout' }).then(() => setAuthed(false))}>
						تسجيل الخروج
					</button>
				</div>
			</aside>
		</main>
	);
}

function Styles() {
	return (
		<style>{`
			body:has(.dash) .announcement, body:has(.dash) header.site-header, body:has(.dash) footer,
			body:has(.dash) .currency-float, body:has(.dash) .cookie-banner { display: none !important; }
			.dash { --bg:#faf7f2; --card:#fff; --line:#efe4da; --ink:#4a3b40; --muted:#8d7b80; --brand:#8a4b63; --navy:#2b3a5b; --gold:#c8a24a;
				min-height: 100vh; background: var(--bg); color: var(--ink); font-family: 'Cairo', system-ui, sans-serif;
				padding: 14px 14px 96px; }
			.dash.dark { --bg:#0f0d0e; --card:#181416; --line:#2a2327; --ink:#efe4e8; --muted:#b7abb0; }
			.dash h1 { font-size: 20px; margin: 0; }
			.dash h2 { font-size: 16px; margin: 0 0 12px; color: var(--brand); }
			.dash.dark h2 { color: #e9a9bd; }
			.top { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; position: sticky; top: 0; z-index: 30; background: var(--bg); padding-block: 10px; padding-top: max(10px, env(safe-area-inset-top)); margin-inline: -14px; padding-inline: 14px; }
			.top .avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--brand); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; }
			.top-title { display: grid; flex: 1; text-align: center; }
			.top-title b { font-size: 16px; }
			.top-title span { font-size: 12px; color: var(--muted); }
			.top .icon { width: 40px; height: 40px; border-radius: 12px; border: 1px solid var(--line); background: var(--card); color: var(--brand); font-size: 16px; cursor: pointer; }
			.range { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 8px 12px; margin-bottom: 14px; }
			.range button { border: 0; background: transparent; color: var(--muted); font-family: inherit; font-size: 13px; padding: 6px 10px; border-radius: 8px; cursor: pointer; }
			.range button.on { background: var(--brand); color: #fff; font-weight: 700; }
			.range-note { margin-inline-start: auto; font-size: 11px; color: var(--muted); }
			.kpis { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
			.kpi { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 14px; display: grid; gap: 6px; }
			.kpi-label { font-size: 12px; color: var(--muted); }
			.kpi b { font-size: 18px; color: var(--ink); }
			.kpi-note, .kpi-change { font-size: 11px; color: var(--muted); }
			.kpi-change { color: #1f7a6b; }
			.kpi-change.down { color: #b3261e; }
			.card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 16px; margin-bottom: 14px; }
			.legend { display: flex; align-items: center; gap: 14px; font-size: 12px; color: var(--muted); margin-bottom: 6px; }
			.dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
			.dot.navy { background: var(--navy); }
			.dot.gold { background: var(--gold); }
			.dash-chart { width: 100%; height: auto; max-height: 240px; display: block; }
			.bar-row { display: grid; grid-template-columns: 104px 1fr 46px; align-items: center; gap: 8px; margin-bottom: 9px; font-size: 13px; }
			.bar-name { display: flex; align-items: center; gap: 6px; color: var(--ink); }
			.flag-img { border-radius: 2px; object-fit: cover; box-shadow: 0 0 0 1px rgba(0,0,0,.08); }
			.flag { font-size: 15px; line-height: 1; }
			.bar-track { background: #f1e8df; border-radius: 999px; height: 12px; overflow: hidden; }
			.dash.dark .bar-track { background: #2a2327; }
			.bar-fill { display: block; height: 100%; background: linear-gradient(90deg, var(--navy), var(--gold)); border-radius: 999px; }
			.bar-value { color: var(--muted); font-size: 12px; }
			.table { display: grid; gap: 6px; overflow-x: auto; }
			.thead, .trow { display: grid; grid-template-columns: 74px 1fr 76px 92px 70px 92px; gap: 8px; align-items: center; font-size: 12px; min-width: 520px; }
			.thead { color: var(--muted); border-bottom: 1px solid var(--line); padding-bottom: 8px; }
			.trow { background: transparent; border: 0; border-bottom: 1px solid var(--line); padding: 9px 0; cursor: pointer; font-family: inherit; color: var(--ink); text-align: start; }
			.pill { font-size: 11px; color: #fff; border-radius: 999px; padding: 4px 10px; justify-self: start; white-space: nowrap; }
			.icon.bell { position: relative; }
			.badge { position: absolute; top: -6px; inset-inline-end: -6px; background: #b3261e; color: #fff; border-radius: 999px; font-size: 10px; padding: 2px 6px; font-weight: 700; }
			.alert { background: var(--card); border: 1px solid var(--line); border-inline-start: 4px solid #c08a2e; border-radius: 14px; padding: 12px; margin-bottom: 10px; }
			.alert.high { border-inline-start-color: #b3261e; }
			.alert-head { display: flex; align-items: center; gap: 10px; font-size: 13px; margin-bottom: 8px; }
			.alert-hours { margin-inline-start: auto; font-size: 12px; color: var(--muted); }
			.alert-body { display: grid; gap: 4px; font-size: 13px; }
			.alert-body b { color: var(--brand); }
			.alert-body span { color: var(--muted); font-size: 12px; }
			.timeline { display: grid; gap: 8px; background: var(--bg); border: 1px dashed var(--line); border-radius: 12px; padding: 12px; }
			.timeline h4 { margin: 0 0 4px; font-size: 13px; color: var(--brand); }
			.tl-row { display: flex; align-items: center; gap: 8px; font-size: 12px; }
			.tl-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--line); flex: none; }
			.tl-dot.now { background: var(--brand); box-shadow: 0 0 0 3px rgba(138,75,99,.15); }
			.tl-label { flex: 1; color: var(--ink); }
			.tl-at { color: var(--muted); font-size: 11px; }
			.filters { display: grid; gap: 8px; margin-bottom: 12px; }
			.filters input, .filters select, .field input, .track-row input { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 10px; padding: 11px 12px; font-size: 14px; font-family: inherit; width: 100%; }
			.filters button, .chips button, .track-row button, .wide { border: 1px solid var(--line); background: var(--card); color: var(--brand); border-radius: 10px; padding: 11px 14px; font-size: 14px; font-family: inherit; cursor: pointer; }
			.chips button.on, .wide:not(.ghost) { background: var(--brand); color: #fff; border-color: var(--brand); font-weight: 700; }
			.wide { width: 100%; margin-bottom: 10px; }
			.wide.ghost { background: transparent; color: var(--muted); }
			.count { font-size: 12px; color: var(--muted); }
			/* Lamma-style order cards */
			.seg { display: flex; gap: 8px; overflow-x: auto; padding: 4px 0 10px; }
			.seg button { white-space: nowrap; border: 1px solid var(--line); background: var(--card); color: var(--muted); border-radius: 999px; padding: 9px 14px; font-family: inherit; font-size: 13px; cursor: pointer; }
			.seg button.on { background: var(--brand); border-color: var(--brand); color: #fff; font-weight: 700; }
			.ogroup { margin-bottom: 18px; }
			.group-title { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 15px; color: var(--ink); margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid var(--line); }
			.ocard { background: var(--card); border: 1px solid var(--line); border-radius: 16px; margin-bottom: 12px; overflow: hidden; }
			.ocard-head { display: flex; align-items: center; gap: 10px; padding: 14px 14px 6px; font-size: 15px; }
			.ocard-head b { flex: 1; }
			.chip { border: 1px solid var(--line); background: var(--bg); color: var(--muted); border-radius: 10px; padding: 6px 10px; font-size: 12px; }
			.odot { width: 10px; height: 10px; border-radius: 50%; flex: none; }
			.orow { display: flex; align-items: center; gap: 10px; padding: 5px 14px; font-size: 13px; }
			.orow.small { font-size: 12px; color: var(--muted); }
			.oname { font-size: 17px; color: var(--ink); }
			.odate { margin-inline-start: auto; font-size: 11px; color: var(--muted); }
			.ototal { margin-inline-end: auto; font-size: 17px; }
			.ostatus { color: #059669; font-size: 13px; font-weight: 700; }
			.ostatus.wait { color: #b45309; }
			.ocard-foot { display: flex; align-items: center; justify-content: space-between; width: 100%; border: 0; border-top: 1px solid var(--line); background: transparent; color: var(--brand); font-family: inherit; font-size: 13px; padding: 13px 14px; cursor: pointer; }
			.ocard-body { border-top: 1px dashed var(--line); padding: 12px 14px 14px; display: grid; gap: 10px; }
			.obody-title { margin: 0; font-size: 13px; color: var(--muted); font-weight: 700; }
			.oitem { display: flex; align-items: center; gap: 10px; background: var(--bg); border: 1px solid var(--line); border-radius: 12px; padding: 10px; }
			.oitem-img { border: 0; padding: 0; cursor: zoom-in; width: 52px; height: 52px; border-radius: 9px; overflow: hidden; background: var(--card); display: flex; align-items: center; justify-content: center; flex: none; font-size: 20px; }
			.oitem-img img { width: 100%; height: 100%; object-fit: cover; }
			.oitem-info { display: grid; gap: 2px; flex: 1; font-size: 13px; min-width: 0; }
			.oitem-info span { font-size: 11px; color: var(--muted); }
			.oitem-price { font-size: 14px; }
			.oaddress { display: grid; gap: 4px; background: var(--bg); border: 1px solid var(--line); border-radius: 12px; padding: 12px; font-size: 13px; }
			.oaddress span:first-child { font-weight: 700; }
			.od-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
			.od-head b { flex: 1; text-align: center; font-size: 16px; }
			.od-actions { display: flex; gap: 8px; margin-bottom: 12px; }
			.od-actions button { flex: 1; border: 1px solid var(--line); background: var(--card); color: var(--brand); border-radius: 12px; padding: 12px; font-family: inherit; font-size: 13px; cursor: pointer; }
			.od-banner { background: #d9f5e3; color: #14663a; border-radius: 12px; padding: 14px; text-align: center; font-weight: 700; margin-bottom: 14px; font-size: 14px; }
			.od-banner.wait { background: #fdf0d5; color: #8a5a12; }
			.lightbox { position: fixed; inset: 0; background: rgba(0,0,0,.92); z-index: 60; display: flex; flex-direction: column; padding: 12px; padding-top: max(12px, env(safe-area-inset-top)); }
			.lightbox-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
			.lightbox-head button { border: 1px solid rgba(255,255,255,.35); background: rgba(255,255,255,.12); color: #fff; border-radius: 10px; padding: 10px 14px; font-family: inherit; font-size: 14px; cursor: pointer; }
			.lightbox-head b { flex: 1; text-align: center; color: #fff; font-size: 14px; }
			.lightbox-img { flex: 1; border: 0; background: transparent; display: flex; align-items: center; justify-content: center; padding: 0; cursor: zoom-out; }
			.lightbox img { max-width: 100%; max-height: 82vh; border-radius: 14px; }
			.receipt-modal { position: fixed; inset: 0; background: var(--bg); z-index: 70; overflow-y: auto; padding: 12px; }
			.receipt-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
			.receipt-head b { flex: 1; text-align: center; font-size: 14px; }
			.receipt-sheet { background: #fff; color: #111; border-radius: 12px; padding: 14px; width: 72mm; max-width: 100%; margin: 0 auto 30px; font-family: Cairo, Tahoma, sans-serif; }
			.receipt-sheet h1 { font-size: 15px; text-align: center; margin: 0 0 6px; }
			.receipt-sheet .row { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; padding: 3px 0; }
			.receipt-sheet .hr { border-top: 1px dashed #999; margin: 8px 0; }
			.receipt-sheet .bold { font-weight: 700; font-size: 14px; }
			.receipt-sheet .big { font-size: 16px; font-weight: 700; text-align: center; padding: 4px 0; }
			.receipt-sheet .addr { font-size: 13px; text-align: center; padding: 4px 0; line-height: 1.6; }
			.receipt-sheet .center { text-align: center; font-size: 12px; padding: 6px 0; }
			.receipt-sheet .center.small { font-size: 10px; color: #444; }
			.receipt-sheet .item { display: flex; align-items: center; gap: 6px; padding: 6px 0; border-bottom: 1px dotted #bbb; font-size: 12px; }
			.receipt-sheet .item img { width: 46px; height: 46px; object-fit: cover; border-radius: 4px; }
			.receipt-sheet .item .ph { width: 46px; height: 46px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
			.receipt-sheet .itxt { flex: 1; }
			.receipt-sheet .itxt div { font-size: 10px; color: #444; margin-top: 2px; }
			@media print {
				@page { size: 80mm auto; margin: 4mm; }
				body * { visibility: hidden !important; }
				.receipt-sheet, .receipt-sheet * { visibility: visible !important; }
				.receipt-sheet { position: absolute; inset-inline-start: 0; top: 0; width: 72mm; box-shadow: none; padding: 0; }
				.receipt-head { display: none !important; }
			}
			/* Lamma-style products page */
			.ph { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
			.ph-title { font-size: 26px; margin: 0; }
			.ph-sub { margin: 2px 0 0; color: var(--muted); font-size: 13px; }
			.ph-icon { width: 46px; height: 46px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; font-size: 22px; }
			.pill-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
			.pill-a, .pill-primary { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 999px; padding: 11px 16px; font-family: inherit; font-size: 13px; cursor: pointer; text-decoration: none; }
			.pill-primary { background: #f0e9e1; color: #241a1e; font-weight: 700; border-color: #f0e9e1; }
			.stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 8px 0 14px; }
			.stat { display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 14px; }
			.stat-ico { width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; font-size: 17px; flex: none; }
			.stat-ico.ok { color: #34d399; border-color: rgba(52,211,153,.45); }
			.stat-ico.warn { color: #fbbf24; border-color: rgba(251,191,36,.45); }
			.stat-ico.bad { color: #f87171; border-color: rgba(248,113,113,.45); }
			.stat-label { display: block; color: var(--muted); font-size: 12px; margin-bottom: 2px; }
			.stat b { font-size: 23px; }
			b.ok, .ok { color: #34d399; }
			b.warn, .warn { color: #fbbf24; }
			b.bad, .bad { color: #f87171; }
			.filter-card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 14px; margin-bottom: 14px; display: grid; }
			.ftop { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
			.view-toggle { display: flex; gap: 4px; background: var(--bg); border-radius: 12px; padding: 4px; }
			.view-toggle button { border: 0; background: transparent; color: var(--muted); border-radius: 9px; padding: 8px 12px; font-size: 15px; cursor: pointer; }
			.view-toggle button.on { background: var(--brand); color: #fff; }
			.type-tabs { display: flex; gap: 4px; overflow-x: auto; flex: 1; }
			.type-tabs button { white-space: nowrap; border: 0; background: transparent; color: var(--muted); border-radius: 10px; padding: 9px 13px; font-family: inherit; font-size: 13px; cursor: pointer; }
			.type-tabs button.on { background: var(--brand); color: #fff; font-weight: 700; }
			.flabel { display: block; color: var(--muted); font-size: 12px; margin: 10px 2px 6px; }
			.fsearch { display: flex; align-items: center; gap: 8px; background: var(--bg); border: 1px solid var(--line); border-radius: 14px; padding: 2px 12px; }
			.fsearch input { border: 0; background: transparent; color: var(--ink); font-family: inherit; font-size: 14px; padding: 12px 0; flex: 1; outline: none; }
			.fsel { width: 100%; background: var(--bg); border: 1px solid var(--line); color: var(--ink); border-radius: 14px; padding: 13px 12px; font-family: inherit; font-size: 14px; }
			.plist { display: grid; gap: 12px; }
			.plist.grid { grid-template-columns: 1fr 1fr; }
			@media (max-width: 460px) { .plist.grid { grid-template-columns: 1fr; } }
			.order { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 12px; margin-bottom: 10px; }
			.order-head { display: flex; align-items: center; gap: 8px; width: 100%; background: transparent; border: 0; font-family: inherit; color: var(--ink); cursor: pointer; padding: 0 0 8px; }
			.order-head.static { cursor: default; }
			.order-num { font-weight: 700; flex: 1; text-align: start; }
			.order-total { font-weight: 700; }
			.order-date { font-size: 11px; color: var(--muted); }
			.order-sub { display: flex; flex-wrap: wrap; gap: 8px 14px; font-size: 12px; color: var(--muted); }
			.order-body { border-top: 1px dashed var(--line); margin-top: 10px; padding-top: 10px; display: grid; gap: 8px; }
			.line { display: flex; align-items: center; gap: 8px; font-size: 13px; }
			.line > :first-child { flex: 1; }
			.line small { color: var(--muted); }
			.line a { color: var(--brand); }
			.chips { display: flex; flex-wrap: wrap; gap: 8px; }
			.track-row { display: flex; flex-wrap: wrap; gap: 8px; }
			.track-row input { flex: 1 1 140px; }
			.pcard { background: var(--card); border: 1px solid var(--line); border-radius: 16px; margin-bottom: 10px; overflow: hidden; }
			.pcard-top { display: flex; align-items: stretch; }
			.pcard-thumb { position: relative; width: 32%; max-width: 132px; min-width: 96px; flex: none; background: var(--bg); }
			.pcard-thumb > img { width: 100%; height: 100%; object-fit: cover; display: block; }
			.pcard-thumb-empty { display: flex; align-items: center; justify-content: center; height: 100%; min-height: 120px; font-size: 30px; }
			.pcard-check { position: absolute; top: 6px; inset-inline-start: 6px; }
			.pcard-check input { width: 18px; height: 18px; accent-color: var(--brand); cursor: pointer; }
			.pcard-state { position: absolute; bottom: 6px; inset-inline-start: 6px; background: #fff; color: #1f2937; border-radius: 8px; padding: 2px 7px; font-size: 9px; font-weight: 700; line-height: 1.5; box-shadow: 0 1px 3px rgba(0,0,0,.25); white-space: nowrap; }
			.pcard-info { position: relative; flex: 1; display: flex; flex-direction: column; gap: 4px; padding: 11px 12px 9px; font-size: 12px; min-width: 0; overflow: hidden; }
			.pcard-info .star { position: absolute; top: 8px; inset-inline-end: 8px; background: transparent; border: 0; font-size: 19px; color: #c8a24a; cursor: pointer; line-height: 1; padding: 0; }
			.pcard-info .star.on { color: #f0b90b; }
			.pcard-title { font-size: 15px; color: var(--ink); padding-inline-end: 26px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.pcard-price { display: flex; align-items: baseline; gap: 5px; }
			.pcard-price small { font-size: 11px; color: var(--muted); font-weight: 600; }
			.pcard-price b { font-size: 18px; color: var(--ink); }
			.pcard-meta { color: var(--muted); font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
			.pcard-foot { display: flex; align-items: center; gap: 5px; margin-top: auto; padding-top: 8px; border-top: 1px solid var(--line); flex-wrap: nowrap; min-width: 0; }
			.icon-btn { border: 1px solid var(--line); background: var(--card); color: var(--brand); border-radius: 8px; padding: 5px 7px; font-size: 12px; line-height: 1; cursor: pointer; flex: none; }
			.cat-multi { display: flex; flex-wrap: wrap; gap: 7px; }
			.cat-pick { border: 1px solid var(--line); background: var(--bg); color: var(--ink); border-radius: 999px; padding: 7px 12px; font-family: inherit; font-size: 12px; cursor: pointer; }
			.cat-pick.on { background: var(--brand); border-color: var(--brand); color: #fff; font-weight: 700; }
			.icon-btn.danger { color: #b3261e; }
			.img-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; margin-bottom: 12px; }
			.img-cell { position: relative; aspect-ratio: 1; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: var(--bg); }
			.img-cell img { width: 100%; height: 100%; object-fit: cover; display: block; }
			.img-cell button { position: absolute; top: 4px; inset-inline-end: 4px; background: rgba(0,0,0,.65); color: #fff; border: 0; border-radius: 50%; width: 22px; height: 22px; cursor: pointer; font-size: 11px; }
			.field input[type=file] { border: 1px dashed var(--line); background: var(--bg); color: var(--muted); padding: 10px; font-size: 12px; }
			.pcard-stock { margin-inline-start: auto; display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--muted); white-space: nowrap; min-width: 0; overflow: hidden; }
			.pcard-stock b { color: var(--ink); }
			.stock-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
			.select-all { display: flex; align-items: center; gap: 8px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 11px 12px; font-size: 13px; }
			.select-all input { width: 20px; height: 20px; accent-color: var(--brand); cursor: pointer; }
			.bulk-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; background: var(--card); border: 1px solid var(--brand); border-radius: 12px; padding: 10px 12px; margin-bottom: 12px; font-size: 13px; }
			.bulk-bar button { border: 1px solid var(--line); background: var(--bg); color: var(--brand); border-radius: 8px; padding: 7px 11px; font-family: inherit; font-size: 12px; cursor: pointer; }
			.bulk-bar button.danger { color: #b3261e; }
			.pedit { margin-top: 10px; border-top: 1px dashed var(--line); padding-top: 10px; }
			.prow { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
			@media (max-width: 520px) { .prow { grid-template-columns: 1fr; } }
			.store-menu { display: grid; gap: 8px; margin-bottom: 14px; }
			.store-menu button { display: flex; align-items: center; gap: 10px; background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 13px 14px; font-size: 14px; font-family: inherit; color: var(--ink); text-align: start; cursor: pointer; }
			.store-menu button.on { background: var(--brand); color: #fff; border-color: var(--brand); font-weight: 700; }
			.store-menu button span { font-size: 18px; }
			.store-menu .soon { margin-inline-start: auto; font-size: 10px; background: var(--line); color: var(--muted); border-radius: 999px; padding: 3px 8px; font-style: normal; }
			.cat { border: 1px solid var(--line); border-radius: 12px; padding: 12px; margin-bottom: 10px; background: var(--card); }
			.cat-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 14px; }
			.cat-head b { flex: 1; }
			.cat-head input { flex: 1; border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; font-family: inherit; background: var(--bg); color: var(--ink); }
			.cat-head button { border: 1px solid var(--line); background: var(--bg); color: var(--brand); border-radius: 8px; padding: 7px 10px; font-family: inherit; font-size: 12px; cursor: pointer; }
			.cat-assign { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; border-top: 1px dashed var(--line); padding-top: 10px; max-height: 190px; overflow-y: auto; }
			.cat-assign button { border: 1px solid var(--line); background: var(--bg); color: var(--ink); border-radius: 999px; padding: 7px 12px; font-family: inherit; font-size: 12px; cursor: pointer; }
			.cat-products { margin-top: 10px; border-top: 1px dashed var(--line); padding-top: 10px; display: grid; gap: 8px; }
			.cat-products select { border: 1px solid var(--line); background: var(--bg); color: var(--brand); border-radius: 8px; padding: 6px 8px; font-family: inherit; font-size: 12px; }
			.mini-btn { border: 1px solid var(--line); background: var(--bg); color: var(--brand); border-radius: 8px; padding: 6px 10px; font-family: inherit; font-size: 12px; cursor: pointer; }
			.mini-btn.danger { color: #b3261e; }
			.field { display: grid; gap: 6px; font-size: 13px; margin-bottom: 12px; }
			.field select { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 10px; padding: 11px 12px; font-size: 14px; font-family: inherit; }
			.toggles { display: grid; gap: 10px; margin-bottom: 14px; }
			.toggles label { display: flex; align-items: center; gap: 10px; font-size: 13px; }
			.toggles input { width: 18px; height: 18px; accent-color: var(--brand); }
			.mini { width: 100%; border-collapse: collapse; font-size: 13px; }
			.mini th, .mini td { text-align: start; padding: 8px 6px; border-bottom: 1px solid var(--line); }
			.gate { max-width: 340px; margin: 14vh auto 0; display: grid; gap: 12px; text-align: center; }
			.gate-logo { font-size: 34px; }
			.gate p { color: var(--muted); margin: 0; }
			.gate input { border: 1px solid var(--line); border-radius: 12px; padding: 14px; font-size: 16px; font-family: inherit; text-align: center; background: var(--card); color: var(--ink); }
			.gate button { background: var(--brand); color: #fff; border: 0; border-radius: 12px; padding: 14px; font-size: 16px; font-weight: 700; font-family: inherit; cursor: pointer; }
			.gate-error { color: #b3261e !important; }
			.empty { color: var(--muted); font-size: 13px; }
			.toast { position: fixed; inset-inline: 16px; bottom: 86px; background: #2f7d32; color: #fff; border-radius: 12px; padding: 12px 16px; text-align: center; font-size: 14px; z-index: 20; }
			.bottom-nav { display: none; }
			.drawer-overlay { position: fixed; inset: 0; background: rgba(10,8,8,.55); border: 0; z-index: 40; cursor: pointer; }
			.drawer { position: fixed; top: 0; right: 0; left: auto; width: 292px; max-width: 84vw; height: 100vh; background: #141212; border-inline-start: 1px solid #232020; z-index: 50; transform: translateX(100%); transition: transform .22s ease; display: flex; flex-direction: column; box-shadow: -10px 0 34px rgba(0,0,0,.4); direction: rtl; }
			.drawer.open { transform: translateX(0); }
			.drawer-head { display: flex; align-items: center; padding: 20px 18px 8px; }
			.drawer-brand { font-size: 14px; color: #b7afab; font-weight: 600; letter-spacing: .2px; }
			.drawer-nav { flex: 1; overflow-y: auto; padding: 6px 8px 10px; }
			.drawer-group { margin-bottom: 0; }
			.drawer-nav button.g { width: 100%; display: flex; align-items: center; gap: 12px; background: transparent; border: 0; border-radius: 12px; padding: 12px 12px; font-family: inherit; font-size: 14.5px; color: #ded7d3; text-align: start; cursor: pointer; }
			.drawer-nav button.g:hover { background: #1c1918; }
			.drawer-nav button.g.on { background: #272221; color: #fff; font-weight: 600; }
			.drawer-nav button.g .ico, .drawer-sub button .ico { display: flex; align-items: center; color: #a49b97; flex: none; }
			.drawer-nav button.g.on .ico { color: #eae2dd; }
			.badge-inline { margin-inline-start: 6px; background: #b3261e; color: #fff; border-radius: 999px; font-size: 10px; padding: 2px 6px; font-style: normal; }
			.chev { margin-inline-start: 4px; color: #8f8682; font-style: normal; font-size: 14px; }
			.drawer-nav button.g.on .chev { color: #cfc6c2; }
			.drawer-sub { display: grid; gap: 2px; padding: 2px 8px 8px 8px; margin-inline-start: 26px; border-inline-start: 1px solid #262222; }
			.drawer-sub button { display: flex; align-items: center; gap: 10px; background: transparent; border: 0; border-radius: 10px; padding: 10px 10px; font-family: inherit; font-size: 13.5px; color: #b3aaa6; text-align: start; cursor: pointer; }
			.drawer-sub button:hover { background: #1c1918; color: #ece5e1; }
			.drawer-sub button.on { background: #221e1d; color: #f5efec; font-weight: 600; }
			.drawer-sub button.on .ico { color: #eae2dd; }
			.drawer-go { display: flex; align-items: center; gap: 12px; margin-top: 8px; padding: 12px 12px; border-top: 1px solid #232020; color: #ded7d3; font-size: 14.5px; text-decoration: none; }
			.drawer-go .ico { display: flex; color: #a49b97; }
			.drawer-foot { border-top: 1px solid #232020; padding: 14px 16px calc(16px + env(safe-area-inset-bottom)); display: grid; gap: 12px; }
			.drawer-tools { display: flex; gap: 8px; }
			.drawer-tools button { width: 36px; height: 36px; border-radius: 999px; border: 1px solid #2b2726; background: #1a1716; color: #cfc6c2; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; }
			.drawer-store { display: flex; align-items: center; gap: 10px; }
			.drawer-store img { width: 44px; height: 44px; border-radius: 12px; object-fit: contain; background: #1b1817; flex: none; }
			.drawer-store div { display: grid; gap: 2px; min-width: 0; }
			.drawer-store b { font-size: 13px; color: #f0e9e6; font-weight: 700; }
			.drawer-store span { font-size: 11px; color: #a49b97; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.drawer-store small { font-size: 10.5px; color: #8f8682; }
			.drawer-foot .drawer-logout, .drawer-foot .install { border: 1px solid #2b2726; background: #1a1716; color: #cfc6c2; border-radius: 12px; padding: 10px; font-family: inherit; font-size: 12.5px; text-align: center; cursor: pointer; }
			.drawer-foot .install { background: #e9e1d8; color: #141212; border-color: #e9e1d8; font-weight: 700; }
			/* Loyalty programme — dark Lamma-style panel */
			.loy { direction: rtl; background: #141212; border: 1px solid #262222; border-radius: 20px; padding: 22px 18px; display: grid; gap: 14px; color: #f0eae7; }
			.loy-head h1 { font-size: 24px; font-weight: 700; margin: 0; color: #f5efec; }
			.loy-head p { margin: 8px 0 0; color: #a49b97; font-size: 13px; line-height: 1.6; }
			.loy-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #1c1919; border: 1px solid #292525; border-radius: 14px; padding: 5px; }
			.loy-tabs button { border: 0; background: transparent; color: #a49b97; font-family: inherit; font-size: 14px; padding: 11px 8px; border-radius: 10px; cursor: pointer; }
			.loy-tabs button.on { background: #0e0d0d; color: #f5efec; font-weight: 700; box-shadow: inset 0 0 0 1px #2a2626; }
			.loy-locked { background: linear-gradient(180deg, #2a1c0b, #241809); border: 1px solid #8a5f1c; border-radius: 16px; padding: 18px 16px; display: grid; gap: 10px; }
			.loy-locked strong { display: flex; align-items: center; justify-content: center; gap: 8px; color: #e7ad4d; font-size: 16px; font-weight: 700; text-align: center; }
			.loy-locked p { margin: 0; color: #c9a26a; font-size: 13px; text-align: center; line-height: 1.7; }
			.loy-locked button { justify-self: start; border: 1px solid #9a6b22; background: transparent; color: #f0b655; font-family: inherit; font-size: 13px; font-weight: 600; border-radius: 10px; padding: 10px 16px; cursor: pointer; }
			.loy-toggle { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 16px; }
			.loy-toggle > div { text-align: start; }
			.loy-toggle-info { display: flex; align-items: center; gap: 10px; }
			.loy-toggle-info > svg { color: #d9d0cb; flex: none; }
			.loy-toggle-info > div { display: grid; gap: 4px; }
			.loy-toggle b { font-size: 15px; color: #f0eae7; font-weight: 600; }
			.loy-toggle span { font-size: 12px; color: #a49b97; }
			.loy-switch { flex: none; width: 48px; height: 28px; border-radius: 999px; border: 0; background: #2c2828; padding: 3px; display: flex; align-items: center; cursor: pointer; direction: ltr; transition: background .18s ease; }
			.loy-switch i { display: block; width: 22px; height: 22px; border-radius: 50%; background: #d8d0cc; transition: transform .18s ease; }
			.loy-switch.on { background: #c9902f; }
			.loy-switch.on i { background: #fff7e8; transform: translateX(20px); }
			.loy-field { display: grid; gap: 8px; text-align: start; }
			.loy-field span { font-size: 13px; color: #cfc6c2; }
			.loy-field input { width: 100%; background: #131111; border: 1px solid #2b2727; border-radius: 12px; padding: 14px; font-family: inherit; font-size: 15px; color: #f0eae7; text-align: start; }
			.loy-field input:focus { outline: none; border-color: #8a5f1c; }
			.loy-save { width: 100%; border: 0; border-radius: 12px; padding: 14px; font-family: inherit; font-size: 14px; font-weight: 700; background: #f0e9e1; color: #16110c; cursor: pointer; }
			.loy-save:disabled { background: #8d8784; color: #231d1a; cursor: default; opacity: .85; }
			.loy-sub { font-size: 18px; margin: 6px 0 0; color: #f5efec; font-weight: 700; }
			.loy-stats { display: grid; gap: 12px; }
			.loy-stat { display: flex; align-items: center; gap: 12px; background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 16px; }
			.loy-ico { width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex: none; }
			.loy-ico.blue { background: #dbe7ff; color: #2563eb; }
			.loy-ico.green { background: #d4f3e1; color: #0f9d58; }
			.loy-ico.yellow { background: #fbf0c4; color: #b4791a; }
			.loy-ico.purple { background: #ecd9fb; color: #8b5cf6; }
			.loy-stat > div { display: grid; gap: 6px; text-align: start; }
			.loy-stat small { color: #a49b97; font-size: 13px; }
			.loy-stat b { font-size: 22px; color: #f5efec; }
			.loy-card { background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 16px; display: grid; gap: 12px; }
			.loy-card h3 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 16px; color: #f0eae7; font-weight: 700; justify-content: flex-start; }
			.loy-rows { display: grid; gap: 10px; }
			.loy-row { background: #141212; border: 1px solid #2b2727; border-radius: 14px; padding: 14px 16px; display: grid; gap: 6px; text-align: start; }
			.loy-row small { color: #a49b97; font-size: 13px; }
			.loy-row b { font-size: 20px; color: #f5efec; }
			.loy-empty { margin: 0; color: #a49b97; font-size: 13px; padding: 10px 0 18px; text-align: center; }
			.loy-all { border: 0; background: transparent; color: #e7ad4d; font-family: inherit; font-size: 14px; font-weight: 600; padding: 8px; cursor: pointer; text-align: start; }
			/* Categories page — dark Lamma-style panel */
			.catpage { display: grid; gap: 14px; direction: rtl; }
			.cat-hero { background: #171515; border: 1px solid #2b2727; border-radius: 22px; padding: 20px 18px; display: grid; gap: 18px; }
			.cat-hero-top { display: flex; align-items: center; gap: 14px; }
			.cat-hero-top h1 { margin: 0; font-size: 26px; color: #f7f1ee; font-weight: 700; }
			.cat-hero-top p { margin: 6px 0 0; color: #a49b97; font-size: 13px; }
			.cat-hero-ico { width: 52px; height: 52px; border-radius: 16px; background: #e9e1d8; color: #141212; display: flex; align-items: center; justify-content: center; flex: none; box-shadow: 0 0 24px rgba(233,225,216,.25); }
			.cat-addbtn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; background: #f0e9e1; color: #1b1512; border: 0; border-radius: 14px; padding: 15px; font-family: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
			.cat-add { display: grid; grid-template-columns: 1fr auto auto; gap: 8px; }
			.cat-add input { background: #131111; border: 1px solid #2f2b2b; border-radius: 12px; padding: 13px; color: #f0eae7; font-family: inherit; font-size: 14px; }
			.cat-add button { border: 0; border-radius: 12px; background: #e9c46a; color: #1a1410; font-family: inherit; font-weight: 700; padding: 0 14px; display: flex; align-items: center; gap: 6px; cursor: pointer; }
			.cat-add button.ghost { background: transparent; color: #a49b97; padding: 0 6px; }
			.cat-filters { background: #171515; border: 1px solid #2b2727; border-radius: 20px; padding: 14px; display: grid; gap: 10px; }
			.cat-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #1e1b1b; border-radius: 12px; padding: 4px; }
			.cat-tabs button { display: flex; align-items: center; justify-content: center; gap: 6px; border: 0; background: transparent; color: #a49b97; font-family: inherit; font-size: 13px; padding: 10px 6px; border-radius: 9px; cursor: pointer; }
			.cat-tabs button.on { background: #0e0d0d; color: #f5efec; font-weight: 600; box-shadow: inset 0 0 0 1px #2a2626; }
			.cat-search { display: flex; align-items: center; gap: 8px; background: #131111; border: 1px solid #2b2727; border-radius: 12px; padding: 0 14px; color: #8f8682; }
			.cat-search input { flex: 1; border: 0; background: transparent; padding: 14px 0; color: #f0eae7; font-family: inherit; font-size: 14px; outline: none; }
			.cat-search input::placeholder { color: #8f8682; }
			.cat-chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; background: #1e1b1b; border-radius: 12px; padding: 4px; }
			.cat-chips button { border: 0; background: transparent; color: #a49b97; font-family: inherit; font-size: 13px; padding: 9px; border-radius: 9px; cursor: pointer; }
			.cat-chips button.on { background: #0e0d0d; color: #f5efec; font-weight: 600; box-shadow: inset 0 0 0 1px #2a2626; }
			.cat-list { background: #171515; border: 1px solid #2b2727; border-radius: 20px; padding: 4px 14px; display: grid; }
			.cat-item { border-bottom: 1px solid #262222; }
			.cat-item:last-child { border-bottom: 0; }
			.cat-row { display: flex; align-items: center; gap: 12px; padding: 14px 0; }
			.cat-grip { color: #6f6663; display: flex; cursor: grab; flex: none; }
			.cat-thumb { width: 48px; height: 48px; border-radius: 12px; object-fit: cover; flex: none; background: #241f1f; }
			.cat-thumb.fallback { display: flex; align-items: center; justify-content: center; color: #a49b97; }
			.cat-info { flex: 1; min-width: 0; display: grid; gap: 4px; justify-items: start; text-align: start; }
			.cat-info b { font-size: 16px; color: #f5efec; font-weight: 600; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.cat-count { display: inline-flex; align-items: center; gap: 5px; color: #a49b97; font-size: 12px; }
			.cat-order { flex: none; min-width: 42px; text-align: center; border: 1px solid #2b2727; background: #131111; color: #f0eae7; border-radius: 10px; padding: 8px 12px; font-size: 13px; font-weight: 600; }
			.cat-more { flex: none; border: 0; background: transparent; color: #8f8682; display: flex; padding: 6px; cursor: pointer; }
			.cat-rename { display: flex; gap: 6px; width: 100%; }
			.cat-rename input { flex: 1; min-width: 0; background: #131111; border: 1px solid #8a5f1c; border-radius: 8px; padding: 6px 8px; color: #f0eae7; font-family: inherit; font-size: 13px; }
			.cat-rename button { border: 0; border-radius: 8px; background: #e9c46a; color: #1a1410; font-weight: 700; padding: 0 10px; font-family: inherit; font-size: 12px; cursor: pointer; }
			.cat-menu { display: grid; gap: 2px; background: #1c1919; border: 1px solid #2e2a2a; border-radius: 14px; padding: 6px; margin: 0 0 12px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
			.cat-menu button { display: flex; align-items: center; gap: 8px; border: 0; background: transparent; color: #e6dedb; font-family: inherit; font-size: 13px; padding: 11px 10px; border-radius: 9px; text-align: start; cursor: pointer; }
			.cat-menu button:hover { background: #262121; }
			.cat-menu button.danger { color: #f1846f; }
			.catpage .cat-assign { display: grid; gap: 8px; background: #131111; border: 1px solid #2b2727; border-radius: 14px; padding: 12px; margin: 0 0 12px; max-height: 340px; overflow-y: auto; }
			.cat-assign-head { font-size: 11px; color: #8f8682; font-weight: 700; margin-top: 2px; }
			.catpage .cat-assign .line { display: flex; align-items: center; gap: 8px; justify-content: space-between; font-size: 13px; color: #e6dedb; }
			.catpage .cat-assign .line select { border: 1px solid #2b2727; background: #1b1818; color: #c9beb9; border-radius: 8px; padding: 6px 8px; font-family: inherit; font-size: 11px; }
			.cat-assign-add { display: flex; flex-wrap: wrap; gap: 6px; }
			.cat-assign-add button { border: 1px solid #2b2727; background: #1b1818; color: #d9cfcb; border-radius: 999px; padding: 7px 12px; font-family: inherit; font-size: 12px; text-align: start; cursor: pointer; }
			.cat-empty { color: #8f8682; font-size: 13px; text-align: center; padding: 18px 0; margin: 0; }
			/* Coupons / marketing — dark Lamma-style panel */
			.cp-page { display: grid; gap: 14px; direction: rtl; }
			.cp-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
			.cp-head h1 { font-size: 24px; color: #f5efec; margin: 0; font-weight: 700; }
			.cp-head p { color: #a49b97; font-size: 13px; margin: 8px 0 0; line-height: 1.6; }
			.cp-back { display: inline-flex; align-items: center; gap: 6px; background: transparent; border: 0; color: #a49b97; font-family: inherit; font-size: 12px; padding: 0; margin-bottom: 10px; cursor: pointer; }
			.cp-newbtn { flex: none; display: inline-flex; align-items: center; gap: 8px; background: #f0e9e1; color: #16110c; border: 0; border-radius: 12px; padding: 12px 16px; font-family: inherit; font-weight: 700; font-size: 13.5px; cursor: pointer; }
			.cp-card { background: #171515; border: 1px solid #2b2727; border-radius: 18px; overflow: hidden; }
			.cp-card-head { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid #262222; }
			.cp-card-head .ico { width: 44px; height: 44px; border-radius: 12px; background: #211d1c; color: #d9d0cb; display: flex; align-items: center; justify-content: center; flex: none; }
			.cp-card-head h3 { margin: 0; font-size: 16px; color: #f5efec; font-weight: 700; }
			.cp-card-head p { margin: 5px 0 0; font-size: 12px; color: #a49b97; line-height: 1.6; }
			.cp-body { padding: 16px; display: grid; gap: 14px; }
			.cp-field { display: grid; gap: 8px; }
			.cp-field label { font-size: 13.5px; color: #f0e9e5; display: flex; gap: 4px; align-items: center; }
			.cp-field label i { color: #e06b5a; font-style: normal; }
			.cp-field input, .cp-field select { width: 100%; background: #131111; border: 1px solid #2b2727; border-radius: 12px; padding: 14px; color: #f0eae7; font-family: inherit; font-size: 14px; }
			.cp-field input:focus, .cp-field select:focus { outline: none; border-color: #8a5f1c; }
			.cp-field input::placeholder { color: #6f6663; }
			.cp-field small { color: #8f8682; font-size: 11.5px; line-height: 1.6; }
			.cp-input-wrap { position: relative; }
			.cp-input-wrap .ic { position: absolute; inset-inline-start: 14px; top: 50%; transform: translateY(-50%); color: #8f8682; display: flex; pointer-events: none; }
			.cp-input-wrap input { padding-inline-start: 42px; }
			.cp-check { display: flex; align-items: center; gap: 10px; padding: 13px 14px; border: 1px solid #2b2727; border-radius: 12px; background: #131111; font-size: 13px; color: #e6dedb; cursor: pointer; }
			.cp-check input { width: 18px; height: 18px; accent-color: #e9c46a; }
			.cp-togglerow { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 0; border-bottom: 1px solid #262222; }
			.cp-toggle-info { display: flex; align-items: center; gap: 10px; }
			.cp-row-ico { width: 34px; height: 34px; border-radius: 10px; border: 1px solid #2b2727; background: #1b1818; color: #cfc6c2; display: flex; align-items: center; justify-content: center; flex: none; }
			.cp-toggle-info b { display: block; font-size: 14px; color: #f2ece9; font-weight: 600; }
			.cp-toggle-info label { display: block; font-size: 11.5px; color: #a49b97; margin-top: 3px; line-height: 1.5; }
			.cp-switch { flex: none; width: 48px; height: 28px; border-radius: 999px; border: 0; background: #2c2828; padding: 3px; display: flex; align-items: center; cursor: pointer; direction: ltr; transition: background .18s ease; }
			.cp-switch i { display: block; width: 22px; height: 22px; border-radius: 50%; background: #8f8682; transition: transform .18s ease; }
			.cp-switch.on { background: #efe6dc; }
			.cp-switch.on i { background: #171312; transform: translateX(20px); }
			.cp-actions { position: sticky; bottom: 10px; background: #141212; border: 1px solid #262222; border-radius: 16px; padding: 12px; display: grid; gap: 10px; box-shadow: 0 -8px 24px rgba(0,0,0,.35); }
			.cp-primary { width: 100%; border: 0; border-radius: 12px; background: #f0e9e1; color: #16110c; font-family: inherit; font-weight: 700; font-size: 15px; padding: 15px; cursor: pointer; }
			.cp-primary:disabled { opacity: .6; }
			.cp-cancel { width: 100%; border: 1px solid #2b2727; border-radius: 12px; background: #1a1716; color: #efe8e4; font-family: inherit; font-size: 14px; padding: 14px; cursor: pointer; }
			.cp-list { display: grid; gap: 10px; }
			.cp-item { display: flex; align-items: center; gap: 12px; background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 14px 16px; }
			.cp-item-main { flex: 1; display: grid; gap: 4px; }
			.cp-item-main b { font-size: 16px; color: #f5efec; letter-spacing: .5px; }
			.cp-item-main span { font-size: 12px; color: #a49b97; }
			.cp-del { flex: none; width: 36px; height: 36px; border-radius: 10px; border: 1px solid #2b2727; background: transparent; color: #f1846f; display: flex; align-items: center; justify-content: center; cursor: pointer; }
			.cp-empty { color: #a49b97; font-size: 13px; text-align: center; padding: 30px 0; margin: 0; }
			/* Settings pages (Lamma style) */
			.st-head { direction: rtl; margin-bottom: 14px; }
			.st-head h1 { font-size: 24px; color: #f5efec; margin: 0; font-weight: 700; }
			.st-head p { color: #a49b97; font-size: 13px; margin: 8px 0 14px; line-height: 1.6; }
			.st-tabs { display: flex; flex-wrap: wrap; gap: 8px; background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 10px; }
			.st-tabs button { border: 1px solid transparent; background: transparent; color: #b3aaa6; font-family: inherit; font-size: 12.5px; padding: 9px 12px; border-radius: 10px; cursor: pointer; }
			.st-tabs button.on { background: #f0e9e1; color: #16110c; font-weight: 700; }
			.st-page { display: grid; gap: 14px; direction: rtl; margin-top: 14px; }
			.st-page h1 { font-size: 24px; color: #f5efec; margin: 0; font-weight: 700; }
			.st-page h2 { font-size: 18px; color: #f5efec; margin: 0; font-weight: 700; }
			.st-sub { color: #a49b97; font-size: 13px; margin: -6px 0 4px; line-height: 1.6; }
			.st-mini { padding: 9px 14px !important; font-size: 12.5px !important; width: auto; }
			.st-grow { flex: 1; min-width: 0; }
			.st-pill { font-size: 10px; background: #2a2422; border: 1px solid #3a3330; color: #e9c46a; border-radius: 999px; padding: 2px 8px; margin-inline-start: 6px; vertical-align: middle; font-weight: 700; }
			.st-chips { display: flex; flex-wrap: wrap; gap: 6px; }
			.st-chip { border: 1px solid #2b2727; background: #131111; color: #cfc6c2; border-radius: 8px; padding: 7px 10px; font-size: 11.5px; font-weight: 600; }
			.st-kv { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-size: 12px; color: #a49b97; }
			.st-link { background: #131111; border: 1px solid #2b2727; border-radius: 8px; padding: 7px 10px; color: #cfc6c2; font-size: 11.5px; }
			.st-ext { color: #e9c46a; text-decoration: none; font-size: 12.5px; }
			.st-ready { display: inline-flex; align-items: center; gap: 6px; color: #7dd6a7; font-size: 11.5px; }
			.st-ready i { width: 7px; height: 7px; border-radius: 50%; background: #34d399; display: inline-block; }
			.st-note { margin: 0; color: #8f8682; font-size: 11.5px; line-height: 1.7; }
			.st-radio { display: flex; align-items: center; gap: 12px; width: 100%; text-align: start; background: #131111; border: 1px solid #2b2727; border-radius: 14px; padding: 14px; font-family: inherit; cursor: pointer; }
			.st-radio.on { border-color: #e9e1d8; background: #1b1817; }
			.st-radio-dot { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid #4a4340; display: flex; align-items: center; justify-content: center; flex: none; color: #16110c; }
			.st-radio.on .st-radio-dot { background: #f0e9e1; border-color: #f0e9e1; }
			.st-radio-text { display: grid; gap: 3px; }
			.st-radio-text b { font-size: 14px; color: #f2ece9; font-weight: 600; }
			.st-radio-text small { color: #a49b97; font-size: 11.5px; line-height: 1.6; }
			.st-country { display: flex; align-items: center; gap: 10px; border: 1px solid #2b2727; border-radius: 14px; padding: 14px; background: #131111; }
			.st-country-main { flex: 1; display: grid; gap: 4px; }
			.st-country-main b { font-size: 14px; color: #f2ece9; }
			.st-country-main small { color: #a49b97; font-size: 11.5px; }
			.st-country-tools { display: flex; gap: 6px; }
			.st-country-tools button { width: 34px; height: 34px; border-radius: 9px; border: 1px solid #2b2727; background: transparent; color: #a49b97; display: flex; align-items: center; justify-content: center; cursor: pointer; }
			.st-h3 { margin: 0; font-size: 15px; color: #f5efec; }
			.st-steps { display: grid; gap: 2px; }
			.st-step { display: flex; align-items: center; gap: 10px; padding: 11px 4px; border-bottom: 1px solid #262222; color: #ded7d3; font-size: 13px; }
			.st-step:last-child { border-bottom: 0; }
			.st-step svg { color: #6f6663; }
			.st-currency-badge { width: 52px; height: 44px; border-radius: 12px; background: #211d1c; color: #f2ece9; font-weight: 700; font-size: 13px; display: flex; align-items: center; justify-content: center; flex: none; }
			.st-country-badge { font-size: 11px; color: #a49b97; border: 1px solid #2b2727; border-radius: 999px; padding: 2px 7px; margin-inline-start: 4px; }
			.st-default-star { color: #e9c46a; font-size: 12px; }
			.st-menu-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
			.st-back { background: transparent; border: 0; color: #a49b97; font-family: inherit; font-size: 12.5px; cursor: pointer; padding: 0; }
			.st-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
			.st-menu-item { display: flex; align-items: center; gap: 10px; border: 1px solid #2b2727; border-radius: 12px; background: #131111; padding: 12px 14px; }
			.st-menu-item svg { color: #6f6663; flex: none; }
			.st-menu-item-main { flex: 1; min-width: 0; display: grid; gap: 3px; }
			.st-menu-item-main b { font-size: 13.5px; color: #f2ece9; font-weight: 600; }
			.st-menu-item-main small { color: #8f8682; font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.st-menu-item > button { border: 0; background: transparent; color: #f1846f; cursor: pointer; padding: 4px; }
			.st-menu-add { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
			.st-menu-add input { background: #131111; border: 1px solid #2b2727; border-radius: 10px; padding: 11px; color: #f0eae7; font-family: inherit; font-size: 12.5px; }
			.st-badge { font-size: 11px; border-radius: 999px; padding: 4px 10px; border: 1px solid #2f2a29; color: #a49b97; }
			.st-badge.on { background: #e6f6ec; color: #14663a; border-color: #e6f6ec; font-weight: 700; }
			.st-menu-card { flex-wrap: wrap; }
			/* Abandoned carts */
			.ab-page { direction: rtl; display: grid; gap: 14px; }
			.ab-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #171515; border: 1px solid #2b2727; border-radius: 20px; padding: 18px; }
			.ab-head h1 { margin: 0; font-size: 24px; color: #f5efec; font-weight: 700; }
			.ab-head p { margin: 8px 0 0; color: #a49b97; font-size: 13px; }
			.ab-ico { width: 50px; height: 50px; border-radius: 14px; background: #e9e1d8; color: #141212; display: flex; align-items: center; justify-content: center; flex: none; }
			.ab-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
			.ab-stat { background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 14px; display: grid; gap: 6px; }
			.ab-stat small { color: #a49b97; font-size: 11.5px; }
			.ab-stat b { font-size: 18px; color: #f5efec; }
			.ab-empty { background: #171515; border: 1px solid #2b2727; border-radius: 18px; padding: 34px 20px; display: grid; justify-items: center; gap: 8px; text-align: center; color: #a49b97; }
			.ab-empty b { color: #f2ece9; font-size: 15px; }
			.ab-empty p { margin: 0; font-size: 12.5px; line-height: 1.7; max-width: 280px; }
			.ab-list { display: grid; gap: 12px; }
			.ab-card { background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 14px; display: grid; gap: 10px; }
			.ab-card-head { display: flex; align-items: center; gap: 10px; }
			.ab-card-id { font-size: 12px; color: #a49b97; }
			.ab-card-date { margin-inline-start: auto; font-size: 11.5px; color: #8f8682; }
			.ab-card-head button { border: 0; background: transparent; color: #f1846f; cursor: pointer; padding: 4px; }
			.ab-items { display: grid; gap: 8px; border-top: 1px solid #262222; padding-top: 10px; }
			.ab-item { display: flex; justify-content: space-between; gap: 10px; font-size: 12.5px; color: #ded7d3; }
			.ab-total { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #262222; padding-top: 10px; font-size: 13px; color: #a49b97; }
			.ab-total b { color: #f5efec; font-size: 15px; }
			/* Lamma-style settings tabs */
			.st-tabs button { display: inline-flex; align-items: center; gap: 7px; }
			.st-tabs button svg { opacity: 0.85; }
			.st-tabs button.on svg { opacity: 1; }
			/* General settings panels */
			.gp-card { background: #171515; border: 1px solid #2b2727; border-radius: 20px; overflow: hidden; }
			.gp-head { display: flex; align-items: flex-start; gap: 10px; padding: 20px 18px; border-bottom: 1px solid #262222; }
			.gp-head-ico { color: #e9e1d8; margin-top: 2px; flex: none; }
			.gp-head h2 { margin: 0; font-size: 19px; color: #f5efec; font-weight: 700; }
			.gp-head p { margin: 8px 0 0; color: #a49b97; font-size: 12.5px; line-height: 1.7; }
			.gp-body { display: grid; gap: 14px; padding: 16px; }
			.gp-box { background: #121010; border: 1px solid #2b2727; border-radius: 16px; padding: 16px; display: grid; gap: 10px; }
			.gp-label { display: flex; align-items: center; gap: 7px; color: #f2ece9; font-size: 13.5px; font-weight: 600; }
			.gp-select, .gp-input { width: 100%; background: #171515; border: 1px solid #2f2a29; border-radius: 12px; padding: 12px 13px; color: #f0eae7; font-family: inherit; font-size: 13px; }
			.gp-select { appearance: none; background-image: linear-gradient(45deg, transparent 50%, #8f8682 50%), linear-gradient(135deg, #8f8682 50%, transparent 50%); background-position: calc(0% + 16px) calc(50% + 2px), calc(0% + 21px) calc(50% + 2px); background-size: 5px 5px, 5px 5px; background-repeat: no-repeat; }
			.gp-textarea { resize: vertical; line-height: 1.7; }
			.gp-hint { margin: 0; color: #8f8682; font-size: 11.5px; line-height: 1.7; }
			.gp-toggle-box { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
			.gp-toggle-text { display: grid; gap: 6px; min-width: 0; }
			.gp-toggle-text b { display: flex; align-items: center; gap: 7px; color: #f2ece9; font-size: 14px; font-weight: 600; }
			.gp-toggle-text b svg { color: #34d399; }
			.gp-toggle-text p { margin: 0; color: #8f8682; font-size: 11.5px; line-height: 1.7; }
			.gp-color { display: flex; gap: 8px; align-items: center; }
			.gp-color input[type='color'] { width: 46px; height: 42px; padding: 2px; border-radius: 10px; border: 1px solid #2f2a29; background: #171515; flex: none; }
			.gp-logo-preview { width: 96px; height: 96px; border-radius: 16px; border: 1px solid #2f2a29; background: #171515; display: flex; align-items: center; justify-content: center; overflow: hidden; }
			.gp-logo-preview img { max-width: 82%; max-height: 82%; object-fit: contain; }
			.gp-radio { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; background: #171515; border: 1px solid #2f2a29; border-radius: 12px; padding: 14px; color: #f0eae7; font-family: inherit; font-size: 13.5px; cursor: pointer; }
			.gp-radio.on { border-color: #efe6dc; }
			.gp-radio-dot { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid #4a4340; display: flex; align-items: center; justify-content: center; flex: none; }
			.gp-radio.on .gp-radio-dot { border-color: #3b9bff; }
			.gp-radio-dot i { width: 11px; height: 11px; border-radius: 50%; background: #3b9bff; display: block; }
			.gp-phone-row { display: flex; gap: 8px; }
			.gp-phone-code { flex: none; display: inline-flex; align-items: center; gap: 6px; background: #171515; border: 1px solid #2f2a29; border-radius: 12px; padding: 12px 10px; color: #f0eae7; font-size: 12.5px; }
			.gp-lang-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
			.gp-lang-tabs { display: flex; gap: 2px; background: #171515; border: 1px solid #2f2a29; border-radius: 12px; padding: 3px; }
			.gp-lang-tabs button { border: 0; background: transparent; color: #a49b97; font-family: inherit; font-size: 12.5px; padding: 8px 16px; border-radius: 9px; cursor: pointer; }
			.gp-lang-tabs button.on { background: #efe6dc; color: #16110c; font-weight: 700; }
			.gp-translate { display: inline-flex; align-items: center; gap: 6px; border: 1px solid #2f2a29; background: #171515; border-radius: 10px; color: #e9e1d8; font-family: inherit; font-size: 12px; padding: 9px 12px; cursor: pointer; }
			/* Currency cards (Lamma layout) */
			.cc-add-row { display: flex; justify-content: flex-start; }
			.cc-card { background: #121010; border: 1px solid #2b2727; border-radius: 18px; padding: 16px; display: grid; gap: 14px; }
			.cc-card.on { border-color: #4a4340; }
			.cc-top { display: flex; align-items: center; gap: 10px; }
			.cc-badge { width: 44px; height: 44px; border-radius: 50%; background: #262120; color: #f5efec; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex: none; }
			.cc-title { display: grid; gap: 4px; }
			.cc-title b { font-size: 15px; color: #f5efec; font-weight: 700; letter-spacing: 0.5px; }
			.cc-default { display: inline-flex; align-items: center; gap: 4px; color: #d9d0c8; font-size: 11.5px; }
			.cc-default i { font-style: normal; color: #e9c46a; }
			.cc-status { display: flex; align-items: center; gap: 8px; }
			.cc-status-label { color: #a49b97; font-size: 12.5px; }
			.cc-state { color: #7f7a77; font-size: 12.5px; }
			.cc-state.on { color: #34d399; }
			.cc-rate { width: 100%; max-width: 150px; margin-inline-start: auto; background: #171515; border: 1px solid #2f2a29; border-radius: 12px; padding: 13px; color: #f0eae7; font-family: inherit; font-size: 15px; text-align: center; }
			.cc-star { align-self: flex-end; background: transparent; border: 1px solid #322c2b; border-radius: 12px; color: #e9e1d8; font-family: inherit; font-size: 12.5px; padding: 11px 16px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
			.cc-star.on { background: #6f6a66; border-color: #6f6a66; color: #171515; font-weight: 700; opacity: 1; }
			/* Bottom sheets */
			.sheet-back { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.62); z-index: 120; display: flex; align-items: flex-end; justify-content: center; direction: rtl; }
			.sheet { width: 100%; max-width: 460px; max-height: 88vh; overflow-y: auto; background: #191615; border: 1px solid #2b2727; border-bottom: 0; border-radius: 24px 24px 0 0; padding: 10px 16px 18px; display: grid; gap: 14px; }
			.sheet-grip { width: 52px; height: 4px; border-radius: 999px; background: #4a4340; margin: 2px auto 0; }
			.sheet-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
			.sheet-head h2 { margin: 0; font-size: 20px; color: #f5efec; font-weight: 700; }
			.sheet-head p { margin: 8px 0 0; color: #a49b97; font-size: 12.5px; line-height: 1.7; }
			.sheet-ico { width: 46px; height: 46px; border-radius: 14px; background: #262120; color: #e9e1d8; display: flex; align-items: center; justify-content: center; flex: none; }
			.sheet-body { display: grid; gap: 12px; }
			.sheet-foot { display: grid; gap: 8px; }
			.sheet-cancel { background: transparent; border: 1px solid #322c2b; border-radius: 14px; color: #e9e1d8; font-family: inherit; font-size: 14px; padding: 14px; cursor: pointer; width: 100%; }
			.sheet-save { background: #efe6dc; border: 0; border-radius: 14px; color: #171312; font-family: inherit; font-size: 14px; font-weight: 700; padding: 15px; cursor: pointer; width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
			.sheet-save:disabled { opacity: 0.45; }
			.sheet-eye { margin-inline-start: auto; border: 0; background: transparent; color: #a49b97; cursor: pointer; padding: 2px; display: inline-flex; }
			.gp-label { position: relative; }
			.req { color: #f1846f; }
			/* AI connection page */
			.ai-token-row { display: flex; gap: 8px; align-items: center; }
			.ai-token { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
			.ai-copy { flex: none; background: #171515; border: 1px solid #2f2a29; border-radius: 12px; color: #e9e1d8; font-family: inherit; font-size: 12.5px; padding: 12px 16px; cursor: pointer; }
			.ai-copy:disabled { opacity: 0.4; }
			.ai-token-actions { display: flex; gap: 8px; }
			.ai-endpoint { background: #171515; border: 1px solid #2f2a29; border-radius: 12px; padding: 12px 13px; color: #e9e1d8; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; direction: ltr; text-align: left; }
			/* Banners page */
			.bn-grid { display: grid; gap: 12px; }
			.bn-card { background: #171515; border: 1px solid #2b2727; border-radius: 16px; overflow: hidden; }
			.bn-card img { width: 100%; height: 150px; object-fit: cover; display: block; }
			.bn-body { display: grid; gap: 4px; padding: 12px 14px; }
			.bn-body b { color: #f5efec; font-size: 13.5px; }
			.bn-body span { color: #a49b97; font-size: 12px; }
			.bn-body small { color: #6f6663; font-size: 11px; }
			/* Banners manager (Lamma layout) */
			.bn-head, .bn-sh-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
			.bn-add { display: inline-flex; align-items: center; gap: 8px; background: #efe6dc; border: 0; border-radius: 14px; color: #171312; font-family: inherit; font-size: 14px; font-weight: 700; padding: 12px 18px; cursor: pointer; }
			.bn-sh-title { display: inline-flex; align-items: center; gap: 10px; }
			.bn-sh-title h2 { margin: 0; font-size: 20px; color: #f5efec; font-weight: 700; }
			.bn-count { min-width: 30px; height: 30px; padding: 0 8px; border-radius: 9px; background: #262120; color: #ece5e1; font-size: 13px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
			.bn-icon { width: 40px; height: 40px; border-radius: 11px; background: #262120; color: #f2ece9; display: inline-flex; align-items: center; justify-content: center; }
			.bn-list, .bn-slides { display: grid; gap: 12px; }
			.bn-row { background: #171515; border: 1px solid #2b2727; border-radius: 18px; padding: 14px; display: grid; gap: 12px; }
			.bn-row-main { display: flex; align-items: center; gap: 10px; background: transparent; border: 0; padding: 0; font-family: inherit; text-align: start; cursor: pointer; }
			.bn-row-icon { width: 52px; height: 52px; border-radius: 14px; background: #262120; color: #f2ece9; display: flex; align-items: center; justify-content: center; flex: none; }
			.bn-row-text { display: grid; gap: 6px; }
			.bn-row-text b { font-size: 17px; color: #f5efec; font-weight: 600; }
			.bn-pill { justify-self: start; background: #262120; color: #cfc6c2; border-radius: 8px; padding: 4px 10px; font-size: 11.5px; }
			.bn-row-actions { display: flex; align-items: center; gap: 14px; }
			.bn-row-actions button, .bn-slide-actions button { background: transparent; border: 0; color: #cfc6c2; cursor: pointer; padding: 4px; display: inline-flex; align-items: center; }
			.bn-status { font-family: inherit; font-size: 13.5px !important; font-weight: 700 !important; border-radius: 12px !important; padding: 11px 24px !important; background: #2a2524 !important; color: #e9e1d8 !important; }
			.bn-status.on { background: #efe6dc !important; color: #171312 !important; }
			.bn-preview { position: relative; border-radius: 18px; overflow: hidden; background: #001d4a; display: grid; place-items: center; min-height: 220px; }
			.bn-preview img { width: 100%; height: auto; max-height: 320px; object-fit: cover; display: block; }
			.bn-preview-empty { color: #a49b97; font-size: 13px; padding: 60px 0; }
			.bn-dots { position: absolute; bottom: 14px; display: flex; gap: 7px; }
			.bn-dots i { width: 8px; height: 8px; border-radius: 50%; background: rgba(255, 255, 255, 0.55); display: block; }
			.bn-dots i.on { width: 22px; border-radius: 999px; background: #fff; }
			.bn-slide-row { display: flex; align-items: center; gap: 14px; background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 14px 16px; min-height: 96px; }
			.bn-grip { color: #8f8682; display: inline-flex; flex: none; }
			.bn-thumb-wrap { display: grid; gap: 4px; justify-items: end; flex: none; }
			.bn-thumb { width: 110px; height: 62px; object-fit: cover; border-radius: 12px; display: block; background: #242020; }
			.bn-chip { font-size: 11px; color: #cfc6c2; border: 1px solid #3a3432; border-radius: 8px; padding: 2px 10px; background: #1c1918; }
			.bn-slide-actions { display: flex; align-items: center; gap: 16px; margin-inline-start: auto; }
			.bn-adv { display: grid; gap: 6px; }
			.bn-adv h2 { margin: 0; font-size: 19px; color: #f5efec; font-weight: 700; }
			.bn-adv p { margin: 0; color: #8f8682; font-size: 12.5px; }
			.bn-set .cp-body { display: grid; gap: 14px; }
			.bn-set-head { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; background: transparent; border: 0; padding: 18px; color: #f5efec; font-family: inherit; font-size: 17px; font-weight: 700; cursor: pointer; }
			.bn-set-head i { font-style: normal; color: #a49b97; }
			.bn-check { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: #f2ece9; font-size: 13.5px; font-weight: 600; cursor: pointer; }
			.bn-check input { width: 22px; height: 22px; accent-color: #efe6dc; }
			.bn-foot { display: flex; justify-content: flex-end; gap: 10px; }
			.bn-foot .cp-newbtn { min-width: 110px; justify-content: center; }
			/* AI workspace (Lamma smart space) */
			.aiw { display: grid; gap: 12px; direction: rtl; padding-bottom: 30px; }
			.aiw-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
			.aiw-brand { display: inline-flex; align-items: center; gap: 10px; }
			.aiw-spark { width: 42px; height: 42px; border-radius: 50%; background: #efe6dc; color: #171312; display: inline-flex; align-items: center; justify-content: center; }
			.aiw-brand-text { display: grid; gap: 2px; }
			.aiw-brand-text b { color: #f5efec; font-size: 17px; font-weight: 700; }
			.aiw-brand-text small { color: #a49b97; font-size: 12px; }
			.aiw-tools { display: inline-flex; align-items: center; gap: 8px; }
			.aiw-coin { display: inline-flex; align-items: center; gap: 6px; background: #262120; color: #a49b97; border-radius: 12px; padding: 9px 12px; font-size: 12.5px; font-weight: 600; }
			.aiw-coin.on { color: #34d399; }
			.aiw-plus-btn { width: 40px; height: 40px; border-radius: 12px; border: 1px solid #322c2b; background: #1c1918; color: #e9e1d8; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-family: inherit; font-size: 15px; }
			.aiw-h1 { margin: 14px 0 0; font-size: 26px; line-height: 1.35; color: #f5efec; font-weight: 800; text-align: center; }
			.aiw-sub { margin: 0 0 6px; color: #a49b97; font-size: 13.5px; text-align: center; line-height: 1.7; }
			.aiw-cards { display: grid; gap: 14px; }
			.aiw-card { display: grid; gap: 14px; background: #171515; border: 1px solid #2b2727; border-radius: 20px; padding: 18px; text-align: start; font-family: inherit; cursor: pointer; color: #f5efec; }
			.aiw-card:hover { background: #1c1918; }
			.aiw-card-top { display: flex; align-items: center; gap: 12px; }
			.aiw-avatar { width: 58px; height: 58px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 800; flex: none; color: #1a1512; background: #d9d2ca; }
			.aiw-avatar.sm { width: 40px; height: 40px; font-size: 16px; }
			.aiw-avatar.lg { width: 86px; height: 86px; font-size: 32px; margin: 0 auto; }
			.tone-green .aiw-avatar { background: #9fe3c4; }
			.tone-orange .aiw-avatar { background: #f2cfae; }
			.tone-purple .aiw-avatar { background: #cfc2ef; }
			.tone-blue .aiw-avatar { background: #b6d6f0; }
			.aiw-card-text { display: grid; gap: 5px; flex: 1; }
			.aiw-card-text b { font-size: 21px; font-weight: 800; }
			.aiw-card-text small { color: #a49b97; font-size: 13.5px; }
			.aiw-chip-ico { width: 42px; height: 42px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; flex: none; background: #262120; color: #e9e1d8; }
			.tone-green .aiw-chip-ico { background: #1f3a30; color: #6fd3a8; }
			.tone-orange .aiw-chip-ico { background: #3a2a1c; color: #f0b27a; }
			.tone-purple .aiw-chip-ico { background: #2e2745; color: #c6b2f0; }
			.tone-blue .aiw-chip-ico { background: #1e2f42; color: #8fc3ef; }
			.aiw-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
			.aiw-chips i { font-style: normal; background: #211d1c; color: #cfc6c2; border-radius: 10px; padding: 9px 14px; font-size: 13px; }
			.aiw-card-foot { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #262222; padding-top: 12px; color: #f5efec; font-size: 15px; font-weight: 700; }
			.aiw-arrow { color: #a49b97; font-size: 17px; }
			.aiw-hint { margin: 4px 0 0; color: #8f8682; font-size: 12px; text-align: center; }
			.aiw-disclaimer { margin: 2px 0 0; color: #7f7a77; font-size: 11.5px; text-align: center; }
			.aiw-hero { display: grid; gap: 6px; justify-items: center; padding-top: 10px; }
			.aiw-idea { margin: 14px 0 0; color: #a49b97; font-size: 12.5px; align-self: flex-end; justify-self: flex-end; }
			.aiw-sugs { display: grid; gap: 10px; width: 100%; margin-top: 4px; }
			.aiw-sug { display: flex; align-items: center; gap: 10px; width: 100%; background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 16px; font-family: inherit; color: #f2ece9; font-size: 14.5px; cursor: pointer; text-align: start; }
			.aiw-sug-text { flex: 1; }
			.aiw-sug-ico { display: inline-flex; color: #a49b97; }
			.aiw-chat { display: grid; gap: 10px; }
			.aiw-msg { border-radius: 16px; padding: 12px 14px; font-size: 13.5px; line-height: 1.8; }
			.aiw-msg p { margin: 0; }
			.aiw-msg ul { margin: 8px 0 0; padding-inline-start: 18px; display: grid; gap: 4px; }
			.aiw-msg.user { background: #efe6dc; color: #171312; justify-self: flex-start; }
			.aiw-msg.bot { background: #171515; border: 1px solid #2b2727; color: #f2ece9; justify-self: stretch; }
			.aiw-composer { position: sticky; bottom: 8px; background: #221d1c; border: 1px solid #3a3230; border-radius: 20px; padding: 12px; display: grid; gap: 8px; margin-top: 10px; }
			.aiw-composer textarea { width: 100%; background: transparent; border: 0; outline: none; resize: none; color: #f5efec; font-family: inherit; font-size: 14px; line-height: 1.7; text-align: right; }
			.aiw-composer textarea::placeholder { color: #9a908c; }
			.aiw-composer-row { display: flex; align-items: center; gap: 8px; }
			.aiw-mic { border: 0; background: transparent; color: #e2795f; cursor: pointer; display: inline-flex; padding: 4px; }
			.aiw-mode { background: transparent; border: 0; color: #e9e1d8; font-family: inherit; font-size: 13px; margin-inline-start: auto; }
			.aiw-send { background: #efe6dc; border: 0; border-radius: 10px; color: #171312; font-family: inherit; font-size: 12.5px; font-weight: 700; padding: 9px 14px; cursor: pointer; }
			.aiw-send:disabled { opacity: 0.4; }
			.aiw-msg.typing { display: inline-flex; gap: 5px; align-items: center; width: fit-content; padding: 14px 18px; }
			.aiw-msg.typing i { width: 7px; height: 7px; border-radius: 50%; background: #a49b97; display: block; animation: aiwDot 1s infinite ease-in-out; }
			.aiw-msg.typing i:nth-child(2) { animation-delay: 0.15s; }
			.aiw-msg.typing i:nth-child(3) { animation-delay: 0.3s; }
			@keyframes aiwDot { 0%, 80%, 100% { opacity: 0.25; } 40% { opacity: 1; } }
			/* Banner slide wizard */
			.wiz-back { position: fixed; inset: 0; background: #0f0d0c; z-index: 140; overflow-y: auto; display: flex; justify-content: center; }
			.wiz { width: 100%; max-width: 520px; min-height: 100%; background: #141110; display: flex; flex-direction: column; direction: rtl; overflow-x: hidden; }
			.wiz-head { display: flex; align-items: flex-start; gap: 12px; padding: 18px 16px 10px; }
			.wiz-close { border: 0; background: transparent; color: #e9e1d8; font-size: 18px; cursor: pointer; padding: 2px 4px; margin-top: 2px; }
			.wiz-titles { flex: 1; display: grid; gap: 6px; justify-items: center; text-align: center; }
			.wiz-titles h2 { margin: 0; font-size: 21px; color: #f5efec; font-weight: 800; }
			.wiz-titles small { color: #a49b97; font-size: 12.5px; }
			.wiz-progress { height: 5px; background: #2a2524; border-radius: 999px; margin: 4px 16px 0; overflow: hidden; }
			.wiz-progress i { display: block; height: 100%; background: #efe6dc; border-radius: 999px; transition: width 0.2s ease; }
			.wiz-steps { display: flex; align-items: center; justify-content: center; gap: 18px; padding: 22px 16px 8px; }
			.wiz-steps span { width: 36px; height: 36px; border-radius: 50%; border: 1.5px solid #3a3432; color: #a49b97; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; }
			.wiz-steps span.on { width: 72px; height: 36px; border-radius: 10px; background: #efe6dc; border-color: #efe6dc; color: #171312; }
			.wiz-steps i { width: 26px; height: 1px; background: #3a3432; display: block; }
			.wiz-body { flex: 1; padding: 14px 16px 24px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; align-content: start; min-width: 0; }
			.wiz-label { margin: 0; color: #f2ece9; font-size: 14.5px; font-weight: 600; }
			.wiz-label b { color: #f1846f; }
			.wiz-types { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
			.wiz-type { min-width: 0; }
			.wiz-type { display: grid; justify-items: center; gap: 8px; background: #1a1716; border: 1px solid #2b2727; border-radius: 14px; padding: 18px 10px; color: #f2ece9; font-family: inherit; font-size: 13px; cursor: pointer; }
			.wiz-type.on { border-color: #efe6dc; background: #1f1b1a; }
			.wiz-type:disabled { opacity: 0.4; cursor: default; }
			.wiz-card { background: #171514; border: 1px solid #2b2727; border-radius: 16px; padding: 12px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; min-width: 0; }
			.wiz-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
			.wiz-dim { background: #211d1c; color: #a49b97; border-radius: 8px; padding: 4px 9px; font-size: 11.5px; }
			.wiz-card-title { display: inline-flex; align-items: center; gap: 8px; color: #f2ece9; font-size: 13.5px; font-weight: 600; }
			.wiz-req { font-style: normal; background: rgba(200, 40, 40, 0.2); color: #f1846f; border-radius: 8px; padding: 3px 10px; font-size: 11.5px; }
			.wiz-opt { font-style: normal; background: #211d1c; color: #a49b97; border-radius: 8px; padding: 3px 10px; font-size: 11.5px; }
			.wiz-preview { position: relative; border-radius: 12px; overflow: hidden; border: 1px solid #2b2727; }
			.wiz-preview img { width: 100%; max-height: 220px; object-fit: cover; display: block; }
			.wiz-ok { position: absolute; top: 10px; left: 10px; width: 26px; height: 26px; border-radius: 50%; background: #0d2b1c; border: 2px solid #34d399; color: #34d399; display: flex; align-items: center; justify-content: center; font-size: 13px; }
			.wiz-over { position: absolute; bottom: 10px; right: 10px; display: flex; gap: 6px; }
			.wiz-over button { display: inline-flex; align-items: center; gap: 5px; background: rgba(15, 13, 12, 0.82); border: 1px solid #3a3432; border-radius: 10px; color: #f2ece9; font-family: inherit; font-size: 11.5px; padding: 8px 10px; cursor: pointer; }
			.wiz-url { display: flex; align-items: center; gap: 8px; background: #121010; border: 1px solid #2b2727; border-radius: 12px; padding: 11px 12px; }
			.wiz-url button { border: 0; background: transparent; color: #cfc6c2; cursor: pointer; display: inline-flex; padding: 0; }
			.wiz-url span { flex: 1; min-width: 0; color: #cfc6c2; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.wiz-drop { display: grid; }
			.wiz-upload { display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #121010; border: 1px solid #2b2727; border-radius: 12px; padding: 14px 14px; cursor: pointer; color: #f2ece9; font-size: 13.5px; }
			.wiz-upload small { color: #8f8682; font-size: 12px; }
			.wiz-upload input { display: none; }
			.wiz-field { display: grid; gap: 8px; }
			.wiz-field label { color: #f2ece9; font-size: 13.5px; font-weight: 600; }
			.wiz-field input { background: #131111; border: 1px solid #2f2a29; border-radius: 12px; padding: 13px; color: #f0eae7; font-family: inherit; font-size: 13.5px; }
			.wiz-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 16px 22px; border-top: 1px solid #262222; }
			.wiz-cancel { background: transparent; border: 1px solid #322c2b; border-radius: 14px; color: #e9e1d8; font-family: inherit; font-size: 14px; padding: 13px 20px; cursor: pointer; }
			.wiz-next { background: #efe6dc; border: 0; border-radius: 14px; color: #171312; font-family: inherit; font-size: 14px; font-weight: 700; padding: 13px 24px; cursor: pointer; }
			.wiz-next:disabled { opacity: 0.4; }
			.aiw-avatar { overflow: hidden; }
			.aiw-avatar svg { width: 86%; height: 86%; display: block; }
			.aiw-avatar.sm svg { width: 90%; height: 90%; }
			.aiw-avatar.lg svg { width: 92%; height: 92%; }
			.aiw-stop { width: 38px; height: 38px; border-radius: 50%; border: 0; background: #7a2f26; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
			.aiw-stop i { width: 12px; height: 12px; background: #f5efec; border-radius: 2px; display: block; }
			/* Inventory manager (Lamma layout) */
			.inv { display: grid; gap: 14px; direction: rtl; padding-bottom: 30px; }
			.inv-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
			.inv-titles { text-align: right; }
			.inv-titles h1 { margin: 0; font-size: 26px; color: #f5efec; font-weight: 800; }
			.inv-titles p { margin: 8px 0 0; color: #a49b97; font-size: 13px; line-height: 1.6; }
			.inv-refresh { display: inline-flex; align-items: center; gap: 8px; background: transparent; border: 1px solid #322c2b; border-radius: 14px; color: #f2ece9; font-family: inherit; font-size: 14px; padding: 12px 16px; cursor: pointer; flex: none; }
			.inv-refresh:disabled { opacity: 0.5; }
			.inv-filter { background: #171515; border: 1px solid #2b2727; border-radius: 18px; padding: 14px; display: grid; gap: 12px; }
			.inv-search { display: flex; align-items: center; gap: 10px; background: #121010; border: 1px solid #2b2727; border-radius: 14px; padding: 13px 14px; color: #a49b97; }
			.inv-search input { flex: 1; min-width: 0; background: transparent; border: 0; outline: none; color: #f0eae7; font-family: inherit; font-size: 14px; text-align: right; }
			.inv-search input::placeholder { color: #9a908c; }
			.inv-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-start; }
			.inv-chip { background: transparent; border: 1px solid #322c2b; border-radius: 12px; color: #cfc6c2; font-family: inherit; font-size: 13px; padding: 9px 14px; cursor: pointer; }
			.inv-chip.on { background: #efe6dc; border-color: #efe6dc; color: #171312; font-weight: 700; }
			.inv-table { background: #171515; border: 1px solid #2b2727; border-radius: 18px; overflow: hidden; }
			.inv-thead { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid #262222; color: #a49b97; font-size: 13px; font-weight: 600; }
			.inv-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #211d1c; }
			.inv-row:last-child { border-bottom: 0; }
			.inv-qty { width: 96px; flex: none; background: #121010; border: 1px solid #2f2a29; border-radius: 12px; padding: 11px; color: #f5efec; font-family: inherit; font-size: 15px; text-align: center; }
			.inv-prod { display: flex; align-items: center; justify-content: flex-end; gap: 12px; flex: 1; min-width: 0; }
			.inv-prod-text { display: grid; gap: 6px; justify-items: end; }
			.inv-prod-text b { color: #f5efec; font-size: 16px; font-weight: 700; }
			.inv-badge { border-radius: 9px; padding: 3px 12px; font-size: 12px; font-weight: 600; }
			.inv-badge.low { background: #2a2418; color: #d8b26a; border: 1px solid #453a22; }
			.inv-badge.out { background: #2e1a17; color: #f1846f; border: 1px solid #4a2a24; }
			.inv-thumb { width: 52px; height: 52px; border-radius: 12px; object-fit: cover; background: #242020; flex: none; }
			.inv-ph { display: inline-flex; align-items: center; justify-content: center; color: #8f8682; }
			.inv-state { padding: 26px 16px; text-align: center; color: #a49b97; font-size: 13px; }
			/* Categories page (Lamma layout) */
			.cat, .pg { display: grid; gap: 14px; direction: rtl; padding-bottom: 30px; }
			.cat-head, .pg-head { display: flex; align-items: center; gap: 12px; }
			.cat-head-ico { width: 52px; height: 52px; border-radius: 14px; background: #262120; color: #f2ece9; display: inline-flex; align-items: center; justify-content: center; flex: none; }
			.cat-head-text { display: grid; gap: 4px; text-align: start; flex: 1; }
			.cat-head-text h1 { margin: 0; font-size: 24px; color: #f5efec; font-weight: 800; }
			.cat-head-text p { margin: 0; color: #a49b97; font-size: 12.5px; line-height: 1.6; }
			.cat-add { width: 100%; background: #efe6dc; border: 0; border-radius: 14px; color: #171312; font-family: inherit; font-size: 15px; font-weight: 700; padding: 15px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; }
			.cat-filter { background: #171515; border: 1px solid #2b2727; border-radius: 18px; padding: 14px; display: grid; gap: 12px; }
			.cat-switch { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
			.cat-switch button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; background: transparent; border: 0; border-radius: 11px; color: #a49b97; font-family: inherit; font-size: 13px; padding: 11px 8px; cursor: pointer; }
			.cat-switch button.on { background: #262120; color: #f5efec; font-weight: 600; }
			.cat-search { display: flex; align-items: center; gap: 10px; background: #121010; border: 1px solid #2b2727; border-radius: 14px; padding: 13px 14px; color: #a49b97; }
			.cat-search input { flex: 1; min-width: 0; background: transparent; border: 0; outline: none; color: #f0eae7; font-family: inherit; font-size: 14px; text-align: right; }
			.cat-chips { display: flex; gap: 8px; }
			.cat-chip { flex: 1; background: transparent; border: 0; border-radius: 11px; color: #a49b97; font-family: inherit; font-size: 13px; padding: 10px 12px; cursor: pointer; }
			.cat-chip.on { background: #262120; color: #f5efec; font-weight: 600; }
			.cat-list { background: #171515; border: 1px solid #2b2727; border-radius: 18px; overflow: hidden; }
			.cat-empty { padding: 26px 16px; text-align: center; color: #a49b97; font-size: 13px; }
			.cat-row { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #211d1c; }
			.cat-handle { color: #6f6663; display: inline-flex; }
			.cat-row-main { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; background: transparent; border: 0; padding: 0; font-family: inherit; text-align: start; cursor: pointer; }
			.cat-thumb { width: 46px; height: 46px; border-radius: 12px; background: #262120; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; color: #8f8682; flex: none; }
			.cat-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
			.cat-thumb.sm { width: 34px; height: 34px; border-radius: 9px; }
			.cat-row-text { display: grid; gap: 4px; }
			.cat-row-text b { color: #f5efec; font-size: 16px; font-weight: 700; }
			.cat-row-text small { display: inline-flex; align-items: center; gap: 4px; color: #a49b97; font-size: 12px; }
			.cat-order { min-width: 28px; height: 26px; border-radius: 8px; background: #262120; color: #cfc6c2; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex: none; }
			.cat-chev { border: 0; background: transparent; color: #a49b97; font-size: 16px; cursor: pointer; padding: 4px 8px; }
			.cat-kids { display: grid; background: #131111; border-bottom: 1px solid #211d1c; }
			.cat-kid { display: flex; align-items: center; gap: 10px; padding: 12px 16px 12px 44px; background: transparent; border: 0; font-family: inherit; text-align: start; cursor: pointer; }
			.cat-foot { display: grid; gap: 8px; justify-items: center; padding-top: 4px; }
			.cat-foot p { margin: 0; color: #a49b97; font-size: 12.5px; }
			.cat-pager { display: flex; align-items: center; gap: 10px; }
			.cat-pager button { background: transparent; border: 0; color: #a49b97; font-family: inherit; font-size: 13px; cursor: pointer; padding: 6px 10px; }
			.cat-pager span { color: #f2ece9; font-size: 13px; }
			.cat-pager select { background: #171515; border: 1px solid #2b2727; border-radius: 9px; color: #f2ece9; font-family: inherit; font-size: 13px; padding: 7px 9px; }
			.catx-back { position: fixed; inset: 0; background: #141110; z-index: 130; overflow-y: auto; display: flex; justify-content: center; align-items: flex-start; }
			.catx { width: 100%; max-width: 520px; height: auto; min-height: 100%; display: flex; flex-direction: column; direction: rtl; padding-bottom: 16px; }
			.catx-head { display: flex; align-items: center; gap: 10px; padding: 16px 16px 10px; padding-top: calc(16px + env(safe-area-inset-top, 0px)); position: sticky; top: 0; z-index: 13; background: #141110; border-bottom: 1px solid #241f1e; }
			.catx-close { border: 0; background: transparent; color: #e9e1d8; font-size: 18px; cursor: pointer; }
			.catx-head h2 { margin: 0; font-size: 18px; color: #f5efec; font-weight: 800; flex: 1; }
			.catx-back-btn { border: 1px solid #4a4240; background: #262120; color: #fff; font-family: inherit; font-weight: 700; font-size: 13px; border-radius: 10px; padding: 8px 14px; cursor: pointer; flex: none; }
			@media (max-width: 860px) { input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea { font-size: 16px !important; } }
			.catx-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; background: #1c1918; border: 1px solid #2b2727; border-radius: 14px; padding: 4px; margin: 4px 16px 0; }
			.catx-tabs button { background: transparent; border: 0; border-radius: 10px; color: #a49b97; font-family: inherit; font-size: 13.5px; padding: 11px 6px; cursor: pointer; }
			.catx-tabs button.on { background: #262120; color: #f5efec; font-weight: 700; }
			.catx-body { flex: 1; padding: 14px 16px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; align-content: start; }
			.catx-lang { width: 100%; display: grid; grid-template-columns: 1fr 1fr; }
			.catx-lang button { text-align: center; }
			.catx-drop { display: grid; justify-items: center; gap: 6px; border: 1px dashed #3a3432; border-radius: 14px; padding: 26px 12px; cursor: pointer; color: #f2ece9; }
			.catx-drop input { display: none; }
			.catx-drop-ico { width: 42px; height: 42px; border-radius: 50%; background: #262120; display: inline-flex; align-items: center; justify-content: center; color: #e9e1d8; }
			.catx-drop b { font-size: 14px; }
			.catx-drop small { color: #8f8682; font-size: 11.5px; }
			.catx-img { position: relative; border-radius: 14px; overflow: hidden; border: 1px solid #2b2727; }
			.catx-img img { width: 100%; max-height: 180px; object-fit: cover; display: block; }
			.catx-img button { position: absolute; top: 10px; left: 10px; background: rgba(15, 13, 12, 0.8); border: 1px solid #3a3432; border-radius: 9px; color: #f2ece9; font-family: inherit; font-size: 12px; padding: 7px 12px; cursor: pointer; }
			.catx-foot { display: flex; gap: 10px; padding: 12px 16px 0; }
			.catx-foot > button { flex: 1; }
			.gp-field { display: grid; gap: 8px; }
			/* Content pages */
			.pg-title { display: grid; gap: 6px; }
			.pg-title h1 { margin: 0; font-size: 24px; color: #f5efec; font-weight: 800; }
			.pg-title p { margin: 0; color: #a49b97; font-size: 12.5px; line-height: 1.7; }
			.pg-new, .pg-save { align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; background: #efe6dc; border: 0; border-radius: 14px; color: #171312; font-family: inherit; font-size: 14px; font-weight: 700; padding: 13px 18px; cursor: pointer; }
			.pg-save { width: 100%; justify-content: center; padding: 15px; font-size: 15px; }
			.pg-back { background: transparent; border: 1px solid #322c2b; border-radius: 12px; color: #e9e1d8; font-family: inherit; font-size: 12.5px; padding: 9px 12px; cursor: pointer; margin-inline-end: auto; }
			.pg-head h1 { margin: 0; font-size: 22px; color: #f5efec; font-weight: 800; }
			.pg-head:has(.pg-back) { justify-content: flex-start; }
			.pg-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
			.pg-stat { background: #171515; border: 1px solid #2b2727; border-radius: 16px; padding: 14px; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 6px; }
			.pg-stat small { color: #a49b97; font-size: 12px; grid-column: 1; }
			.pg-stat b { font-size: 22px; color: #f5efec; grid-column: 1; }
			.pg-stat-ico { grid-column: 2; grid-row: 1 / span 2; width: 36px; height: 36px; border-radius: 10px; background: #262120; color: #e9e1d8; display: inline-flex; align-items: center; justify-content: center; }
			.pg-stat.green b, .pg-stat.green .pg-stat-ico { color: #34d399; }
			.pg-stat.yellow b, .pg-stat.yellow .pg-stat-ico { color: #e9c46a; }
			.pg-stat.blue b, .pg-stat.blue .pg-stat-ico { color: #7fb6e8; }
			.pg-list { background: #171515; border: 1px solid #2b2727; border-radius: 18px; padding: 14px; display: grid; gap: 12px; }
			.pg-list-head { display: flex; align-items: center; gap: 8px; }
			.pg-list-head h2 { margin: 0; font-size: 16px; color: #f5efec; font-weight: 700; }
			.pg-list-ico { color: #a49b97; display: inline-flex; }
			.pg-thead { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 8px; padding: 8px 6px; color: #8f8682; font-size: 11.5px; border-bottom: 1px solid #262222; }
			.pg-row { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr auto; gap: 8px; align-items: center; padding: 12px 6px; border-bottom: 1px solid #211d1c; }
			.pg-row-title { display: grid; gap: 3px; background: transparent; border: 0; padding: 0; font-family: inherit; text-align: start; cursor: pointer; min-width: 0; }
			.pg-row-title b { color: #f5efec; font-size: 13.5px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.pg-row-title small { color: #8f8682; font-size: 10.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
			.pg-type { border-radius: 8px; padding: 5px 8px; font-size: 11px; text-align: center; border: 1px solid transparent; }
			.pg-type.gen, .pg-type.ret, .pg-type.faq { background: #1c2836; color: #7fb6e8; border-color: #24384d; }
			.pg-type.terms, .pg-type.priv { background: #241f38; color: #b9a4ee; border-color: #342c52; }
			.pg-type.ship { background: #2a2418; color: #e9c46a; border-color: #453a22; }
			.pg-state { border-radius: 8px; padding: 5px 8px; font-size: 11px; text-align: center; background: #262120; color: #a49b97; }
			.pg-state.on { background: #14301f; color: #34d399; border: 1px solid #1f4a30; }
			.pg-date { color: #a49b97; font-size: 11.5px; }
			.pg-del { border: 0; background: transparent; color: #f1846f; cursor: pointer; padding: 4px; display: inline-flex; }
			.pg-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #1c1918; border: 1px solid #2b2727; border-radius: 14px; padding: 4px; }
			.pg-tabs button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; background: transparent; border: 0; border-radius: 10px; color: #a49b97; font-family: inherit; font-size: 12.5px; padding: 11px 6px; cursor: pointer; }
			.pg-tabs button.on { background: #262120; color: #f5efec; font-weight: 700; }
			.pg-modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
			.pg-mode { display: inline-flex; align-items: center; justify-content: center; gap: 7px; background: transparent; border: 1px solid #322c2b; border-radius: 12px; color: #cfc6c2; font-family: inherit; font-size: 13px; padding: 12px 8px; cursor: pointer; }
			.pg-mode.on { background: #efe6dc; border-color: #efe6dc; color: #171312; font-weight: 700; }
			.pg-langrow { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
			.pg-editor { border: 1px solid #2b2727; border-radius: 14px; overflow: hidden; background: #121010; }
			.pg-toolbar { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-bottom: 1px solid #262222; color: #a49b97; font-size: 12px; }
			.pg-toolbar button { border: 0; background: transparent; color: #cfc6c2; cursor: pointer; display: inline-flex; padding: 2px 4px; font-family: inherit; font-size: 13px; }
			.pg-text { width: 100%; min-height: 200px; background: transparent; border: 0; outline: none; resize: vertical; color: #f0eae7; font-family: inherit; font-size: 14px; line-height: 1.9; padding: 14px; }
			.pg-count { display: flex; justify-content: space-between; padding: 9px 12px; border-top: 1px solid #262222; color: #8f8682; font-size: 11px; }

/* Stock alerts page */
.sa-card { background: #171515; border: 1px solid #2b2727; border-radius: 16px; overflow: hidden; }
.sa-head { display: flex; align-items: center; gap: 12px; width: 100%; background: transparent; border: 0; padding: 14px 16px; font-family: inherit; text-align: start; cursor: pointer; color: #f5efec; }
.sa-ico { width: 40px; height: 40px; border-radius: 12px; background: #262120; color: #e9c46a; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.sa-text { flex: 1; min-width: 0; display: grid; gap: 4px; }
.sa-text b { font-size: 15.5px; font-weight: 700; color: #f5efec; }
.sa-text small { color: #a49b97; font-size: 12px; }
.sa-count { min-width: 30px; height: 28px; padding: 0 9px; border-radius: 9px; background: #f5e7bf; color: #7a5a12; font-size: 12.5px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
.sa-chev { color: #a49b97; font-size: 15px; }
.sa-body { border-top: 1px solid #262222; padding: 10px 12px 14px; display: grid; gap: 8px; }
.sa-row { display: flex; align-items: center; gap: 10px; background: #121010; border: 1px solid #2b2727; border-radius: 12px; padding: 10px 12px; }
.sa-mail { width: 34px; height: 34px; border-radius: 50%; background: #262120; color: #e9e1d8; display: inline-flex; align-items: center; justify-content: center; font-size: 15px; flex: none; }
.sa-info { flex: 1; min-width: 0; display: grid; gap: 2px; }
.sa-info b { font-size: 13px; color: #f5efec; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sa-info small { color: #8f8682; font-size: 11px; }
.sa-badge { background: #f5e7bf; color: #7a5a12; border-radius: 8px; padding: 4px 10px; font-size: 11px; font-weight: 700; white-space: nowrap; }
.sa-badge.sent { background: #14301f; color: #34d399; }
.sa-del { border: 0; background: transparent; color: #f1846f; cursor: pointer; display: inline-flex; padding: 4px; }
.sa-link { justify-self: start; color: #e9c46a; font-size: 12.5px; text-decoration: none; padding-top: 4px; }
			@media (min-width: 760px) { .sheet-back { align-items: center; } .sheet { border-radius: 24px; border-bottom: 1px solid #2b2727; } }
			@media (min-width: 760px) {
				.kpis { grid-template-columns: repeat(4, 1fr); }
				.dash { padding-inline: 24px; }
			}
		`}</style>
	);
}
