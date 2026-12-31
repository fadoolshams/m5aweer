import { Link } from 'react-router';
import { useCarousel } from '@/hooks/use-carousel';
import { useI18n } from '@/lib/i18n';
import { promoSlides } from '@/constants/brand';

type PromoSlide = { image: string; altKey?: string; alt?: string; textKey?: string; text?: string; cta?: string; to?: string };

export function PromoBanner({ slides }: { slides?: PromoSlide[] }) {
	const items: PromoSlide[] = slides && slides.length ? slides : promoSlides;
	const carousel = useCarousel({ count: items.length, autoplayMs: 6500 });
	const { t } = useI18n();

	return (
		<section className="section">
			<div className="promo-slider" aria-label={t('heroAria', 'عروض مخاوير العين')} {...carousel.regionProps}>
				{items.map((slide, index) => (
					<Link
						key={slide.image}
						to={'to' in slide && slide.to ? slide.to : '/shop'}
						className={`promo-slide${index === carousel.index ? ' active' : ''}`}
						aria-hidden={index !== carousel.index}
						tabIndex={index === carousel.index ? 0 : -1}
					>
						<img src={slide.image} alt={t(slide.altKey ?? 'promoAltPerfumes', slide.alt ?? 'مخاوير العين')} width={1600} height={900} loading="lazy" />
						{'text' in slide && slide.text && (
							<>
								<span className="promo-shade" />
								<span className="promo-content">
									<p>{t('textKey' in slide && slide.textKey ? slide.textKey : 'promoPerfumeText', slide.text)}</p>
									<span className="promo-cta">{t('shopNow', 'cta' in slide && slide.cta ? slide.cta : 'تسوق الآن')}</span>
								</span>
							</>
						)}
					</Link>
				))}

				<div className="slider-dots on-light" role="group" aria-label={t('slidesGroup', 'شرائح العرض')}>
					{items.map((slide, index) => (
						<button
							key={slide.image}
							type="button"
							className={index === carousel.index ? 'active' : ''}
							aria-label={`${t('slide', 'الشريحة')} ${index + 1}`}
							aria-current={index === carousel.index}
							onClick={() => carousel.goTo(index)}
						/>
					))}
				</div>
			</div>
		</section>
	);
}
