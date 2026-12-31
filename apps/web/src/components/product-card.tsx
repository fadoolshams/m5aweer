import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowUpLeft, Check, Eye, ShoppingBag, Sparkles } from 'lucide-react';
import type { ProductListItem } from '@/api/ecommerce-api';
import { useCart, cartLineFromVariant } from '@/hooks/use-ecommerce-cart';
import { useCurrency } from '@/hooks/use-currency';
import { fill, useI18n } from '@/lib/i18n';

export function ProductCard({ product }: { product: ProductListItem }) {
	const cart = useCart();
	const { t } = useI18n();
	const { format } = useCurrency();
	const [added, setAdded] = useState(false);

	const images = [...product.images].sort((a, b) => a.order - b.order).map(image => image.url).filter(Boolean);
	const primaryImage = images[0] || product.image;
	const secondaryImage = images[1];
	const badge = product.ribbon_text || t('featured', 'مميز');
	const isBooking = product.type.value === 'booking';
	const variant = product.variants[0];
	const soldOut = product.soldOut === true;
	const canQuickAdd = Boolean(
		!soldOut
		&& product.purchasable
		&& !isBooking
		&& product.options.length === 0
		&& product.variants.length === 1
		&& variant
		&& !variant.donation
		&& (!variant.manage_inventory || (variant.inventory_quantity ?? 0) > 0),
	);

	const href = `/product/${product.url_handle}`;

	const quickAdd = () => {
		if (!canQuickAdd || !variant) return;
		cart.addLine(cartLineFromVariant({ product, variant, quantity: 1 }));
		setAdded(true);
	};

	return (
		<article className="product-card">
			<Link to={href} className="product-media" aria-label={fill(t('viewDetailsAria', 'عرض التفاصيل: {title}'), { title: product.title })}>
				<span className="frame">
					{primaryImage && (
						<img
							src={primaryImage}
							alt={product.title}
							width={600}
							height={600}
							loading="lazy"
							className={secondaryImage ? 'primary' : 'primary no-secondary'}
						/>
					)}
					{secondaryImage && (
						<img src={secondaryImage} alt="" width={600} height={600} loading="lazy" className="secondary" aria-hidden />
					)}
					{soldOut && (
						<span className="sold-out-overlay">
							<span>{t('soldOut', 'نفدت الكمية')}</span>
						</span>
					)}
					<span className="product-badge">
						<Sparkles size={10} strokeWidth={2} />
						{badge}
					</span>
				</span>
			</Link>

			{canQuickAdd ? (
				<button
					type="button"
					className="quick-add"
					aria-label={added ? fill(t('addedToCartAria', 'تمت إضافة {title} إلى السلة'), { title: product.title }) : fill(t('addToCartAria', 'أضف إلى السلة: {title}'), { title: product.title })}
					onClick={quickAdd}
				>
					{added ? <Check size={15} /> : <ShoppingBag size={14} strokeWidth={1.6} />}
				</button>
			) : (
				<Link to={href} className="quick-add" aria-label={soldOut ? fill(t('soldOutAria', 'نفدت الكمية: {title}'), { title: product.title }) : fill(t('viewDetailsAria', 'عرض التفاصيل: {title}'), { title: product.title })}>
					{soldOut ? <Eye size={16} strokeWidth={1.6} /> : <ArrowUpLeft size={15} strokeWidth={1.6} />}
				</Link>
			)}

			<div className="product-card-info">
				<Link to={href} className="block">
					<h3 className="product-title">{product.title}</h3>
				</Link>
				<div className="product-price" dir="ltr">
					<span>{format(product.price_in_cents, product.currency_info) || product.price_formatted}</span>
				</div>
			</div>
		</article>
	);
}
