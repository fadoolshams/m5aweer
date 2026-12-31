import type { ProductListItem } from '@/api/ecommerce-api';
import { ProductCard } from '@/components/product-card';
import { useI18n } from '@/lib/i18n';

export function RelatedProducts({ products }: { products: ProductListItem[] }) {
	const { t } = useI18n();

	if (products.length === 0) return null;

	return (
		<section className="related-section">
			<div className="section-head">
				<h2>{t('relatedProducts', 'منتجات مماثلة')}</h2>
				<div className="rule" />
			</div>
			<div className="product-grid cols-4">
				{products.slice(0, 4).map(product => (
					<ProductCard key={product.id} product={product} />
				))}
			</div>
		</section>
	);
}
