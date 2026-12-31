import { Link } from 'react-router';
import { useI18n } from '@/lib/i18n';
import { categoryTiles } from '@/constants/brand';

export function Categories({ tiles }: { tiles?: { title: string; titleKey?: string; image: string }[] }) {
	const { t } = useI18n();
	const items = tiles && tiles.length ? tiles : categoryTiles;

	return (
		<section className="section">
			<div className="wrap">
				<div className="section-head">
					<h2>{t('shopByCategory', 'تسوق حسب الفئة')}</h2>
					<div className="rule" />
				</div>
				<div className="category-grid">
					{items.map(tile => (
						<Link
							key={tile.title}
							to={`/shop?category=${encodeURIComponent(tile.title)}`}
							className="category-tile"
						>
							<img src={tile.image} alt={t(tile.titleKey ?? tile.title, tile.title)} width={600} height={750} loading="lazy" />
							<h3>{t(tile.titleKey ?? tile.title, tile.title)}</h3>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
