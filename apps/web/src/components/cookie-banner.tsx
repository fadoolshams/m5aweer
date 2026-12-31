import { useCookieBanner } from '@/hooks/use-cookie-banner';
import { useI18n } from '@/lib/i18n';

export function CookieBanner() {
	const b = useCookieBanner();
	const { t } = useI18n();

	if (!b.isOpen) return null;

	return (
		<section className="cookie-banner" role="dialog" aria-label={t('cookiePrefsAria', 'خيارات ملفات الارتباط')}>
			<h2>{t('cookieTitle', 'خصوصيتك تهمّنا')}</h2>
			<p>{t('cookieText', 'نستخدم ملفات الارتباط لتشغيل المتجر، وبموافقتك لقياس الزيارات والإعلانات وتحسين تجربة التسوق.')}</p>
			{b.isCustomizing && (
				<fieldset>
					<legend>{t('cookieLegend', 'اختاري ما تسمحين به')}</legend>
					<label>
						<input
							type="checkbox"
							checked={b.choices.analytics}
							onChange={e => b.setChoice('analytics', e.target.checked)}
						/>
						{t('cookieAnalytics', 'إحصاءات المتجر — قياس الزيارات')}
					</label>
					<label>
						<input
							type="checkbox"
							checked={b.choices.marketing}
							onChange={e => b.setChoice('marketing', e.target.checked)}
						/>
						{t('cookieMarketing', 'التسويق — قياس الإعلانات وتخصيصها')}
					</label>
					<label>
						<input
							type="checkbox"
							checked={b.choices.platformAnalytics}
							onChange={e => b.setChoice('platformAnalytics', e.target.checked)}
						/>
						{t('cookiePlatform', 'إحصاءات المنصة — تستخدم Hostinger إحصاءات لتحسين المتجر والدفع دون تحديد هويتك مباشرة')}
					</label>
				</fieldset>
			)}
			<div className="cookie-actions">
				<button type="button" className="button dark" onClick={b.acceptAll}>
					{t('acceptAll', 'قبول الكل')}
				</button>
				<button type="button" className="button outline" onClick={b.rejectOptional}>
					{t('rejectOptional', 'رفض الاختيارية')}
				</button>
				<button type="button" className="text-button" onClick={b.isCustomizing ? b.saveChoices : b.customize}>
					{b.isCustomizing ? t('saveChoices', 'حفظ اختياراتي') : t('customize', 'تخصيص')}
				</button>
			</div>
		</section>
	);
}
