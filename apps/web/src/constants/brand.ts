const MEDIA = '/media/tenantc60a9159-317a-4b01-955d-ad231bbaf516';

export const heroImage = `${MEDIA}/banners/5jtTgJhSCYJwf13Mpy9rP5VJ5mIBxytD9N3MX91m.webp`;

export const logoImage = `${MEDIA}/shop/fdkMBG5vUcqCIWPnAr9oLrXR3oj2WEoaI9ujZBEv.png`;

/**
 * i18n keys for the storefront category names. The category values themselves stay
 * Arabic (they are the store's own identifiers and travel in URLs and API payloads).
 */
export const categoryNameKeys: Record<string, string> = {
	'عطوري': 'perfumes',
	'كولكشن الأطفال': 'kidsCollection',
	'كولكشن الأم وبنتها': 'motherDaughter',
	'كولكشن القطن': 'cottonCollection',
	'كولكشن الحرير': 'silkCollection',
	'المخاوير المميزة': 'signatureMakhaweer',
};

export const heroSlides = [
	{ image: heroImage, altKey: 'heroAltHeritage', alt: 'مخاوير العين — أصالة تنسج الأناقة' },
	{ image: `${MEDIA}/banners/nUneEClnWFN62BZbNFJh2eiQpKxQv3l0qHioggdw.webp`, altKey: 'heroAltPink', alt: 'تشكيلة مخاوير العين على خلفية وردية' },
];

export const categoryTiles = [
	{ titleKey: 'perfumes', title: 'عطوري', image: `${MEDIA}/category/28KlGJG4O1jJOdislkrCKJwIKpBhAjLICCtVwkCt.webp` },
	{ titleKey: 'kidsCollection', title: 'كولكشن الأطفال', image: `${MEDIA}/category/LFiyDikW8FHo6ISrYVAcJreo3Q81jRcFJnHzFAhI.webp` },
	{ titleKey: 'motherDaughter', title: 'كولكشن الأم وبنتها', image: `${MEDIA}/category/X0WZiVFSiA8oAex48hL4SAo6IdKIE2fNODZ8BsMx.webp` },
	{ titleKey: 'cottonCollection', title: 'كولكشن القطن', image: `${MEDIA}/category/Z4uzeyL9yxide13r3UHu8h7YvwwNxC5FLulpMI8D.webp` },
	{ titleKey: 'silkCollection', title: 'كولكشن الحرير', image: `${MEDIA}/category/TdAY1HzyJlOJPx647WnwwNJtFNprSwo75QMTVs2A.webp` },
	{ titleKey: 'signatureMakhaweer', title: 'المخاوير المميزة', image: `${MEDIA}/category/ivgEE32ob6U2zyAqRCrqmfCIyDq9e97mcn1PdCz3.webp` },
];

export const promoSlides = [
	{
		image: '/media/tenantc60a9159-317a-4b01-955d-ad231bbaf516/images/zuV9rwmpqyXyTXvcvV8En8pXkLERfNTZJTc98Nl9.webp',
		altKey: 'promoAltPerfumes',
		alt: 'عطور مخاوير العين',
		textKey: 'promoPerfumeText',
		text: 'صنع بحب لتكون رائحتك مميزه',
		cta: 'تسوق الآن',
		to: `/shop?category=${encodeURIComponent('عطوري')}`,
	},
	{
		image: '/media/tenantc60a9159-317a-4b01-955d-ad231bbaf516/images/RC4MW7iXUcWyzGymaHHa72JoSmE851YLpjOaar3i.webp',
		altKey: 'promoAltCollection',
		alt: 'تشكيلة مخاوير العين',
	},
];

export const contact = {
	phone: '97339342005',
	phoneDisplay: '973 39342005',
	email: 'makhaweeraleen@gmail.com',
	instagram: 'https://www.instagram.com/alaeen_m5aweer',
	whatsapp: 'https://wa.me/97339342005',
	tiktok: 'https://www.tiktok.com/@alaeen_m5aweer',
};

