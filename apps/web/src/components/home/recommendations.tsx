import type { ProductListItem } from '@/api/ecommerce-api';
import { ProductCard } from '@/components/product-card';
import { useI18n } from '@/lib/i18n';

export function Recommendations({ products }: { products: ProductListItem[] }) {
	const { t } = useI18n();

	if (products.length === 0) return null;

	return (
		<section className="section">
			<div className="wrap">
				<div className="section-head">
					<span className="section-tag">{t('smartTag', 'بذكاء')}</span>
					<h2>{t('recommended', 'المنتجات الموصى بها')}</h2>
					<div className="rule" />
				</div>
				<div className="product-grid">
					{products.slice(0, 4).map(product => (
						<ProductCard key={product.id} product={product} />
					))}
				</div>
			</div>
		</section>
	);
}
