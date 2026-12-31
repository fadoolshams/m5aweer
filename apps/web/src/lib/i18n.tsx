import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'ar' | 'en';

export const LANG_STORAGE_KEY = 'store-lang';

/**
 * Timezones of the markets the shop sells to. Used only as a hint when the browser
 * language says nothing useful (a visitor in Bahrain on an English phone still gets
 * Arabic, which is what the shop's customers expect).
 */
const ARABIC_TIMEZONES =
	/Asia\/(Bahrain|Riyadh|Dubai|Qatar|Kuwait|Muscat|Amman|Baghdad|Beirut|Damascus|Aden)|Africa\/(Cairo|Khartoum|Tripoli|Tunis|Algiers|Casablanca)/i;

/** The store opens in Arabic; only an explicit choice of English switches it. */
export function detectLang(): Lang {
	try {
		const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
		if (stored === 'en') return 'en';
	} catch {
		// Storage unavailable — stay Arabic.
	}
	return 'ar';
}

export const applyLangToDocument = (lang: Lang): void => {
	document.documentElement.lang = lang;
	document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
};

type Dict = Record<string, string>;

const EN: Dict = {
	// Shared chrome
	home: 'Home',
	shop: 'Shop',
	categories: 'Categories',
	collection: 'Collections',
	about: 'Our story',
	contact: 'Contact',
	language: 'Language',
	currency: 'Currency',
	search: 'Search',
	searchProducts: 'Search products',
	account: 'Account',
	cart: 'Cart',
	checkout: 'Checkout',
	addToCart: 'Add to cart',
	addedToCart: 'Added to cart',
	addedToCartAria: '{title} added to cart',
	addToCartAria: 'Add to cart: {title}',
	viewDetailsAria: 'View details: {title}',
	viewAll: 'View all',
	shopNow: 'Shop now',
	featured: 'Featured',
	newArrivals: 'Latest products',
	recommended: 'Recommended for you',
	whyUs: 'Why choose us',
	price: 'Price',
	inStock: 'In stock',
	outOfStock: 'Out of stock',
	sortBy: 'Sort by',
	filters: 'Filters',
	applyFilters: 'Apply filters',
	clearFilters: 'Clear filters',
	total: 'Total',
	subtotal: 'Subtotal',
	shipping: 'Shipping',
	continueShopping: 'Continue shopping',
	orderSummary: 'Order summary',
	availability: 'Check product availability',
	footerLinks: 'Useful links',
	rights: 'All rights reserved',
	arabic: 'العربية',
	english: 'English',

	// Brand, header and footer
	brandName: 'Makhaweer Al Ain',
	homeAria: 'Makhaweer Al Ain — Home',
	announcement: 'Welcome to Makhaweer Al Ain 🤍',
	rightsNotice: '© 2026 Makhaweer Al Ain — All rights reserved.',
	footerRights: 'All rights reserved 2026 Makhaweer Al Ain',
	brandStory:
		'The Makhaweer Al Ain story: where authentic heritage meets modern elegance. From the heart of Bahrain to your wardrobe, we believe every piece is more than fabric — it is a reflection of a woman, a mirror of her rich heritage, and a dream of femininity without limits. We do not just offer makhaweer; we weave stories inspired by tradition, taking the spirit of the past and presenting it with an elegant modern touch that puts you at the centre of every occasion. Each design is a journey of precise detail, beautiful colour and luxurious fabric, so your presence matches your distinction.',
	languageShort: 'English',
	languageToggleAria: 'Language: English',
	openMenu: 'Open menu',
	closeMenu: 'Close menu',
	navMenu: 'Navigation menu',
	preferences: 'Preferences',
	signIn: 'Sign in',
	viewCart: 'View cart',
	accountNote: 'You do not need an account to place an order. Pick your makhaweer and pay right away.',
	drawerAccountNote: 'You do not need an account to place an order. Pick your makhaweer and pay right away, or',
	checkAvailability: 'Check availability',
	searchInStore: 'Search the shop',
	searchHeading: 'Find your favourite piece',
	closeSearch: 'Close search',
	searchHint: 'Type the piece name or the fabric type, then press Enter.',
	cookieSettings: 'Cookie settings',

	// Cookie banner
	cookiePrefsAria: 'Cookie preferences',
	cookieTitle: 'Your privacy matters to us',
	cookieText:
		'We use cookies to run the shop, and with your consent to measure visits and ads and to improve the shopping experience.',
	cookieLegend: 'Choose what you allow',
	cookieAnalytics: 'Shop analytics — measuring visits',
	cookieMarketing: 'Marketing — measuring and personalising ads',
	cookiePlatform:
		'Platform analytics — Hostinger uses analytics to improve the shop and checkout without directly identifying you',
	acceptAll: 'Accept all',
	rejectOptional: 'Reject optional',
	saveChoices: 'Save my choices',
	customize: 'Customize',

	// Home page
	heroAria: 'Makhaweer Al Ain highlights',
	heroAltHeritage: 'Makhaweer Al Ain — heritage woven into elegance',
	heroAltPink: 'Makhaweer Al Ain collection on a pink backdrop',
	promoAltPerfumes: 'Makhaweer Al Ain perfumes',
	promoAltCollection: 'Makhaweer Al Ain collection',
	promoPerfumeText: 'Made with love, for a scent that stands out',
	prevSlide: 'Previous slide',
	nextSlide: 'Next slide',
	slidesGroup: 'Slides',
	slide: 'Slide',
	shopByCategory: 'Shop by category',
	whyUsSub: 'We offer an exceptional shopping experience with premium pieces and reliable service.',
	curatedTitle: 'Picks that suit you',
	curatedText:
		'We choose the most beautiful designs and fabrics with care, so every makhoura is a special piece that completes your elegance.',
	smartTag: 'Smart picks',
	comingSoonTitle: 'The collection is coming soon',
	comingSoonText: 'We are adding our most beautiful makhaweer. Please visit the shop again soon.',
	browseShop: 'Browse the shop',
	retry: 'Try again',
	catalogErrorTitle: 'We could not load the collection',
	catalogErrorText: 'Please try again in a moment.',

	// Categories, collections and policies
	silkCollection: 'Silk collection',
	cottonCollection: 'Cotton collection',
	kidsCollection: 'Kids collection',
	motherDaughter: 'Mother & daughter',
	signatureMakhaweer: 'Signature makhaweer',
	perfumes: 'Perfumes',
	aboutUs: 'About us',
	contactUs: 'Contact us',
	termsTitle: 'Terms and conditions',
	privacyTitle: 'Privacy policy',
	shippingPolicyTitle: 'Shipping and delivery policy',
	returnsTitle: 'Return and exchange policy',
	faqTitle: 'FAQ',
	trustExclusiveTitle: 'Exclusive designs',
	trustExclusiveText: 'Unique pieces you will not find anywhere else.',
	trustShippingTitle: 'Fast delivery',
	trustShippingText: 'We deliver across Bahrain and the Gulf.',
	trustSupportTitle: 'Personal support',
	trustSupportText: 'Order on WhatsApp and get a quick reply.',
	trustQualityTitle: 'Premium quality',
	trustQualityText: 'Fine fabrics and embroidery that last.',

	// Product page
	viewDetails: 'View details',
	breadcrumbs: 'Breadcrumb',
	viewImage: 'View product image',
	unavailableNow: 'Currently unavailable',
	unavailableTag: 'Out of stock right now',
	lowStock: 'Only {count} left',
	customFieldsNote: '{fields} is requested at checkout.',
	listSeparator: ', ',
	decreaseQty: 'Decrease quantity',
	increaseQty: 'Increase quantity',
	niceChoice: 'Beautiful choice!',
	goToCartToCheckout: 'Go to the cart to complete your order',
	share: 'Share',
	linkCopied: 'Product link copied',
	shareFailed: 'Could not share the link',
	careTitle: 'Caring for your piece',
	careText: 'Do not machine wash — hand washing or a laundry service only.',
	shippingPaymentTitle: 'Shipping and payment',
	shippingText: 'Delivery cost and available payment methods are shown at checkout before you confirm.',
	relatedProducts: 'Similar products',

	// Reviews
	reviewsTitle: 'Reviews',
	reviewPrompt: 'Share your experience with other shoppers',
	writeReview: 'Add your review',
	firstReview: 'Be the first to review this piece.',
	shopper: 'Shopper',
	outOfFive: 'out of 5',
	ratingOutOfFive: '{value} out of 5',
	reviewsCount: 'reviews',
	reviewFor: 'Review',
	reviewDialogText: 'Share your experience. Your email is not shown to visitors.',
	ratingLabel: 'Rating',
	nameLabel: 'Name',
	emailLabel: 'Email',
	commentLabel: 'Your thoughts on the piece',
	submitting: 'Sending…',
	submitReview: 'Submit review',
	reviewPending: 'Thank you — your review appears once it is approved.',
	reviewAlready: 'A review for this product was already sent from this email.',
	reviewPublished: 'Thank you — your review is now published.',
	reviewFailed: 'We could not send your review. Please try again.',

	// Shop / catalog
	allCategories: 'All categories',
	priceFilter: 'Price filter',
	priceFrom: 'From',
	priceTo: 'To',
	minPrice: 'Minimum price',
	maxPrice: 'Maximum price',
	lessThan: 'Under',
	pricesNote: 'Prices are shown in {currency} with up to {decimals} decimal places',
	sortNewest: 'Newest',
	sortOldest: 'Oldest',
	sortNameAsc: 'Name, A–Z',
	sortNameDesc: 'Name, Z–A',
	sortPriceAsc: 'Price, low to high',
	sortPriceDesc: 'Price, high to low',
	sortFeatured: 'Featured first',
	productsCount: 'products',
	filtersShort: 'Filters',
	shopFilters: 'Shop filters',
	searchResultsFor: 'Results for “{query}”',
	clearSearch: 'Clear search',
	allMakhaweer: 'All makhaweer',
	noResults: 'No results found',
	noResultsText: 'Try changing the filters or searching for another word, or browse all makhaweer.',
	showAllProducts: 'Show all products',

	// Cart and checkout result
	loadingCart: 'Loading your cart…',
	emptyCartTitle: 'Your cart is waiting for its first piece',
	emptyCartText: 'Discover the collection and pick what feels like you.',
	shopMakhaweer: 'Shop makhaweer',
	decreaseItems: 'Decrease item count',
	increaseItems: 'Increase item count',
	removeItem: 'Remove',
	removeItemAria: 'Remove {title}',
	itemsCount: 'Items',
	shippingAtCheckout: 'Shipping and any extra fees are calculated at checkout.',
	checkoutStartFailed: 'We could not start checkout. Please try again.',
	shortage: '{title}: only {count} available.',
	updateCartToAvailable: 'Update the cart to what is available',
	resultThanksTitle: 'Thank you for choosing us',
	resultPendingTitle: 'Your picks are still in the cart',
	resultThanksText:
		'Your order is confirmed. A confirmation email with the order details and receipt will arrive shortly.',
	resultPendingText: 'No amount was charged. You can return to the cart and complete your order whenever you are ready.',
	backToShop: 'Back to the shop',
	backToCart: 'Back to the cart',

	// Availability check
	customerService: 'Customer service',
	availClose: 'Close the availability check',
	availAvailableTitle: 'This design is available now',
	availAvailableText: 'We found this design in the Makhaweer Al Ain collection, and it is available to order now.',
	availOutText:
		'This design is part of our collection but is out of stock right now. Message us on WhatsApp to ask when it is back, or to suggest a similar design.',
	availNotFoundTitle: 'We could not find this design in our collection',
	availNotFoundText:
		'The design may be unavailable right now, or the photo may be unclear. Try a clearer photo, or send it to us on WhatsApp and we will help you look.',
	availViewProduct: 'View and order',
	availSendImage: 'Send the photo on WhatsApp',
	availAskWhatsapp: 'Ask on WhatsApp',
	availCheckAnother: 'Check another photo',
	availTryAnother: 'Try another photo',
	availIntro:
		'Upload a photo of the piece you liked and we will match it against the Makhaweer Al Ain collection, then tell you straight away whether it can be ordered.',
	availProductImage: 'Product photo',
	availPreviewAlt: 'Preview of the uploaded product photo',
	availChangeImage: 'Change photo',
	availDropTitle: 'Tap to upload a product photo',
	availDropHint: 'or drag and drop it here · PNG, JPG or WEBP · up to 8 MB',
	availUploadAria: 'Upload a product photo',
	availErrorText: 'We could not complete the check now. Make sure you are online, then try again.',
	availChecking: 'Checking the photo and availability…',
	availNote:
		'We match your photo against the Makhaweer Al Ain collection and check whether it can be ordered. Your photo is not stored by the shop.',
	availFileType: 'Please choose a PNG, JPG or WEBP image.',
	availFileSize: 'The image is too large. The limit is 8 MB.',
	availPickFirst: 'Upload a product photo first.',
	availWhatsappProduct: 'Hello, I would like to ask whether “{title}” is available at Makhaweer Al Ain.',
	availWhatsappGeneric: 'Hello, I would like to ask about the availability of a design at Makhaweer Al Ain.',

	// Currency switcher
	changeCurrency: 'Change currency',
	currencies: 'Currencies',
};

