import { useEffect, useState } from 'react';
import { CART_STORAGE_KEY } from '@/api/ecommerce-api';

type OrderView = {
	orderNumber: number;
	status: 'pending' | 'paid' | 'failed';
	totalCents: number;
	currency: string;
	customerName: string;
	customerMessage: string;
	ownerWhatsappUrl: string;
	items: { title: string; quantity: number; priceInCents: number }[];
};

const TEXT = {
	ar: {
		title: 'تم استلام طلبك',
		thanks: 'شكراً لشرائك 🤍',
		pendingTitle: 'بانتظار تأكيد الدفع',
		pendingThanks: 'جاري تأكيد عملية الدفع… لا تسكّر الصفحة.',
		failedTitle: 'لم يكتمل الدفع',
		failedThanks: 'لم يتم إتمام الطلب — تقدر ترجع للسلة وتحاول مرة ثانية.',
		orderNumber: 'رقم الطلب',
		total: 'الإجمالي',
		status: 'حالة الدفع',
		paid: 'مدفوع ✅',
		pending: 'بانتظار تأكيد الدفع ⏳',
		failed: 'لم يكتمل الدفع',
		sendWhatsapp: 'أرسل تفاصيل الطلب على واتساب',
		keepShopping: 'متابعة التسوق',
		loading: 'جاري تحميل تفاصيل الطلب…',
		notFound: 'ما لقينا هذا الطلب. تواصل معنا على واتساب ونساعدك.',
	},
	en: {
		title: 'Your order was received',
		thanks: 'Thank you for your purchase 🤍',
		pendingTitle: 'Awaiting payment confirmation',
		pendingThanks: 'Confirming your payment… please keep this page open.',
		failedTitle: 'Payment did not complete',
		failedThanks: 'The order was not completed — you can go back to the cart and try again.',
		orderNumber: 'Order number',
		total: 'Total',
		status: 'Payment status',
		paid: 'Paid ✅',
		pending: 'Awaiting payment confirmation ⏳',
		failed: 'Payment did not complete',
		sendWhatsapp: 'Send the order details on WhatsApp',
		keepShopping: 'Continue shopping',
		loading: 'Loading your order…',
		notFound: 'We could not find this order. Message us on WhatsApp and we will help.',
	},
};

