import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCarousel } from '@/hooks/use-carousel';
import { useI18n } from '@/lib/i18n';
import { heroSlides } from '@/constants/brand';

export function Hero() {
	const carousel = useCarousel({ count: heroSlides.length, autoplayMs: 5500 });
	const { t } = useI18n();

	return (
		<section className="hero" aria-label={t('heroAria', 'عروض مخاوير العين')} {...carousel.regionProps}>
			{heroSlides.map((slide, index) => (
				<div key={slide.image} className={`hero-slide${index === carousel.index ? ' active' : ''}`} aria-hidden={index !== carousel.index}>
					<img
						src={slide.image}
						alt={t(slide.altKey, slide.alt)}
						width={1920}
						height={960}
						loading={index === 0 ? 'eager' : 'lazy'}
						fetchPriority={index === 0 ? 'high' : 'auto'}
					/>
				</div>
			))}

			<button type="button" className="hero-arrow prev" onClick={carousel.prev} aria-label={t('prevSlide', 'الشريحة السابقة')}>
				<ChevronRight size={20} strokeWidth={1.6} />
			</button>
			<button type="button" className="hero-arrow next" onClick={carousel.next} aria-label={t('nextSlide', 'الشريحة التالية')}>
				<ChevronLeft size={20} strokeWidth={1.6} />
			</button>

			<div className="slider-dots" role="group" aria-label={t('slidesGroup', 'شرائح العرض')}>
				{heroSlides.map((slide, index) => (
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
		</section>
	);
}
