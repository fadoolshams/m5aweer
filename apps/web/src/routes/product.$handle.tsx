import type { Route } from './+types/product.$handle';
import { getProductByHandle, getProducts, EcommerceApiError, toPriceUnits } from '@/api/ecommerce-api';
import { applyAdminProductMeta, applyStockAvailability } from '@/lib/product-meta.server';
import { seo, absoluteUrl, siteOriginFrom } from '@/lib/seo';
import { ProductDetail } from '@/components/product/product-detail';
import { ProductReviews } from '@/components/product/product-reviews';
import { RelatedProducts } from '@/components/product/related-products';

export async function loader({ params }: Route.LoaderArgs) {
	try {
		const fetched = await getProductByHandle(params.handle);
		const visible = await applyStockAvailability(applyAdminProductMeta([fetched]));
		if (!visible.length) throw new Response('المخور غير موجود', { status: 404 });
		const product = visible[0] ?? fetched;
		const related = [...product.related_products]
			.filter(entry => entry.related_type === 'category')
			.sort((a, b) => a.position - b.position)[0];
		const { products } = related
			? await getProducts({
					exclude_types: 'subscription',
					limit: 5,
					...(related.related_id === 'all-products' ? {} : { collection_ids: related.related_id }),
				})
			: { products: [] };

		return { product, related: (await applyStockAvailability(applyAdminProductMeta(products))).filter(item => item.id !== product.id).slice(0, 4) };
	} catch (error) {
		if (error instanceof EcommerceApiError && error.status === 404) {
			throw new Response('المخور غير موجود', { status: 404 });
		}

		throw error;
	}
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	if (!loaderData) {
		return seo({ matches, location }, {
			title: 'المخور غير موجود',
			description: 'هذا المخور غير متاح حاليًا.',
			noindex: true,
		});
	}

	const product = loaderData.product;

	return seo({ matches, location }, {
		title: product.seo.title,
		description: product.seo.description,
		image: product.seo.image,
		noindex: product.seo.noindex,
		jsonLd: {
			'@context': 'https://schema.org',
			'@type': 'Product',
			name: product.title,
			description: product.seo.description,
			...(product.image ? { image: product.image } : {}),
			offers: {
				'@type': 'Offer',
				url: absoluteUrl(siteOriginFrom(matches), location.pathname),
				price: toPriceUnits(product.price_in_cents, product.currency_info),
				priceCurrency: product.currency.toUpperCase(),
				availability: product.purchasable ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
			},
		},
	});
}

export default function ProductPage({ loaderData }: Route.ComponentProps) {
	return (
		<main>
			<ProductDetail key={loaderData.product.id} product={loaderData.product} />
			<ProductReviews key={`reviews-${loaderData.product.id}`} product={loaderData.product} />
			<RelatedProducts products={loaderData.related} />
		</main>
	);
}
