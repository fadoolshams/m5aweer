import { useEffect } from 'react';
import { Link } from 'react-router';
import { Minus, Plus, Trash2, ShoppingBag, ArrowUpLeft } from 'lucide-react';
import { useCart, cartLineKey } from '@/hooks/use-ecommerce-cart';
import { useEcommerceCheckout } from '@/hooks/use-ecommerce-checkout';
import { trackEcommerceEvent, EcommerceTrackingEvent } from '@/api/ecommerce-api';
import { useCurrency } from '@/hooks/use-currency';
import { fill, useI18n } from '@/lib/i18n';

export function CartContent() {
	const cart = useCart();
	const checkout = useEcommerceCheckout();
	const { format } = useCurrency();
	const { t } = useI18n();

	useEffect(() => {
		if (!cart.isLoading) {
			trackEcommerceEvent({
				event: EcommerceTrackingEvent.ViewCart,
				items: cart.lines.map(line => ({
					product: { id: line.productId, title: line.title },
					variant: { id: line.variantId, price_in_cents: line.priceInCents, currency_info: line.currencyInfo },
					quantity: line.quantity,
				})),
			});
		}
	}, [cart.isLoading, cart.lines]);

	return (
		<section className="cart-section">
			<div className="cart-title">
				<h1>{t('cart', 'سلة التسوق')}</h1>
				<div className="rule" />
			</div>

			{cart.isLoading ? (
				<p role="status" style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
					{t('loadingCart', 'جارٍ تحميل السلة…')}
				</p>
			) : cart.lines.length === 0 ? (
				<div className="empty-state">
					<ShoppingBag size={38} strokeWidth={1.2} />
					<h2>{t('emptyCartTitle', 'سلتك تنتظر أول مخور')}</h2>
					<p>{t('emptyCartText', 'اكتشفي التشكيلة واختاري ما يشبهك.')}</p>
					<Link className="button dark" to="/shop">
						{t('shopMakhaweer', 'تسوّقي المخاوير')}
						<ArrowUpLeft size={18} />
					</Link>
				</div>
			) : (
				<div className="cart-grid">
					<div className="cart-lines">
						{cart.lines.map(line => (
							<article className="cart-line" key={cartLineKey(line)}>
								{line.image && <img src={line.image} alt={line.title} width={120} height={150} />}
								<div className="cart-line-info">
									<h2>{line.title}</h2>
									{line.variantTitle && <p className="line-variant">{line.variantTitle}</p>}
									<p className="line-price" dir="ltr">
										{format(line.priceInCents, line.currencyInfo)}
									</p>
									<div className="quantity-control">
										<button
											type="button"
											aria-label={t('decreaseItems', 'تقليل عدد القطع')}
											onClick={() => cart.setQuantity(cartLineKey(line), line.quantity - 1)}
										>
											<Minus size={15} />
										</button>
										<span>{line.quantity}</span>
										<button
											type="button"
											aria-label={t('increaseItems', 'زيادة عدد القطع')}
											onClick={() => cart.setQuantity(cartLineKey(line), line.quantity + 1)}
										>
											<Plus size={15} />
										</button>
									</div>
								</div>
								<button
									type="button"
									className="remove-line"
									aria-label={fill(t('removeItemAria', 'إزالة {title}'), { title: line.title })}
									onClick={() => cart.removeLine(cartLineKey(line))}
								>
									<Trash2 size={17} />
								</button>
							</article>
						))}
					</div>

					<aside className="order-summary">
						<h2>{t('orderSummary', 'ملخص الطلب')}</h2>
						<div className="order-row">
							<span>{t('itemsCount', 'عدد القطع')}</span>
							<span>{cart.itemCount}</span>
						</div>
						<div className="order-row total">
							<span>{t('total', 'المجموع')}</span>
							<b dir="ltr">{format(cart.totalInCents, cart.currencyInfo)}</b>
						</div>
						<p>{t('shippingAtCheckout', 'تُحسب تكلفة الشحن وأي رسوم إضافية في صفحة إتمام الطلب.')}</p>
						<button
							type="button"
							className="add-btn"
							onClick={() => {
								window.location.href = '/checkout-pay';
							}}
						>
							{t('checkout', 'إتمام الطلب')}
							<ArrowUpLeft size={18} />
						</button>

						{Boolean(checkout.error) && (
							<p role="alert">{t('checkoutStartFailed', 'تعذّر بدء إتمام الطلب. يرجى المحاولة مجددًا.')}</p>
						)}
						{checkout.shortages.length > 0 && (
							<div role="alert">
								{checkout.shortages.map(shortage => (
									<p key={shortage.line.variantId}>
										{fill(t('shortage', '{title}: المتاح {count} فقط.'), { title: shortage.line.title, count: shortage.available })}
									</p>
								))}
								<button type="button" className="underlined-link" onClick={checkout.applyAvailableStock}>
									{t('updateCartToAvailable', 'تحديث السلة حسب المتاح')}
								</button>
							</div>
						)}

						<Link to="/shop" className="underlined-link">
							{t('continueShopping', 'متابعة التسوق')}
						</Link>
					</aside>
				</div>
			)}
		</section>
	);
}
