import { Gem, MessageCircle, Sparkles, Truck, type LucideIcon } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { trustPoints } from '@/constants/brand';

const icons: Record<(typeof trustPoints)[number]['icon'], LucideIcon> = {
	sparkles: Sparkles,
	truck: Truck,
	message: MessageCircle,
	gem: Gem,
};

export function InfoCards() {
	const { t } = useI18n();

	return (
		<>
			<section className="section">
				<div className="wrap">
					<div className="info-panel pink">
						<div className="section-head">
							<h2>{t('whyUs', 'لماذا تختاريننا؟')}</h2>
							<div className="rule light" />
							<p className="section-sub">{t('whyUsSub', 'نقدم لك تجربة تسوق استثنائية مع منتجات فاخرة وخدمة موثوقة.')}</p>
						</div>
						<div className="info-grid">
							{trustPoints.map((point) => {
								const Icon = icons[point.icon];

								return (
									<div className="info-card" key={point.title}>
										<div className="info-icon">
											<Icon size={20} strokeWidth={1.6} />
										</div>
										<div>
											<h3>{t(point.titleKey, point.title)}</h3>
											<p>{t(point.textKey, point.text)}</p>
										</div>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			</section>

			<section className="section">
				<div className="wrap">
					<div className="info-panel beige">
						<div className="info-flex">
							<div className="info-card wide">
								<div className="info-icon">
									<Sparkles size={20} strokeWidth={1.6} />
								</div>
								<div>
									<h3>{t('curatedTitle', 'اختيارات تليق بكِ')}</h3>
									<p>{t('curatedText', 'نختار لكم أجمل التصاميم والخامات بعناية، لتكون كل مخورة قطعة مميزة تكمّل أناقتكم.')}</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
