import { useEffect } from 'react';
import { Link } from 'react-router';
import { Check, ArrowUpLeft, ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/use-ecommerce-cart';
import { useI18n } from '@/lib/i18n';

export function CheckoutResult({ success }: { success: boolean }) {
	const { isLoading, clear } = useCart();
	const { t } = useI18n();

	useEffect(() => {
		if (success && !isLoading) clear();
	}, [success, isLoading, clear]);

	return (
		<section className="checkout-result">
			<div className="result-icon">{success ? <Check size={32} strokeWidth={1.5} /> : <ShoppingBag size={32} strokeWidth={1.5} />}</div>
			<span className="eyebrow">{t('brandName', 'مخاوير العين')}</span>
			<h1>{success ? t('resultThanksTitle', 'شكرًا لاختياركِ لنا') : t('resultPendingTitle', 'اختياراتك ما زالت في السلة')}</h1>
			<p>
				{success
					? t('resultThanksText', 'تم تأكيد طلبك بنجاح. ستصلك رسالة تأكيد بالبريد الإلكتروني قريبًا تتضمن تفاصيل الطلب والإيصال.')
					: t('resultPendingText', 'لم يُخصم أي مبلغ. يمكنك العودة إلى السلة وإتمام طلبك عندما تكونين جاهزة.')}
			</p>
			<Link className="button gold" to={success ? '/shop' : '/cart'}>
				{success ? t('backToShop', 'العودة إلى المتجر') : t('backToCart', 'العودة إلى السلة')}
				<ArrowUpLeft size={18} />
			</Link>
		</section>
	);
}
