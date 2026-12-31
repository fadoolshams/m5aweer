import { Link } from 'react-router';
import { Instagram, Mail, MessageCircle, Music2, Phone } from 'lucide-react';
import { openCookiePreferences } from '@/lib/cookie-consent';
import { useCurrency } from '@/hooks/use-currency';
import { useI18n } from '@/lib/i18n';
import { brandStory, contact, logoImage, policyLinks } from '@/constants/brand';

export function SiteFooter() {
	const { currency } = useCurrency();
	const { t } = useI18n();

	return (
		<footer className="site-footer">
			<div className="footer-top">
				<div>
					<Link to="/" className="footer-brand" aria-label={t('homeAria', 'مخـــاوير العيـن — الرئيسية')}>
						<img src={logoImage} alt={t('brandName', 'مخـــاوير العيـن')} width={112} height={40} />
					</Link>
					<p className="footer-about">{t('brandStory', brandStory)}</p>
					<div className="footer-contact">
						<a href={`tel:${contact.phone}`}>
							<Phone size={16} strokeWidth={1.6} />
							<span dir="ltr">{contact.phoneDisplay}</span>
						</a>
						<a href={`mailto:${contact.email}`}>
							<Mail size={16} strokeWidth={1.6} />
							<span>{contact.email}</span>
						</a>
					</div>
					<div className="footer-social">
						<a href={contact.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
							<Instagram size={16} strokeWidth={1.6} />
						</a>
						<a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
							<MessageCircle size={16} strokeWidth={1.6} />
						</a>
						<a href={contact.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
							<Music2 size={16} strokeWidth={1.6} />
						</a>
					</div>
				</div>

				<div className="footer-policies-col">
					<h4>{t('footerLinks', 'روابط تهمك')}</h4>
					<ul className="footer-policies">
						{policyLinks.map(link => (
							<li key={link.slug}>
								<Link to={`/p/${encodeURIComponent(link.slug)}`}>{t(link.labelKey, link.label)}</Link>
							</li>
						))}
					</ul>
				</div>
			</div>

			<div className="footer-bottom">
				<span>{t('footerRights', 'جميع الحقوق محفوظة 2026 مخـــاوير العيـن')}</span>
				<button type="button" onClick={openCookiePreferences}>
					{t('cookieSettings', 'إعدادات ملفات الارتباط')}
				</button>
				<span className="footer-bottom-meta">
					<span>{t('languageShort', 'عربي')}</span>
					<span aria-hidden>·</span>
					<span>{currency.code}</span>
				</span>
			</div>
		</footer>
	);
}