/** Arabic is the source language: the site's own strings, unchanged. */
const AR: Dict = {
	// Shared chrome
	home: 'الرئيسية',
	shop: 'المتجر',
	categories: 'الفئات',
	collection: 'الكولكشنات',
	about: 'قصتنا',
	contact: 'تواصل معنا',
	language: 'اللغة',
	currency: 'العملة',
	search: 'بحث',
	searchProducts: 'البحث عن المنتجات',
	account: 'الحساب',
	cart: 'سلة التسوق',
	checkout: 'إتمام الطلب',
	addToCart: 'أضف إلى السلة',
	addedToCart: 'تمت الإضافة إلى السلة',
	addedToCartAria: 'تمت إضافة {title} إلى السلة',
	addToCartAria: 'أضف إلى السلة: {title}',
	viewDetailsAria: 'عرض التفاصيل: {title}',
	viewAll: 'عرض المزيد',
	shopNow: 'تسوق الآن',
	featured: 'مميز',
	newArrivals: 'أحدث المنتجات',
	recommended: 'المنتجات الموصى بها',
	whyUs: 'لماذا تختاريننا؟',
	price: 'السعر',
	inStock: 'متوفر في المخزون',
	outOfStock: 'نفدت الكمية',
	sortBy: 'ترتيب حسب',
	filters: 'الفلاتر',
	applyFilters: 'تطبيق الفلاتر',
	clearFilters: 'مسح الفلاتر',
	total: 'المجموع',
	subtotal: 'المجموع الفرعي',
	shipping: 'الشحن',
	continueShopping: 'متابعة التسوق',
	orderSummary: 'ملخص الطلب',
	availability: 'تحقق من توفر المنتج',
	footerLinks: 'روابط تهمك',
	rights: 'جميع الحقوق محفوظة',
	arabic: 'عربي',
	english: 'English',

	// Brand, header and footer
	brandName: 'مخـــاوير العيـن',
	homeAria: 'مخـــاوير العيـن — الرئيسية',
	announcement: 'مرحباً بِكم في مخاوير العين 🤍',
	rightsNotice: '© 2026 مخاوير العين — جميع الحقوق محفوظة.',
	footerRights: 'جميع الحقوق محفوظة 2026 مخـــاوير العيـن',
	brandStory:
		'قصة مخاوير العين: حيث يلتقي التراث الأصيل بالأناقة العصرية. من قلب البحرين إلى أناقتكِ الراقية، نؤمن بأن كل قطعة ملابس هي أكثر من مجرد قماش؛ إنها انعكاس لروح المرأة، ومرآة لتراثها الغني، وحلمٌ بأنوثة لا تعرف حدوداً. لا نقدم مجرد مخاوير، بل ننسج قصصاً من وحي التراث، نستلهم من عبق الماضي ونعيد تقديمه بلمسة عصرية أنيقة تجعلكِ محط الأنظار في كل مناسبة. كل تصميم هو رحلة بحد ذاتها، تجمع بين دقة التفاصيل، وجمال الألوان، وفخامة الأقمشة، لتضمن لكِ حضوراً يليق بتميزكِ.',
	languageShort: 'عربي',
	languageToggleAria: 'اللغة: العربية',
	openMenu: 'فتح القائمة',
	closeMenu: 'إغلاق القائمة',
	navMenu: 'قائمة التنقل',
	preferences: 'التفضيلات',
	signIn: 'تسجيل الدخول',
	viewCart: 'عرض سلة التسوق',
	accountNote: 'لا تحتاجين إلى حساب لإتمام طلبك. اختاري مخاويرك وأتمّي الدفع مباشرة.',
	drawerAccountNote: 'لا تحتاجين إلى حساب لإتمام طلبك. اختاري مخاويرك وأتمّي الدفع مباشرة، أو',
	checkAvailability: 'تحقق من التوفر',
	searchInStore: 'البحث في المتجر',
	searchHeading: 'ابحثي عن مخورك المفضل',
	closeSearch: 'إغلاق البحث',
	searchHint: 'اكتبي اسم المخور أو نوع القماش ثم اضغطي Enter.',
	cookieSettings: 'إعدادات ملفات الارتباط',

	// Cookie banner
	cookiePrefsAria: 'خيارات ملفات الارتباط',
	cookieTitle: 'خصوصيتك تهمّنا',
	cookieText: 'نستخدم ملفات الارتباط لتشغيل المتجر، وبموافقتك لقياس الزيارات والإعلانات وتحسين تجربة التسوق.',
	cookieLegend: 'اختاري ما تسمحين به',
	cookieAnalytics: 'إحصاءات المتجر — قياس الزيارات',
	cookieMarketing: 'التسويق — قياس الإعلانات وتخصيصها',
	cookiePlatform: 'إحصاءات المنصة — تستخدم Hostinger إحصاءات لتحسين المتجر والدفع دون تحديد هويتك مباشرة',
	acceptAll: 'قبول الكل',
	rejectOptional: 'رفض الاختيارية',
	saveChoices: 'حفظ اختياراتي',
	customize: 'تخصيص',

	// Home page
	heroAria: 'عروض مخاوير العين',
	heroAltHeritage: 'مخاوير العين — أصالة تنسج الأناقة',
	heroAltPink: 'تشكيلة مخاوير العين على خلفية وردية',
	promoAltPerfumes: 'عطور مخاوير العين',
	promoAltCollection: 'تشكيلة مخاوير العين',
	promoPerfumeText: 'صنع بحب لتكون رائحتك مميزه',
	prevSlide: 'الشريحة السابقة',
	nextSlide: 'الشريحة التالية',
	slidesGroup: 'شرائح العرض',
	slide: 'الشريحة',
	shopByCategory: 'تسوق حسب الفئة',
	whyUsSub: 'نقدم لك تجربة تسوق استثنائية مع منتجات فاخرة وخدمة موثوقة.',
	curatedTitle: 'اختيارات تليق بكِ',
	curatedText: 'نختار لكم أجمل التصاميم والخامات بعناية، لتكون كل مخورة قطعة مميزة تكمّل أناقتكم.',
	smartTag: 'بذكاء',
	comingSoonTitle: 'التشكيلة قادمة قريبًا',
	comingSoonText: 'نعمل على إضافة أجمل المخاوير. تفضلي بزيارة المتجر قريبًا.',
	browseShop: 'تصفحي المتجر',
	retry: 'إعادة المحاولة',
	catalogErrorTitle: 'تعذّر تحميل التشكيلة الآن',
	catalogErrorText: 'يرجى إعادة المحاولة بعد قليل.',

	// Categories, collections and policies
	silkCollection: 'كولكشن الحرير',
	cottonCollection: 'كولكشن القطن',
	kidsCollection: 'كولكشن الأطفال',
	motherDaughter: 'كولكشن الأم وبنتها',
	signatureMakhaweer: 'المخاوير المميزة',
	perfumes: 'عطوري',
	aboutUs: 'من نحن',
	contactUs: 'اتصل بنا',
	termsTitle: 'الشروط والأحكام',
	privacyTitle: 'سياسة الخصوصية',
	shippingPolicyTitle: 'سياسة الشحن والتوصيل',
	returnsTitle: 'سياسة الاسترجاع والاستبدال',
	faqTitle: 'الأسئلة الشائعة',
	trustExclusiveTitle: 'تصاميم حصرية',
	trustExclusiveText: 'قطع فريدة لا تجدينها في أي مكان آخر.',
	trustShippingTitle: 'توصيل سريع',
	trustShippingText: 'نوصل إلى جميع مناطق البحرين والخليج.',
	trustSupportTitle: 'تواصل خاص',
	trustSupportText: 'اطلبي عبر واتساب واحصلي على رد سريع.',
	trustQualityTitle: 'جودة فاخرة',
	trustQualityText: 'أقمشة وتطريزات راقية تدوم طويلاً.',

	// Product page
	viewDetails: 'عرض التفاصيل',
	breadcrumbs: 'مسار التنقل',
	viewImage: 'عرض صورة المخور',
	unavailableNow: 'غير متاح حاليًا',
	unavailableTag: 'غير متوفر حاليًا',
	lowStock: 'متبقي {count} فقط',
	customFieldsNote: 'يُطلب {fields} في صفحة إتمام الطلب.',
	listSeparator: '، ',
	decreaseQty: 'تقليل الكمية',
	increaseQty: 'زيادة الكمية',
	niceChoice: 'اختيار جميل!',
	goToCartToCheckout: 'انتقلي إلى السلة لإتمام طلبك',
	share: 'مشاركة',
	linkCopied: 'تم نسخ رابط المخور',
	shareFailed: 'تعذّر مشاركة الرابط',
	careTitle: 'العناية بمخورك',
	careText: 'يُمنع الغسيل في الغسالة، يُكتفى بالغسيل اليدوي أو المغسلة.',
	shippingPaymentTitle: 'الشحن والدفع',
	shippingText: 'تظهر تكلفة التوصيل وطرق الدفع المتاحة في صفحة إتمام الطلب قبل التأكيد.',
	relatedProducts: 'منتجات مماثلة',

	// Reviews
	reviewsTitle: 'التقييمات',
	reviewPrompt: 'شاركي تجربتك مع المتسوقات',
	writeReview: 'أضيفي تقييمك',
	firstReview: 'كوني أول من يشارك رأيه في هذا المخور.',
	shopper: 'متسوقة',
	outOfFive: 'من 5',
	ratingOutOfFive: '{value} من 5',
	reviewsCount: 'تقييمات',
	reviewFor: 'تقييم',
	reviewDialogText: 'شاركي تجربتك. بريدك الإلكتروني لا يُعرض للزوار.',
	ratingLabel: 'التقييم',
	nameLabel: 'الاسم',
	emailLabel: 'البريد الإلكتروني',
	commentLabel: 'رأيك في المخور',
	submitting: 'جارٍ الإرسال…',
	submitReview: 'إرسال التقييم',
	reviewPending: 'شكرًا لكِ، يظهر تقييمك بعد مراجعته.',
	reviewAlready: 'تم إرسال تقييم لهذا المنتج من هذا البريد سابقًا.',
	reviewPublished: 'شكرًا لكِ، تم نشر تقييمك.',
	reviewFailed: 'تعذّر إرسال التقييم. يرجى المحاولة مجددًا.',

	// Shop / catalog
	allCategories: 'جميع الفئات',
	priceFilter: 'فلتر السعر',
	priceFrom: 'من',
	priceTo: 'إلى',
	minPrice: 'أقل سعر',
	maxPrice: 'أعلى سعر',
	lessThan: 'أقل من',
	pricesNote: 'الأسعار تُعرض بـ {currency} حتى {decimals} منازل عشرية',
	sortNewest: 'الأحدث',
	sortOldest: 'الأقدم',
	sortNameAsc: 'أبجدياً، أ-ي',
	sortNameDesc: 'أبجدياً، ي-أ',
	sortPriceAsc: 'السعر، من الأقل للأعلى',
	sortPriceDesc: 'السعر، من الأعلى للأقل',
	sortFeatured: 'المميزة أولاً',
	productsCount: 'منتجات',
	filtersShort: 'فلاتر',
	shopFilters: 'فلاتر المتجر',
	searchResultsFor: 'نتائج البحث عن «{query}»',
	clearSearch: 'مسح البحث',
	allMakhaweer: 'جميع المخاوير',
	noResults: 'لم يتم العثور على نتائج',
	noResultsText: 'حاولي تغيير الفلاتر أو البحث بكلمة أخرى، أو تصفّحي جميع المخاوير.',
	showAllProducts: 'عرض جميع المنتجات',

	// Cart and checkout result
	loadingCart: 'جارٍ تحميل السلة…',
	emptyCartTitle: 'سلتك تنتظر أول مخور',
	emptyCartText: 'اكتشفي التشكيلة واختاري ما يشبهك.',
	shopMakhaweer: 'تسوّقي المخاوير',
	decreaseItems: 'تقليل عدد القطع',
	increaseItems: 'زيادة عدد القطع',
	removeItem: 'إزالة',
	removeItemAria: 'إزالة {title}',
	itemsCount: 'عدد القطع',
	shippingAtCheckout: 'تُحسب تكلفة الشحن وأي رسوم إضافية في صفحة إتمام الطلب.',
	checkoutStartFailed: 'تعذّر بدء إتمام الطلب. يرجى المحاولة مجددًا.',
	shortage: '{title}: المتاح {count} فقط.',
	updateCartToAvailable: 'تحديث السلة حسب المتاح',
	resultThanksTitle: 'شكرًا لاختياركِ لنا',
	resultPendingTitle: 'اختياراتك ما زالت في السلة',
	resultThanksText: 'تم تأكيد طلبك بنجاح. ستصلك رسالة تأكيد بالبريد الإلكتروني قريبًا تتضمن تفاصيل الطلب والإيصال.',
	resultPendingText: 'لم يُخصم أي مبلغ. يمكنك العودة إلى السلة وإتمام طلبك عندما تكونين جاهزة.',
	backToShop: 'العودة إلى المتجر',
	backToCart: 'العودة إلى السلة',

	// Availability check
	customerService: 'خدمة الزبائن',
	availClose: 'إغلاق نافذة التحقق من التوفر',
	availAvailableTitle: 'التصميم متوفر الآن',
	availAvailableText: 'وجدنا هذا التصميم في تشكيلة مخاوير العين، وهو متوفر للطلب الآن.',
	availOutText:
		'التصميم موجود ضمن تشكيلتنا لكنه نفد من المخزون حاليًا. تواصلي معنا عبر واتساب لمعرفة موعد توفره أو لاقتراح تصميم مشابه.',
	availNotFoundTitle: 'لم نعثر على التصميم في تشكيلتنا',
	availNotFoundText:
		'قد يكون التصميم غير متوفر حاليًا أو أن الصورة غير واضحة. جرّبي صورة أوضح، أو أرسلي الصورة لنا عبر واتساب وسنساعدك في البحث.',
	availViewProduct: 'عرض المنتج والطلب',
	availSendImage: 'أرسلي الصورة عبر واتساب',
	availAskWhatsapp: 'استفسري عبر واتساب',
	availCheckAnother: 'تحقق من صورة أخرى',
	availTryAnother: 'تجربة صورة أخرى',
	availIntro:
		'ارفعي صورة القطعة التي أعجبتك، وسنطابق الصورة مع تشكيلة مخاوير العين ونخبرك مباشرة إن كانت متوفرة للطلب.',
	availProductImage: 'صورة المنتج',
	availPreviewAlt: 'معاينة صورة المنتج المرفوعة',
	availChangeImage: 'تغيير الصورة',
	availDropTitle: 'اضغطي لرفع صورة المنتج',
	availDropHint: 'أو اسحبي الصورة وأفلتيها هنا · PNG أو JPG أو WEBP · حتى 8 ميجابايت',
	availUploadAria: 'رفع صورة المنتج',
	availErrorText: 'تعذّر إكمال التحقق الآن. تأكدي من اتصالك بالإنترنت ثم حاولي مرة أخرى.',
	availChecking: 'جارٍ فحص الصورة والتوفر...',
	availNote:
		'نطابق صورة المنتج مع تشكيلة مخاوير العين ونتحقق من توفرها للطلب. لا تُحفظ صورتك لدى المتجر.',
	availFileType: 'يرجى اختيار صورة بصيغة PNG أو JPG أو WEBP.',
	availFileSize: 'حجم الصورة كبير جدًا. الحد الأقصى 8 ميجابايت.',
	availPickFirst: 'ارفعي صورة المنتج أولًا.',
	availWhatsappProduct: 'مرحبًا، أود الاستفسار عن توفر «{title}» في مخاوير العين.',
	availWhatsappGeneric: 'مرحبًا، أود الاستفسار عن توفر تصميم في مخاوير العين.',

	// Currency switcher
	changeCurrency: 'تغيير العملة',
	currencies: 'العملات',
};

