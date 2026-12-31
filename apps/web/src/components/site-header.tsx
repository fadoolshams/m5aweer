import { useState } from 'react';
import { Form, Link } from 'react-router';
import { ChevronDown, Menu, ScanSearch, Search, ShoppingBag, User, X } from 'lucide-react';
import { AvailabilityDialog } from '@/components/availability/availability-dialog';
import { useCart } from '@/hooks/use-ecommerce-cart';
import { useDisclosure } from '@/hooks/use-disclosure';
import { useCurrency } from '@/hooks/use-currency';
import { CURRENCIES, isCurrencyCode } from '@/lib/currency';
import { useI18n } from '@/lib/i18n';
import { drawerMenu, logoImage } from '@/constants/brand';

export function SiteHeader() {
	const cart = useCart();
	const { currency, setCurrency } = useCurrency();
	const { t, toggleLang } = useI18n();
	const menu = useDisclosure({ lockScroll: true });
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	const [isAccountOpen, setIsAccountOpen] = useState(false);
	const [isAccountNoteOpen, setIsAccountNoteOpen] = useState(false);
	const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);

	const closePanels = () => {
		menu.close();
		setIsSearchOpen(false);
		setIsAccountOpen(false);
		setIsAccountNoteOpen(false);
	};

	const openAvailability = () => {
		setIsAvailabilityOpen(true);
	};

	return (
		<>
			<div className="announcement">{t('announcement', 'مرحباً بِكم في مخاوير العين 🤍')}</div>
			<header className="site-header">
				<div className="wrap-wide header-inner">
					<div className="header-side">
						<button
							type="button"
							className="icon-btn menu-trigger"
							aria-label={t('openMenu', 'فتح القائمة')}
							{...menu.triggerProps}
						>
							<Menu size={22} strokeWidth={1.5} />
						</button>
					</div>

					<Link to="/" className="header-logo" aria-label={t('homeAria', 'مخـــاوير العيـن — الرئيسية')} onClick={closePanels}>
						<img src={logoImage} alt={t('brandName', 'مخـــاوير العيـن')} width={128} height={44} />
					</Link>

					<div className="header-side end">
						<div className="header-meta">
							<button
								type="button"
								className="meta-btn"
								onClick={toggleLang}
								aria-label={t('languageToggleAria', 'اللغة: العربية')}
							>
								<span>{t('languageShort', 'عربي')}</span>
								<ChevronDown size={10} />
							</button>
							<label className="meta-btn" aria-label={t('currency', 'العملة')}>
								<select
									className="currency-select"
									dir="ltr"
									value={currency.code}
									onChange={event => {
										const next = event.target.value;
										if (isCurrencyCode(next)) setCurrency(next);
									}}
								>
									{CURRENCIES.map(option => (
										<option key={option.code} value={option.code}>
											{option.code}
										</option>
									))}
								</select>
								<ChevronDown size={10} />
							</label>
						</div>

						<button
							type="button"
							className="icon-btn availability-btn"
							aria-label={t('availability', 'تحقق من توفر المنتج')}
							aria-expanded={isAvailabilityOpen}
							onClick={() => {
								setIsSearchOpen(false);
								setIsAccountOpen(false);
								openAvailability();
							}}
						>
							<ScanSearch size={19} strokeWidth={1.5} />
							<span className="availability-btn-label">{t('checkAvailability', 'تحقق من التوفر')}</span>
						</button>

						<div className="account-wrap">
							<button
								type="button"
								className="icon-btn"
								aria-label={t('account', 'الحساب')}
								aria-expanded={isAccountOpen}
								onClick={() => setIsAccountOpen(open => !open)}
							>
								<User size={19} strokeWidth={1.5} />
							</button>
							{isAccountOpen && (
								<div className="account-pop" role="dialog" aria-label={t('account', 'الحساب')}>
									{t('accountNote', 'لا تحتاجين إلى حساب لإتمام طلبك. اختاري مخاويرك وأتمّي الدفع مباشرة.')}
									<br />
									<Link to="/cart" onClick={closePanels}>
										{t('viewCart', 'عرض سلة التسوق')}
									</Link>
								</div>
							)}
						</div>

						<Link to="/cart" className="icon-btn cart-btn" aria-label={t('cart', 'سلة التسوق')} onClick={closePanels}>
							<ShoppingBag size={19} strokeWidth={1.5} />
							{!cart.isLoading && cart.itemCount > 0 && (
								<span className="cart-badge">{cart.itemCount}</span>
							)}
						</Link>
					</div>
				</div>
			</header>

			{menu.isOpen && (
				<>
					<div className="overlay" onClick={menu.close} aria-hidden />
					<aside className="menu-drawer" role="dialog" aria-modal="true" aria-label={t('navMenu', 'قائمة التنقل')} {...menu.panelProps}>
						<div className="drawer-head">
							<Link to="/" onClick={closePanels} aria-label={t('homeAria', 'مخـــاوير العيـن — الرئيسية')}>
								<img src={logoImage} alt={t('brandName', 'مخـــاوير العيـن')} width={120} height={44} />
							</Link>
							<button type="button" className="icon-btn" aria-label={t('closeMenu', 'إغلاق القائمة')} onClick={menu.close}>
								<X size={20} strokeWidth={1.5} />
							</button>
						</div>

						<div className="drawer-scroll">
							<ul className="drawer-nav">
								{drawerMenu.map(item => (
									<li key={item.label} className="drawer-item">
										{item.to ? (
											<Link to={item.to} className="drawer-link" onClick={closePanels}>
												{t(item.labelKey, item.label)}
											</Link>
										) : (
											<a
												href={item.href}
												target="_blank"
												rel="noopener noreferrer"
												className="drawer-link"
												onClick={closePanels}
											>
												{t(item.labelKey, item.label)}
											</a>
										)}
										<span className="drawer-divider" aria-hidden />
									</li>
								))}
							</ul>

							<div className="drawer-prefs">
								<p className="drawer-prefs-title">{t('preferences', 'التفضيلات')}</p>
								<div className="drawer-prefs-list">
									<div
										className="drawer-pref-row drawer-pref-button"
										role="button"
										tabIndex={0}
										onClick={toggleLang}
										onKeyDown={event => {
											if (event.key === 'Enter' || event.key === ' ') {
												event.preventDefault();
												toggleLang();
											}
										}}
										aria-label={t('languageToggleAria', 'اللغة: العربية')}
									>
										<span>{t('language', 'اللغة')}</span>
										<span className="drawer-pref-value">
											{t('languageShort', 'عربي')}
										</span>
									</div>
									<div className="drawer-pref-row">
										<span>{t('currency', 'العملة')}</span>
										<select
											className="drawer-currency-select"
											aria-label={t('currency', 'العملة')}
											value={currency.code}
											onChange={event => {
												const next = event.target.value;
												if (isCurrencyCode(next)) setCurrency(next);
											}}
										>
											{CURRENCIES.map(option => (
												<option key={option.code} value={option.code}>
													{option.name}
												</option>
											))}
										</select>
									</div>
								</div>
							</div>
						</div>

						<div className="drawer-account">
							<button
								type="button"
								className="drawer-signin"
								aria-expanded={isAccountNoteOpen}
								onClick={() => setIsAccountNoteOpen(open => !open)}
							>
								<User size={18} strokeWidth={1.75} />
								{t('signIn', 'تسجيل الدخول')}
							</button>
							{isAccountNoteOpen && (
								<p className="drawer-account-note">
									{t('drawerAccountNote', 'لا تحتاجين إلى حساب لإتمام طلبك. اختاري مخاويرك وأتمّي الدفع مباشرة، أو')}{' '}
									<Link to="/cart" onClick={closePanels}>
										{t('viewCart', 'عرض سلة التسوق')}
									</Link>
									.
								</p>
							)}
						</div>

						<div className="drawer-copy">
							<p>{t('rightsNotice', '© 2026 مخاوير العين — جميع الحقوق محفوظة.')}</p>
						</div>
					</aside>
				</>
			)}

			{isSearchOpen && (
				<div
					className="search-panel"
					role="dialog"
					aria-modal="true"
					aria-label={t('searchInStore', 'البحث في المتجر')}
					onMouseDown={event => {
						if (event.target === event.currentTarget) setIsSearchOpen(false);
					}}
				>
					<div className="search-box">
						<div className="search-box-head">
							<span>{t('searchHeading', 'ابحثي عن مخورك المفضل')}</span>
							<button type="button" className="icon-btn" aria-label={t('closeSearch', 'إغلاق البحث')} onClick={() => setIsSearchOpen(false)}>
								<X size={20} strokeWidth={1.5} />
							</button>
						</div>
						<Form method="get" action="/shop" className="search-form" onSubmit={() => setIsSearchOpen(false)}>
							<Search size={19} strokeWidth={1.5} />
							<input
								type="search"
								name="q"
								placeholder={t('searchProducts', 'البحث عن المنتجات')}
								aria-label={t('searchProducts', 'البحث عن المنتجات')}
								autoFocus
							/>
							<button type="submit" aria-label={t('search', 'بحث')}>
								<Search size={19} strokeWidth={1.5} />
							</button>
						</Form>
						<p className="search-hint">{t('searchHint', 'اكتبي اسم المخور أو نوع القماش ثم اضغطي Enter.')}</p>
					</div>
				</div>
			)}

			<AvailabilityDialog open={isAvailabilityOpen} onClose={() => setIsAvailabilityOpen(false)} />
		</>
	);
}