export const brandStory =
	'قصة مخاوير العين: حيث يلتقي التراث الأصيل بالأناقة العصرية. من قلب البحرين إلى أناقتكِ الراقية، نؤمن بأن كل قطعة ملابس هي أكثر من مجرد قماش؛ إنها انعكاس لروح المرأة، ومرآة لتراثها الغني، وحلمٌ بأنوثة لا تعرف حدوداً. لا نقدم مجرد مخاوير، بل ننسج قصصاً من وحي التراث، نستلهم من عبق الماضي ونعيد تقديمه بلمسة عصرية أنيقة تجعلكِ محط الأنظار في كل مناسبة. كل تصميم هو رحلة بحد ذاتها، تجمع بين دقة التفاصيل، وجمال الألوان، وفخامة الأقمشة، لتضمن لكِ حضوراً يليق بتميزكِ.';

export const trustPoints = [
	{ titleKey: 'trustExclusiveTitle', textKey: 'trustExclusiveText', title: 'تصاميم حصرية', text: 'قطع فريدة لا تجدينها في أي مكان آخر.', icon: 'sparkles' },
	{ titleKey: 'trustShippingTitle', textKey: 'trustShippingText', title: 'توصيل سريع', text: 'نوصل إلى جميع مناطق البحرين والخليج.', icon: 'truck' },
	{ titleKey: 'trustSupportTitle', textKey: 'trustSupportText', title: 'تواصل خاص', text: 'اطلبي عبر واتساب واحصلي على رد سريع.', icon: 'message' },
	{ titleKey: 'trustQualityTitle', textKey: 'trustQualityText', title: 'جودة فاخرة', text: 'أقمشة وتطريزات راقية تدوم طويلاً.', icon: 'gem' },
] as const;

export const policyLinks = [
	{ slug: 'الشروط-والأحكام', labelKey: 'termsTitle', label: 'الشروط والأحكام' },
	{ slug: 'سياسة-الخصوصية', labelKey: 'privacyTitle', label: 'سياسة الخصوصية' },
	{ slug: 'سياسة-الشحن-والتوصيل', labelKey: 'shippingPolicyTitle', label: 'سياسة الشحن والتوصيل' },
	{ slug: 'سياسة-الاسترجاع-والاستبدال', labelKey: 'returnsTitle', label: 'سياسة الاسترجاع والاستبدال' },
	{ slug: 'الأسئلة-الشائعة', labelKey: 'faqTitle', label: 'الأسئلة الشائعة' },
];

/** Mobile drawer navigation, mirroring the reference storefront menu order. */
export type DrawerMenuItem = { labelKey: string; label: string; to?: string; href?: string };

export const drawerMenu: DrawerMenuItem[] = [
	{ labelKey: 'shop', label: 'المتجر', to: '/' },
	{ labelKey: 'perfumes', label: 'عطوري', to: `/shop?category=${encodeURIComponent('عطوري')}` },
	{ labelKey: 'signatureMakhaweer', label: 'المخاوير المميزة', to: `/shop?category=${encodeURIComponent('المخاوير المميزة')}` },
	{ labelKey: 'kidsCollection', label: 'كولكشن الأطفال', to: `/shop?category=${encodeURIComponent('كولكشن الأطفال')}` },
	{ labelKey: 'motherDaughter', label: 'كولكشن الأم وبنتها', to: `/shop?category=${encodeURIComponent('كولكشن الأم وبنتها')}` },
	{ labelKey: 'silkCollection', label: 'كولكشن الحرير', to: `/shop?category=${encodeURIComponent('كولكشن الحرير')}` },
	{ labelKey: 'cottonCollection', label: 'كولكشن القطن', to: `/shop?category=${encodeURIComponent('كولكشن القطن')}` },
	{ labelKey: 'aboutUs', label: 'من نحن', to: `/p/${encodeURIComponent('من-نحن')}` },
	{ labelKey: 'contactUs', label: 'اتصل بنا', href: contact.whatsapp },
];