export default function CheckoutPayDone() {
	const [lang, setLang] = useState<'ar' | 'en'>('ar');
	const [order, setOrder] = useState<OrderView | null>(null);
	const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');

	useEffect(() => {
		const stored = window.localStorage.getItem('store-lang');
		const next: 'ar' | 'en' = stored === 'en' ? 'en' : 'ar';
		setLang(next);
		document.documentElement.lang = next;
		document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';

		const params = new URL(window.location.href).searchParams;
		const number = params.get('order');
		const tapId = params.get('tap_id');

		if (!number) {
			setState('missing');
			return;
		}

		let attempts = 0;
		let stopped = false;

		const load = async () => {
			try {
				const response = await fetch(`/api/order?number=${encodeURIComponent(number)}${tapId ? `&tap_id=${encodeURIComponent(tapId)}` : ''}`);
				if (!response.ok) throw new Error('not found');
				const next = (await response.json()) as OrderView;
				if (stopped) return;
				setOrder(next);
				setState('ready');
				if (next.status === 'paid') {
					window.localStorage.removeItem(CART_STORAGE_KEY);
					return;
				}
				// Keep polling while the payment is not settled yet.
				if (next.status === 'pending' && attempts < 40) {
					attempts += 1;
					window.setTimeout(() => void load(), 5000);
				}
			} catch {
				if (!stopped) setState('missing');
			}
		};

		void load();
		return () => {
			stopped = true;
		};
	}, []);

	const t = TEXT[lang];

	return (
		<main className="done-page" style={{ background: '#0b0a0b', color: '#f1e9ec', minHeight: '100vh', paddingBlock: '48px' }}>
			<style>{`
				.done-page h1 { color: #e9a9bd; }
				.done-page p { color: #ded5d9; }
				.done-page a { color: #e9a9bd; }
				
				@import url('https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Amiri:wght@400;700&display=swap');
				.ty-box { position: relative; background: #f5eee3; border-radius: 14px; padding: 4px; margin-top: 8px; overflow: hidden; text-align: center; }
				.ty-card { position: relative; padding: 26px 18px 22px; overflow: hidden; }
				.ty-card::before { content: ""; position: absolute; inset: 10px; border: 1px solid rgba(201,164,143,.75); border-radius: 16px; pointer-events: none; }
				.ty-card::after { content: ""; position: absolute; inset: 16px; border: 1px dashed rgba(168,118,132,.32); border-radius: 12px; pointer-events: none; }
				.ty-glow { position: absolute; width: 210px; height: 210px; border-radius: 50%; background: radial-gradient(circle, rgba(217,168,178,.3), transparent 65%); top: -90px; left: -70px; }
				.ty-glow.b { top: auto; left: auto; bottom: -100px; right: -80px; background: radial-gradient(circle, rgba(191,155,101,.2), transparent 65%); }
				.ty-orn { position: absolute; width: 82px; height: 82px; color: #b98a9c; opacity: .7; }
				.ty-orn.tl { top: 8px; right: 8px; }
				.ty-orn.tr { top: 8px; left: 8px; transform: scaleX(-1); }
				.ty-orn.bl { bottom: 8px; right: 8px; transform: scaleY(-1); }
				.ty-orn.br { bottom: 8px; left: 8px; transform: scale(-1); }
				.ty-inner { position: relative; z-index: 2; }
				.ty-crest { display: flex; justify-content: center; margin-bottom: 8px; }
				.ty-crest .ring { width: 92px; height: 92px; border-radius: 50%; background: #fff; overflow: hidden; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 4px #f5eee3, 0 0 0 5px #d9bfb0, 0 8px 20px rgba(138,75,99,.18); }
				.ty-crest img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.12); }
				.ty-name { margin: 0; font-family: 'Aref Ruqaa', Amiri, serif; font-weight: 700; font-size: 25px; color: #7a3f55; line-height: 1.5; }
				.ty-sub { margin: 2px 0 0; font-size: 11px; color: #a3768a; letter-spacing: 2.5px; }
				.ty-rule { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 12px auto 12px; width: 78%; }
				.ty-rule span { flex: 1; height: 1px; background: linear-gradient(90deg, transparent, #d8b7a4); }
				.ty-rule span:last-child { background: linear-gradient(270deg, transparent, #d8b7a4); }
				.ty-rule svg { color: #c19a58; flex: none; }
				.ty-stitch { display: flex; justify-content: center; gap: 6px; margin-bottom: 12px; }
				.ty-stitch i { width: 7px; height: 7px; border-radius: 50%; border: 1px solid #c9a48f; background: #f7e4e2; display: block; }
				.ty-stitch i:nth-child(3) { background: #c19a58; border-color: #c19a58; }
				.ty-text { margin: 0; }
				.ty-text b { display: block; font-family: Amiri, serif; font-size: 22px; font-weight: 700; color: #8a4b63; line-height: 1.7; }
				.ty-heartline { display: flex; justify-content: center; margin: 2px 0 6px; }
				.ty-text small { display: block; font-family: Amiri, serif; font-size: 15.5px; line-height: 1.95; color: #5a3d47; }
				.ty-sign { margin: 12px 0 0; font-family: 'Aref Ruqaa', Amiri, serif; font-size: 16.5px; color: #8a4b63; }
				.ty-spark { margin-top: 6px; color: #d4a24c; font-size: 13px; }
				.ty-lace { margin-top: 10px; display: flex; justify-content: center; }
				.ty-wait { background: #f5eee3; border-radius: 12px; padding: 22px 16px; margin-top: 8px; text-align: center; color: #5a3d47; font-size: 14px; line-height: 1.9; }
				.ty-wait b { display: block; color: #8a4b63; font-size: 15.5px; margin-bottom: 4px; }
.done-page button, .done-page a[role='button'] { background: #d98fa6 !important; color: #ffffff !important; border-color: #d98fa6 !important; }
			`}</style>
			<div className="wrap" style={{ maxWidth: '40rem', textAlign: 'center' }}>
				<h1 style={{ fontSize: 26, fontWeight: 700 }}>
					{state === 'ready' && order
						? order.status === 'paid'
							? t.title
							: order.status === 'failed'
								? t.failedTitle
								: t.pendingTitle
						: state === 'missing'
							? ''
							: 'جاري التحقق من حالة الطلب…'}
				</h1>
				<p style={{ marginTop: 6, fontSize: 15 }}>
					{state === 'ready' && order
						? order.status === 'paid'
							? t.thanks
							: order.status === 'failed'
								? t.failedThanks
								: t.pendingThanks
						: state === 'missing'
							? t.notFound
							: ''}
				</p>

				{state === 'loading' ? <p style={{ marginTop: 20 }}>{t.loading}</p> : null}

				{state === 'ready' && order ? (
					<div
						style={{
							background: '#171315',
							border: '1px solid var(--line-soft)',
							borderRadius: 10,
							padding: 24,
							marginTop: 24,
							display: 'grid',
							gap: 10,
							textAlign: lang === 'ar' ? 'right' : 'left',
						}}
					>
						<Line label={t.orderNumber} value={`#${order.orderNumber}`} strong />
						<Line label={t.total} value={`${order.currency} ${(order.totalCents / 1000).toFixed(2)}`} strong />
						<Line
							label={t.status}
							value={order.status === 'paid' ? t.paid : order.status === 'failed' ? t.failed : t.pending}
						/>
{order.status === 'paid' ? (
							<div className="ty-box">
								<div className="ty-card" role="region" aria-label="بطاقة شكر من مخاوير العين">
									<span className="ty-glow" /><span className="ty-glow b" />
									<svg className="ty-orn tl" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M4 60 C4 30 30 4 60 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M14 64 C14 36 36 14 64 14" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4" stroke-linecap="round"/><path d="M22 44 C22 28 30 22 44 22 C52 22 56 28 52 34 C48 40 36 40 34 48 C33 52 36 56 44 56" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="48" cy="26" r="3" fill="currentColor" opacity=".55"/><path d="M40 60 C46 56 54 58 58 64" stroke="#c19a58" stroke-width="1.3" stroke-linecap="round"/></svg>
								<svg className="ty-orn tr" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M4 60 C4 30 30 4 60 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M14 64 C14 36 36 14 64 14" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4" stroke-linecap="round"/><path d="M22 44 C22 28 30 22 44 22 C52 22 56 28 52 34 C48 40 36 40 34 48 C33 52 36 56 44 56" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="48" cy="26" r="3" fill="currentColor" opacity=".55"/><path d="M40 60 C46 56 54 58 58 64" stroke="#c19a58" stroke-width="1.3" stroke-linecap="round"/></svg>
								<svg className="ty-orn bl" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M4 60 C4 30 30 4 60 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M14 64 C14 36 36 14 64 14" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4" stroke-linecap="round"/><path d="M22 44 C22 28 30 22 44 22 C52 22 56 28 52 34 C48 40 36 40 34 48 C33 52 36 56 44 56" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="48" cy="26" r="3" fill="currentColor" opacity=".55"/><path d="M40 60 C46 56 54 58 58 64" stroke="#c19a58" stroke-width="1.3" stroke-linecap="round"/></svg>
								<svg className="ty-orn br" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M4 60 C4 30 30 4 60 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M14 64 C14 36 36 14 64 14" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4" stroke-linecap="round"/><path d="M22 44 C22 28 30 22 44 22 C52 22 56 28 52 34 C48 40 36 40 34 48 C33 52 36 56 44 56" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="48" cy="26" r="3" fill="currentColor" opacity=".55"/><path d="M40 60 C46 56 54 58 58 64" stroke="#c19a58" stroke-width="1.3" stroke-linecap="round"/></svg>
									<div className="ty-inner">
										<div className="ty-crest"><span className="ring"><img src="/logo-makhawir.png" alt="شعار مخاوير العين" /></span></div>
										<h2 className="ty-name">مخاوير العين</h2>
										<p className="ty-sub">ALAEEN M5AWEER</p>
										<div className="ty-rule">
											<span /><svg width="30" height="16" viewBox="0 0 30 16" fill="none" aria-hidden="true"><path d="M15 2 C11 6 8 8 2 8 C8 8 11 10 15 14 C19 10 22 8 28 8 C22 8 19 6 15 2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="15" cy="8" r="1.6" fill="currentColor"/></svg><span />
										</div>
										<div className="ty-stitch" aria-hidden="true"><i /><i /><i /><i /><i /></div>
										<p className="ty-text">
											<b>شكراً لثقتكم بنا</b>
											<span className="ty-heartline" aria-hidden="true"><svg width="34" height="26" viewBox="0 0 34 26" fill="none"><path d="M17 23 C10 17 3 12 3 7.5 C3 4.4 5.4 2 8.4 2 C11 2 13 3.6 17 7 C21 3.6 23 2 25.6 2 C28.6 2 31 4.4 31 7.5 C31 12 24 17 17 23Z" fill="#f6e2e4" stroke="#c9a0ae" stroke-width="1.2"/></svg></span>
											<small>اختياركم يسعدنا، ونتمنى لكم تجربة جميلة تليق بذوقكم.</small>
										</p>
										<p className="ty-sign">بكل حب، مخاوير العين</p>
										<div className="ty-spark" aria-hidden="true">✦</div>
										<div className="ty-lace" aria-hidden="true"><svg width="120" height="12" viewBox="0 0 120 12" fill="none"><path d="M2 8 C10 2 18 2 26 8 C34 2 42 2 50 8 C58 2 66 2 74 8 C82 2 90 2 98 8 C104 4 112 4 118 8" stroke="#d8b7a4" stroke-width="1" stroke-linecap="round"/></svg></div>
									</div>
								</div>
							</div>
						) : (
							<div className="ty-wait">
								<b>{order.status === 'failed' ? t.failed : 'بانتظار تأكيد الدفع'}</b>
								{order.status === 'failed' ? 'لم يكتمل الدفع، ما تم إتمام الطلب.' : 'بتظهر بطاقة الشكر هنا أول ما يتم تأكيد الدفع فعلياً.'}
							</div>
						)}

					</div>
				) : null}

				<a
					href="/shop"
					style={{ display: 'inline-block', marginTop: 20, fontSize: 13, textDecoration: 'underline', color: 'var(--ink)' }}
				>
					{t.keepShopping}
				</a>
			</div>
		</main>
	);
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
	return (
		<div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
			<span>{label}</span>
			<span style={{ fontWeight: strong ? 700 : 400 }}>{value}</span>
		</div>
	);
}
