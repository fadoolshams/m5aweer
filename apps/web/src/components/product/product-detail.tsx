import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
	Check,
	ChevronRight,
	Minus,
	Plus,
	Share2,
	ShoppingBag,
} from 'lucide-react';
import { type Product, EcommerceTrackingEvent, trackEcommerceEvent } from '@/api/ecommerce-api';
import { useProductOptions } from '@/hooks/use-product-options';
import { useCart, cartLineFromVariant } from '@/hooks/use-ecommerce-cart';
import { openCartDrawer } from '@/components/cart/cart-drawer';
import { useCurrency } from '@/hooks/use-currency';
import { fill, useI18n } from '@/lib/i18n';

export function ProductDetail({ product }: { product: Product }) {
	const picker = useProductOptions(product);
	const cart = useCart();
	const { t } = useI18n();
	const { format } = useCurrency();
	const [quantity, setQuantity] = useState(1);
	const [added, setAdded] = useState(false);
	const [shareMessage, setShareMessage] = useState('');
	const [notifyEmail, setNotifyEmail] = useState('');
	const [notifyState, setNotifyState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

	const sortedImages = [...product.images]
		.sort((a, b) => a.order - b.order)
		.map(image => image.url)
		.filter(Boolean);
	const gallery = sortedImages.length > 0 ? sortedImages : product.image ? [product.image] : [];
	const [activeImage, setActiveImage] = useState(gallery[0] ?? '');

	const variant = picker.variant;

	useEffect(() => {
		if (variant) {
			trackEcommerceEvent({
				event: EcommerceTrackingEvent.ViewItem,
				items: [{ product, variant, quantity: 1 }],
			});
		}
	}, [product, variant]);

	const isTracked = Boolean(variant?.manage_inventory && variant.inventory_quantity != null);
	const stockCount = variant?.inventory_quantity ?? 0;
	const isOutOfStock = !product.purchasable || (isTracked && stockCount <= 0);
	const isLowStock = !isOutOfStock && isTracked && stockCount <= 5;

	async function submitStockNotify() {
		const email = notifyEmail.trim();
		if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			setNotifyState('error');
			return;
		}
		setNotifyState('sending');
		try {
			const response = await fetch('/api/stock-notify', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					productId: product.id,
					productTitle: product.title,
					handle: product.url_handle,
					image: product.image ?? gallery[0] ?? '',
					email,
				}),
			});
			setNotifyState(response.ok ? 'done' : 'error');
		} catch {
			setNotifyState('error');
		}
	}

	function addToCart() {
		if (!variant || !picker.canAddToCart || !product.purchasable) return;

		cart.addLine(cartLineFromVariant({ product, variant, quantity }));
		openCartDrawer();
		setAdded(true);
	}

	async function shareProduct() {
		const shareData = { title: product.title, text: product.seo.description, url: window.location.href };

		try {
			if (navigator.share) {
				await navigator.share(shareData);
				return;
			}

			await navigator.clipboard.writeText(window.location.href);
			setShareMessage(t('linkCopied', 'تم نسخ رابط المخور'));
		} catch {
			setShareMessage(t('shareFailed', 'تعذّر مشاركة الرابط'));
		}
	}

	const mainPrice = variant
		? format(variant.sale_price_in_cents ?? variant.price_in_cents, variant.currency_info)
		: format(product.price_in_cents, product.currency_info) || product.price_formatted;
	const originalPrice = variant?.sale_price_in_cents
		? format(variant.price_in_cents, variant.currency_info)
		: '';

	return (
		<div className="product-page">
			<nav className="breadcrumbs" aria-label={t('breadcrumbs', 'مسار التنقل')}>
				<ol>
					<li>
						<Link to="/">{t('home', 'الرئيسية')}</Link>
						<ChevronRight size={13} strokeWidth={1.5} />
					</li>
					<li>
						<Link to="/shop">{t('shop', 'المتجر')}</Link>
						<ChevronRight size={13} strokeWidth={1.5} />
					</li>
					<li>
						<span aria-current="page">{product.title}</span>
					</li>
				</ol>
			</nav>

			<section className="product-layout">
				<div className="product-gallery">
					<div className="product-main-image">
						{activeImage && (
							<img src={activeImage} alt={product.title} width={900} height={1125} fetchPriority="high" />
						)}
						{isOutOfStock && (
							<span className="sold-out-overlay">
								<span>{t('soldOut', 'نفدت الكمية')}</span>
							</span>
						)}
					</div>
					{gallery.length > 1 && (
						<div className="thumbs">
							{gallery.map(image => (
								<button
									key={image}
									type="button"
									aria-label={t('viewImage', 'عرض صورة المخور')}
									aria-pressed={activeImage === image}
									onClick={() => setActiveImage(image)}
								>
									<img src={image} alt={product.title} width={80} height={100} loading="lazy" />
								</button>
							))}
						</div>
					)}
				</div>

				<div className="product-info">
					<h1>{product.title}</h1>

					<div className="detail-price">
						<span dir="ltr">{mainPrice}</span>
						{originalPrice && <del dir="ltr">{originalPrice}</del>}
					</div>

					<div className="stock-row">
						{isOutOfStock ? (
							<span className="stock-out">{t('unavailableNow', 'غير متاح حاليًا')}</span>
						) : (
							<>
								<span className="stock-in">{t('inStock', 'متوفر في المخزون')}</span>
								{isLowStock && (
									<span className="stock-low">{fill(t('lowStock', 'متبقي {count} فقط'), { count: stockCount })}</span>
								)}
							</>
						)}
					</div>

					<div className="product-desc" dangerouslySetInnerHTML={{ __html: product.description }} />

					{product.options.map(option => (
						<fieldset className="option-group" key={option.id}>
							<legend>{option.title}</legend>
							{[...new Set(option.values.map(value => value.value))].map(value => (
								<button
									key={value}
									type="button"
									className="option-btn"
									aria-pressed={picker.selection[option.id] === value}
									disabled={!picker.isValueAvailable(option.id, value)}
									onClick={() => {
										picker.select(option.id, value);
										setQuantity(1);
										setAdded(false);
									}}
								>
									{value}
								</button>
							))}
						</fieldset>
					))}

					{product.custom_fields.length > 0 && (
						<p className="custom-note">
							{fill(t('customFieldsNote', 'يُطلب {fields} في صفحة إتمام الطلب.'), {
								fields: product.custom_fields.map(field => field.title).join(t('listSeparator', '، ')),
							})}
						</p>
					)}

					<div className="divider" />

					<div className="buy-row">
						<div className="qty-box">
							<button
								type="button"
								aria-label={t('decreaseQty', 'تقليل الكمية')}
								disabled={quantity <= 1}
								onClick={() => setQuantity(current => current - 1)}
							>
								<Minus size={16} />
							</button>
							<span>{quantity}</span>
							<button
								type="button"
								aria-label={t('increaseQty', 'زيادة الكمية')}
								disabled={picker.maxQuantity !== null && quantity >= picker.maxQuantity}
								onClick={() => setQuantity(current => current + 1)}
							>
								<Plus size={16} />
							</button>
						</div>
						<button
							type="button"
							className="add-btn"
							disabled={isOutOfStock || !picker.canAddToCart}
							onClick={addToCart}
						>
							{added ? <Check size={18} /> : <ShoppingBag size={18} />}
							{added
								? t('addedToCart', 'تمت الإضافة إلى السلة')
								: isOutOfStock || !picker.canAddToCart
									? t('unavailableNow', 'غير متاح حاليًا')
									: t('addToCart', 'أضف إلى السلة')}
							</button>
						</div>

					{added && (
						<p role="status" className="added-message">
							{t('niceChoice', 'اختيار جميل!')}{' '}
							<Link to="/cart">{t('goToCartToCheckout', 'انتقلي إلى السلة لإتمام طلبك')}</Link>
						</p>
					)}

					{isOutOfStock ? (
						<div className="stock-notify">
							{notifyState === 'done' ? (
								<p role="status" className="stock-notify-done">
									<Check size={16} /> تم تسجيلك ✓ سنرسل لك رسالة على الإيميل عند توفر المنتج.
								</p>
							) : (
								<form
									className="stock-notify-form"
									onSubmit={event => {
										event.preventDefault();
										void submitStockNotify();
									}}
								>
									<b>هل تريد إعلامك عند التوفر؟</b>
									<p>أدخل بريدك الإلكتروني ونرسل لك رسالة أول ما يرجع المنتج متوفر.</p>
									<div className="stock-notify-row">
										<input
											type="email"
											required
											dir="ltr"
											placeholder="example@email.com"
											aria-label="البريد الإلكتروني"
											value={notifyEmail}
											onChange={event => setNotifyEmail(event.target.value)}
										/>
										<button type="submit" disabled={notifyState === 'sending'}>
											{notifyState === 'sending' ? 'جارٍ التسجيل…' : 'أعلمني عند التوفر'}
										</button>
									</div>
									{notifyState === 'error' && <small>تعذّر التسجيل — تأكد من البريد وجرّب مرة ثانية.</small>}
								</form>
							)}
						</div>
					) : null}

					<div className="share-row">
						<button type="button" className="share-btn" onClick={shareProduct}>
							<Share2 size={15} strokeWidth={1.6} />
							<span>{t('share', 'مشاركة')}</span>
						</button>
						{shareMessage && (
							<span role="status" style={{ fontSize: 12, color: 'var(--muted)', marginInlineStart: 10 }}>
								{shareMessage}
							</span>
						)}
					</div>

					{product.collections.length > 0 && (
						<div className="product-cats">
							<span className="cats-label">{t('categories', 'فئات')}</span>
							{product.collections.map(collection => (
								<Link
									key={collection.collection_id}
									to={`/shop?category=${encodeURIComponent(collection.collection_id)}`}
									className="cat-tag"
								>
									{collection.collection_id}
								</Link>
							))}
						</div>
					)}

					<div className="detail-accordions">
						{[...product.additional_info]
							.sort((a, b) => a.order - b.order)
							.map(info => (
								<details key={info.id}>
									<summary>{info.title}</summary>
									<div dangerouslySetInnerHTML={{ __html: info.description }} />
								</details>
							))}
						<details>
							<summary>{t('careTitle', 'العناية بمخورك')}</summary>
							<p>{t('careText', 'يُمنع الغسيل في الغسالة، يُكتفى بالغسيل اليدوي أو المغسلة.')}</p>
						</details>
						<details>
							<summary>{t('shippingPaymentTitle', 'الشحن والدفع')}</summary>
							<p>{t('shippingText', 'تظهر تكلفة التوصيل وطرق الدفع المتاحة في صفحة إتمام الطلب قبل التأكيد.')}</p>
						</details>
					</div>
				</div>
			</section>
		</div>
	);
}
