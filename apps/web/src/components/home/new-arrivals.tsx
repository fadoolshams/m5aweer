import { Link } from 'react-router';
import { ArrowUpLeft } from 'lucide-react';
import type { ProductListItem } from '@/api/ecommerce-api';
import { ProductCard } from '@/components/product-card';
import { useI18n } from '@/lib/i18n';

export function NewArrivals({ products, error }: { products: ProductListItem[]; error: boolean }) {
	const { t } = useI18n();

	return (
		<section className="section" id="collection">
			<div className="wrap">
				<div className="section-head">
					<h2>{t('newArrivals', 'أحدث المنتجات')}</h2>
					<div className="rule" />
				</div>

				{error ? (
					<div className="empty-state">
						<h3>{t('catalogErrorTitle', 'تعذّر تحميل التشكيلة الآن')}</h3>
						<p>{t('catalogErrorText', 'يرجى إعادة المحاولة بعد قليل.')}</p>
						<Link className="button dark" to="/shop">
							{t('retry', 'إعادة المحاولة')}
						</Link>
					</div>
				) : products.length === 0 ? (
					<div className="empty-state">
						<h3>{t('comingSoonTitle', 'التشكيلة قادمة قريبًا')}</h3>
						<p>{t('comingSoonText', 'نعمل على إضافة أجمل المخاوير. تفضلي بزيارة المتجر قريبًا.')}</p>
						<Link className="button dark" to="/shop">
							{t('browseShop', 'تصفحي المتجر')}
						</Link>
					</div>
				) : (
					<div className="product-grid cols-3">
						{products.slice(0, 6).map(product => (
							<ProductCard key={product.id} product={product} />
						))}
					</div>
				)}

				<div className="view-more-row">
					<Link to="/shop" className="view-more">
						{t('viewAll', 'عرض المزيد')}
						<ArrowUpLeft size={16} />
					</Link>
				</div>
			</div>
		</section>
	);
}
