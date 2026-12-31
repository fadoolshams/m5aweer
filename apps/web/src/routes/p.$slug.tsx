import type { Route } from './+types/p.$slug';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { getPolicy, localizePolicy } from '@/data/policies';
import { readAdminData } from '@/lib/admin-data.server';
import { seo } from '@/lib/seo';
import { useI18n } from '@/lib/i18n';
import { heroImage } from '@/constants/brand';

export async function loader({ params }: Route.LoaderArgs) {
	const custom = (readAdminData().pages ?? []).find(page => page.slug === params.slug);
	if (custom && custom.published && custom.body.trim()) {
		return {
			policy: null,
			custom: {
				title: custom.title,
				body: custom.body,
				seoTitle: custom.seoTitle,
				seoDescription: custom.seoDescription,
			},
		};
	}
	const policy = getPolicy(params.slug);

	if (!policy) {
		throw new Response('غير موجود', { status: 404 });
	}

	return { policy, custom: null };
}

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
	if (!loaderData) {
		return seo({ matches, location }, {
			title: 'الصفحة غير موجودة | مخاوير العين',
			description: 'هذه الصفحة غير متاحة.',
			image: heroImage,
			noindex: true,
		});
	}

	const { policy, custom } = loaderData;
	const title = custom?.title ?? policy?.title ?? '';
	const description = custom ? (custom.seoDescription || custom.body.slice(0, 150)) : (policy?.intro.slice(0, 155) ?? '');

	return seo({ matches, location }, {
		title: `${custom?.seoTitle || title} | مخاوير العين`,
		description,
		image: heroImage,
		jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: title },
	});
}

export default function PolicyPage({ loaderData }: Route.ComponentProps) {
	const { t, lang } = useI18n();
	const custom = loaderData.custom;
	if (custom) {
		return (
			<main>
				<article className="page-section">
					<nav className="breadcrumbs" style={{ padding: 0, marginBottom: 24 }} aria-label="مسار التنقل">
						<ol>
							<li>
								<Link to="/">{t('home', 'الرئيسية')}</Link>
								<ChevronRight size={13} strokeWidth={1.5} />
							</li>
							<li>
								<span aria-current="page">{custom.title}</span>
							</li>
						</ol>
					</nav>
					<header className="page-head">
						<h1>{custom.title}</h1>
						<div className="rule" />
					</header>
					<section className="policy-block">
						{custom.body
							.split(/\n+/)
							.filter(paragraph => paragraph.trim())
							.map((paragraph, index) => (
								<p key={index}>{paragraph.replace(/^#+\s*/, '')}</p>
							))}
					</section>
				</article>
			</main>
		);
	}
	const policy = loaderData.policy ? localizePolicy(loaderData.policy, lang) : null;
	if (!policy) return null;

	return (
		<main>
			<article className="page-section">
				<nav className="breadcrumbs" style={{ padding: 0, marginBottom: 24 }} aria-label={t('breadcrumbs', 'مسار التنقل')}>
					<ol>
						<li>
							<Link to="/">{t('home', 'الرئيسية')}</Link>
							<ChevronRight size={13} strokeWidth={1.5} />
						</li>
						<li>
							<span aria-current="page">{policy.title}</span>
						</li>
					</ol>
				</nav>

				<header className="page-head">
					<h1>{policy.title}</h1>
					<div className="rule" />
				</header>

				<p className="policy-intro">{policy.intro}</p>

				{policy.blocks.map((block, index) =>
					block.items ? (
						<div className="faq-list" key={`faq-${index}`}>
							{block.items.map(item => (
								<details key={item.question}>
									<summary>{item.question}</summary>
									<p>{item.answer}</p>
								</details>
							))}
						</div>
					) : (
						<section className="policy-block" key={`block-${index}`}>
							{block.heading && <h2>{block.heading}</h2>}
							{block.paragraphs?.map((paragraph, paragraphIndex) => (
								<p key={paragraphIndex}>{paragraph}</p>
							))}
						</section>
					),
				)}
			</article>
		</main>
	);
}