export const DICTIONARIES: Record<Lang, Dict> = { ar: AR, en: EN };

export const translate = (lang: Lang, key: string, fallback?: string): string =>
	DICTIONARIES[lang][key] ?? fallback ?? key;

/** Fills `{name}` placeholders in a translated string (counts, product titles, …). */
export const fill = (template: string, values: Record<string, string | number>): string =>
	Object.entries(values).reduce(
		(text, [name, value]) => text.split(`{${name}}`).join(String(value)),
		template,
	);

type LanguageContextValue = {
	lang: Lang;
	dir: 'rtl' | 'ltr';
	setLang: (lang: Lang) => void;
	toggleLang: () => void;
	t: (key: string, fallback?: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
	// Server render is Arabic; the visitor's own language is applied on the client.
	const [lang, setLangState] = useState<Lang>('ar');

	useEffect(() => {
		const detected = detectLang();
		setLangState(detected);
		applyLangToDocument(detected);

		const sync = (event: StorageEvent) => {
			if (event.key === LANG_STORAGE_KEY && (event.newValue === 'ar' || event.newValue === 'en')) {
				setLangState(event.newValue);
				applyLangToDocument(event.newValue);
			}
		};

		window.addEventListener('storage', sync);

		return () => window.removeEventListener('storage', sync);
	}, []);

	const setLang = useCallback((next: Lang) => {
		setLangState(next);
		applyLangToDocument(next);

		try {
			window.localStorage.setItem(LANG_STORAGE_KEY, next);
		} catch {
			// Storage unavailable: the choice still applies for this visit.
		}
	}, []);

	const value = useMemo<LanguageContextValue>(
		() => ({
			lang,
			dir: lang === 'ar' ? 'rtl' : 'ltr',
			setLang,
			toggleLang: () => setLang(lang === 'ar' ? 'en' : 'ar'),
			t: (key, fallback) => translate(lang, key, fallback),
		}),
		[lang, setLang],
	);

	return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n(): LanguageContextValue {
	const context = useContext(LanguageContext);

	if (!context) {
		return {
			lang: 'ar',
			dir: 'rtl',
			setLang: () => undefined,
			toggleLang: () => undefined,
			t: (key, fallback) => translate('ar', key, fallback),
		};
	}

	return context;
}
