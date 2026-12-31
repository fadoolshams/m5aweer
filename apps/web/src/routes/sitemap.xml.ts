import type { Route } from './+types/sitemap.xml';
import { siteOrigin } from '@/lib/site-origin.server';
import { getProducts } from '@/api/ecommerce-api';
import { readAdminData } from '@/lib/admin-data.server';
import { aiReadinessEnabled, publishedAt } from 'virtual:horizons-ai-readiness';
import { policies } from '@/data/policies';

type SitemapEntry = {
	path: string;
	lastmod?: string;
};

const STATIC_PATHS = ['/', '/shop', ...policies.map(policy => `/p/${encodeURIComponent(policy.slug)}`)];

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function toLoc(origin: string, path: string): string {
	return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

// The publish time stands in for entries without a date of their own.
// Only with AI readiness on; otherwise such entries keep no lastmod.
const DEPLOYED_AT = aiReadinessEnabled ? publishedAt : undefined;

function serializeSitemap(origin: string, entries: SitemapEntry[]): string {
	const urls = entries
		.map(entry => {
			const loc = escapeXml(toLoc(origin, entry.path));
			const date = entry.lastmod || DEPLOYED_AT;
			const lastmod = date ? `\n\t\t<lastmod>${escapeXml(date)}</lastmod>` : '';

			return `\t<url>\n\t\t<loc>${loc}</loc>${lastmod}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * Public dynamic URLs (blog posts, PDPs, articles).
 * Return `{ path, lastmod }` in the same change that adds a collection.
 * Return `[]` only while the site has no public records; clear those URLs
 * again in the same change that removes the collection.
 */
async function getDynamicEntries(): Promise<SitemapEntry[]> {
 const entries = new Map<string, SitemapEntry>();
 let offset = 0;
 for (;;) {
  const { products, count } = await getProducts({ offset, limit: 2000, exclude_types: 'subscription' });
  const meta = readAdminData().productMeta ?? {};
  for (const product of products) {
   if ((meta as Record<string, { draft?: boolean }>)[product.id]?.draft === true) continue;
   entries.set(product.id, { path: `/product/${product.url_handle}`, lastmod: product.updated_at || undefined });
  }
  offset += products.length;
  if (offset >= count || !products.length) break;
 }
 return [...entries.values()];
}

export async function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);
	const entries: SitemapEntry[] = [
		...STATIC_PATHS.map(path => ({ path })),
		...(await getDynamicEntries()),
	];

	return new Response(serializeSitemap(origin, entries), {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
