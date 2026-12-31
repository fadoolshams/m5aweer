import type { Order } from '@/lib/orders.server';

/** The shop's WhatsApp number, digits only, country code first. */
export const SHOP_WHATSAPP = process.env.SHOP_WHATSAPP ?? '97339342005';
export const SHOP_NAME = process.env.SHOP_NAME ?? 'مخـــاوير العيـن';

/** Store amounts are in the smallest unit of the base currency (fils, 3 decimals). */
export const formatAmount = (cents: number, currency = 'BHD'): string =>
	`${currency} ${(cents / 1000).toFixed(2)}`;

/** A click-to-send WhatsApp link: wa.me works on phones and desktop alike. */
export const whatsappUrl = (text: string, phone: string = SHOP_WHATSAPP): string =>
	`https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

/** The confirmation the customer reads, matching the shop's own wording. */
export function customerMessage(order: Order, lang: 'ar' | 'en' = order.lang): string {
	const total = formatAmount(order.totalCents, order.currency);

	if (lang === 'en') {
		return [
			'Order received',
			'',
			`Your order at ${SHOP_NAME} was received successfully.`,
			'',
			`Order number: ${order.number}`,
			`Order total: ${total}`,
			'',
			'We will let you know about any change to its status.',
		].join('\n');
	}

	return [
		'إشعار استلام طلب',
		'',
		`تم استلام طلبك بنجاح لدى متجر ${SHOP_NAME}.`,
		'',
		`رقم الطلب: ${order.number}`,
		`إجمالي الطلب: ${total}`,
		'',
		'سيتم إشعارك بأي تحديث يطرأ على حالة الطلب.',
	].join('\n');
}

/** What the shop owner gets: who ordered, what, and where to deliver it. */
export function ownerMessage(order: Order): string {
	const lines = order.items.map(
		item => `• ${item.title}${item.variantTitle ? ` (${item.variantTitle})` : ''} × ${item.quantity}`,
	);

	return [
		`🛍️ طلب جديد رقم ${order.number}`,
		'',
		...lines,
		'',
		`المجموع: ${formatAmount(order.totalCents, order.currency)}`,
		`الدفع: ${order.status === 'paid' ? 'مدفوع ✅' : 'بانتظار التأكيد ⏳'}`,
		'',
		`الزبون: ${order.customer.name}`,
		`الهاتف: ${order.customer.phone}`,
		order.customer.email ? `الإيميل: ${order.customer.email}` : '',
		`العنوان: ${order.customer.address}، ${order.customer.city}`,
		order.customer.note ? `ملاحظة: ${order.customer.note}` : '',
	]
		.filter(Boolean)
		.join('\n');
}

const SITE_ORIGIN = process.env.PUBLIC_SITE_URL || 'https://obliging-forestgreen-chamois-20.hostingersite.com';
/** Email clients need absolute image URLs — mirrored catalogue photos are stored relative (/media/products/…). */
const absoluteImage = (url?: string | null): string => {
	if (!url) return '';
	return url.startsWith('/') ? `${SITE_ORIGIN}${url}` : url;
};

const escapeHtml = (value: string): string =>
	value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);

const SHOP_PHONE_DISPLAY = '+973 3934 2005';

/** Product rows: image, name, unit price × quantity and the line total. */
function itemRowsHtml(order: Order): string {
	return order.items
		.map(
			item => `
			<tr>
				<td style="padding:14px 0;border-bottom:1px solid #2f272b;">
					<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
						<tr>
							${item.image ? `<td width="76" valign="middle"><img src="${escapeHtml(absoluteImage(item.image))}" width="66" height="66" alt="" style="border-radius:8px;border:1px solid #2f272b;display:block;"></td>` : ''}
							<td valign="middle" style="font-family:'Cairo',Arial,sans-serif;font-size:15px;color:#e9a9bd;line-height:1.7;padding-inline-start:12px;">
								${escapeHtml(item.title)}${item.variantTitle ? ` — ${escapeHtml(item.variantTitle)}` : ''}<br>
								<span style="color:#cbbfc4;font-size:13px;" dir="ltr">${formatAmount(item.priceInCents, order.currency)} × ${item.quantity}</span>
							</td>
							<td valign="middle" align="left" style="font-family:'Cairo',Arial,sans-serif;font-size:15px;font-weight:700;color:#e9a9bd;white-space:nowrap;" dir="ltr">
								${formatAmount(item.priceInCents * item.quantity, order.currency)}
							</td>
						</tr>
					</table>
				</td>
			</tr>`,
		)
		.join('');
}

/** Subtotal, shipping and grand total block. */
function totalsHtml(order: Order): string {
	const row = (label: string, value: string, strong = false): string => `
		<tr>
			<td style="padding:5px 0;font-family:'Cairo',Arial,sans-serif;font-size:14px;color:#cbbfc4;">${label}</td>
			<td align="left" style="padding:5px 0;font-family:'Cairo',Arial,sans-serif;font-size:${strong ? '16px' : '14px'};font-weight:${strong ? 700 : 400};color:#e9a9bd;white-space:nowrap;" dir="ltr">${value}</td>
		</tr>`;

	return `
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #2f272b;margin-top:8px;">
			${row('المجموع الفرعي', formatAmount(order.subtotalCents, order.currency))}
			${row('الشحن', order.shippingCents ? formatAmount(order.shippingCents, order.currency) : 'مجاني')}
			${row('المجموع', formatAmount(order.totalCents, order.currency), true)}
		</table>`;
}

/** Customer details block. */
function customerRowsHtml(order: Order): string {
	const row = (label: string, value: string): string =>
		value
			? `<tr>
					<td style="padding:4px 0;font-family:'Cairo',Arial,sans-serif;font-size:14px;color:#cbbfc4;">${label}</td>
					<td align="left" style="padding:4px 0;font-family:'Cairo',Arial,sans-serif;font-size:14px;color:#e9a9bd;">${escapeHtml(value)}</td>
				</tr>`
			: '';

	return `
		${row('الاسم', order.customer.name)}
		${row('الهاتف', order.customer.phone)}
		${row('الإيميل', order.customer.email ?? '')}
		${row('العنوان', `${order.customer.address}، ${order.customer.city}`)}
		${row('ملاحظة', order.customer.note ?? '')}`;
}

type MailContent = { headline: string; subline?: string; intro: string; ctaLabel?: string; ctaHref?: string; showCustomer: boolean };

/** The shared shell: cream page, plum header, order card with the shop's palette. */
function emailShell(order: Order, content: MailContent): string {
	const statusLine =
		order.status === 'paid'
			? 'حالة الدفع: مدفوع ✅'
			: order.status === 'failed'
				? 'حالة الدفع: لم يكتمل ❌'
				: 'حالة الدفع: بانتظار التأكيد ⏳';

	// The shop's logo replaces the wordmark; it ships with the site's public folder.
	const logoUrl = process.env.SHOP_LOGO_URL ?? `${process.env.PUBLIC_SITE_URL ?? ''}/logo-makhawir.png`;
	const brand = `<img src="${escapeHtml(logoUrl)}" alt="${SHOP_NAME}" width="240" style="display:block;max-width:240px;height:auto;border:0;outline:none;text-decoration:none;">`;

	return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width,initial-scale=1">
	<meta name="color-scheme" content="dark">
	<meta name="supported-color-schemes" content="dark">
	<title>${escapeHtml(content.headline)}</title>
</head>
<body style="margin:0;padding:0;background:#0b0a0b;">
	<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0a0b;padding:24px 12px;">
		<tr><td align="center">
			<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#0b0a0b;">
				<tr>
					<td align="center" style="padding:8px 12px 0;">
						<div style="background:#f7efe7;border:2px solid #d98fa6;border-radius:14px;padding:14px 16px;">
							${brand}
						</div>
					</td>
				</tr>
				<tr>
					<td align="center" style="padding:26px 22px 0;">
						<h1 style="margin:0;font-family:'Cairo',Arial,sans-serif;font-size:23px;font-weight:700;color:#e9a9bd;text-align:center;">${escapeHtml(content.headline)}</h1>
						${content.subline ? `<div style="margin:10px 0 0;font-family:'Cairo',Arial,sans-serif;font-size:14px;font-weight:600;color:#ded5d9;text-align:center;">${escapeHtml(content.subline)}</div>` : ''}
					</td>
				</tr>
				<tr>
					<td style="padding:22px 22px 0;">
						${content.intro}
					</td>
				</tr>
				${
					content.ctaHref
						? `<tr><td align="center" style="padding:20px 22px 4px;">
								<a href="${escapeHtml(content.ctaHref)}" style="display:inline-block;background:#d98fa6;color:#ffffff;font-family:'Cairo',Arial,sans-serif;font-size:14px;font-weight:700;text-decoration:none;padding:13px 34px;border-radius:8px;">${escapeHtml(content.ctaLabel ?? '')}</a>
							</td></tr>`
						: ''
				}
				<tr>
					<td style="padding:22px;">
						<div style="border:1px solid #2f272b;border-radius:12px;padding:18px;">
							<h2 style="margin:0 0 6px;font-family:'Cairo',Arial,sans-serif;font-size:17px;color:#e9a9bd;text-align:center;">ملخص الطلب رقم ${order.number}</h2>
							<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRowsHtml(order)}</table>
							${totalsHtml(order)}
							<p style="margin:14px 0 0;font-family:'Cairo',Arial,sans-serif;font-size:13px;color:#cbbfc4;">طريقة الدفع: ${order.status === 'paid' ? 'مدفوع عبر Tap' : 'بانتظار الدفع'} · ${statusLine}</p>
						</div>

						${
							content.showCustomer
								? `<div style="border:1px solid #2f272b;border-radius:12px;padding:18px;margin-top:16px;">
										<h2 style="margin:0 0 8px;font-family:'Cairo',Arial,sans-serif;font-size:17px;color:#e9a9bd;text-align:center;">معلومات العميل</h2>
										<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${customerRowsHtml(order)}</table>
									</div>`
								: ''
						}
					</td>
				</tr>
				<tr>
					<td align="center" style="padding:18px;">
						<div style="font-family:'Cairo',Arial,sans-serif;font-size:13px;color:#e9a9bd;">أي استفسار؟ راسلنا على واتساب <span dir="ltr">${SHOP_PHONE_DISPLAY}</span></div>
						<div style="font-family:'Cairo',Arial,sans-serif;font-size:11px;color:#9a8f94;margin-top:6px;">© ${new Date().getFullYear()} ${SHOP_NAME}</div>
					</td>
				</tr>
			</table>
		</td></tr>
	</table>
</body>
</html>`;
}

const introParagraph = (text: string, extra = ''): string =>
	`<p style="margin:${extra ? '8px' : '0'} 0 0;font-family:'Cairo',Arial,sans-serif;font-size:14px;line-height:1.9;color:#cbbfc4;">${text}</p>`;

export const ownerEmailHtml = (order: Order): string =>
	emailShell(order, {
		headline: 'طلب جديد',
		intro: introParagraph(
			`لقد تلقى ${SHOP_NAME} طلباً جديداً رقم <bdi dir="ltr" style="unicode-bidi:isolate">${order.number}</bdi> من <bdi style="unicode-bidi:isolate;font-weight:700;">${escapeHtml(order.customer.name)}</bdi>.`,
		),
		ctaLabel: 'عرض الطلب',
		ctaHref: `${process.env.PUBLIC_SITE_URL ?? ''}/checkout-pay/done?order=${order.number}`,
		showCustomer: true,
	});

export const customerEmailHtml = (order: Order): string =>
	emailShell(order, {
		headline: 'تم استلام الطلب',
		subline: 'شكراً لطلبك من مخاوير العين 🤍',
		intro: [
			introParagraph('تم استلام طلبك بنجاح، وسنتواصل معك عند أي تحديث على حالة الطلب.'),
			introParagraph(
				`اسم الزبون: <bdi style="unicode-bidi:isolate;font-weight:700;">${escapeHtml(order.customer.name)}</bdi>`,
				'extra',
			),
			introParagraph(
				`رقم الطلب: <bdi dir="ltr" style="unicode-bidi:isolate;font-weight:700;">#${order.number}</bdi>`,
				'extra',
			),
		].join(''),
		ctaLabel: 'متابعة الطلب',
		ctaHref: `${process.env.PUBLIC_SITE_URL ?? ''}/checkout-pay/done?order=${order.number}`,
		showCustomer: false,
	});

type MailInput = { to: string; subject: string; text: string; html?: string };

/**
 * Sends one email with the shop's mailbox. Credentials live in the Node environment
 * (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`); without them
 * nothing is sent and the caller still gets a result, so an order never fails on mail.
 */
async function sendMail({ to, subject, text, html }: MailInput): Promise<string> {
	const host = process.env.SMTP_HOST;
	const user = process.env.SMTP_USER;
	const password = process.env.SMTP_PASSWORD;

	if (!host || !user || !password) {
		return 'skipped: no smtp credentials';
	}

	try {
		const nodemailer = await import('nodemailer');
		const transport = nodemailer.default.createTransport({
			host,
			port: Number(process.env.SMTP_PORT ?? 465),
			secure: Number(process.env.SMTP_PORT ?? 465) === 465,
			auth: { user, pass: password },
		});

		await transport.sendMail({
			from: process.env.SMTP_FROM ?? user,
			to,
			subject,
			text,
			...(html ? { html } : {}),
		});

		return 'sent';
	} catch (error) {
		return `failed: ${error instanceof Error ? error.message : String(error)}`;
	}
}

/** Notifies the owner and (when the buyer left an address) the buyer. Never throws. */
export async function sendOrderEmails(
	order: Order,
): Promise<{ owner: string; customer: string }> {
	const owner = await sendMail({
		to: process.env.ORDER_INBOX ?? process.env.SMTP_USER ?? '',
		subject: `طلب جديد رقم ${order.number} — ${formatAmount(order.totalCents, order.currency)}`,
		text: ownerMessage(order),
		html: ownerEmailHtml(order),
	});
	const customer = order.customer.email
		? await sendMail({
				to: order.customer.email,
				subject: `تم استلام طلبك رقم ${order.number} — ${SHOP_NAME}`,
				text: customerMessage(order, order.lang),
				html: customerEmailHtml(order),
			})
		: 'skipped: no customer email';

	return { owner, customer };
}


/** Sends the "back in stock" email (with product image + centered CTA). Never throws. */
export async function sendStockAvailableEmail(to: string, productTitle: string, url: string, image?: string): Promise<string> {
	const fromAddress = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? '';
	const from = fromAddress.includes('<') ? fromAddress : `"${SHOP_NAME}" <${fromAddress}>`;
	const picture = image
		? `<tr><td align="center" style="padding:0 0 18px"><img src="${escapeHtml(absoluteImage(image))}" alt="${escapeHtml(productTitle)}" width="260" style="display:block;width:260px;max-width:100%;border-radius:14px;border:0" /></td></tr>`
		: '';
	const html = `<!doctype html><html dir="rtl" lang="ar"><body style="margin:0;padding:24px;background:#faf7f2;font-family:Tahoma,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:18px;padding:28px 22px;border:1px solid #efe4da">
<tr><td align="center" style="padding:0 0 6px;color:#8a4b63;font-size:13px;font-weight:bold">${SHOP_NAME}</td></tr>
<tr><td align="center" style="padding:0 0 16px;color:#4a3b40;font-size:20px;font-weight:bold">بشرى سارة — المنتج متوفر الآن</td></tr>
${picture}
<tr><td align="center" style="padding:0 0 8px;color:#4a3b40;font-size:17px;font-weight:bold">${productTitle}</td></tr>
<tr><td align="center" style="padding:0 0 20px;color:#8d7b80;font-size:13px;line-height:1.8">المنتج اللي طلبت إعلامك به رجع متوفر في المخزون.<br/>اطلبه الآن قبل ما ينفذ.</td></tr>
<tr><td align="center" style="padding:0 0 22px"><a href="${url}" style="display:inline-block;background:#8a4b63;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;padding:14px 38px;border-radius:12px">اطلبه الآن</a></td></tr>
<tr><td align="center" style="color:#a49b97;font-size:11.5px;line-height:1.8">إذا ما فتح معك الزر انسخ الرابط:<br/><span dir="ltr">${url}</span></td></tr>
</table>
</body></html>`;
	const text = `مرحباً،\n\nالمنتج «${productTitle}» الذي طلبت إعلامك به أصبح متوفراً الآن في ${SHOP_NAME}!\n\nاطلبه الآن: ${url}\n\nشكراً لانتظارك.`;
	const host = process.env.SMTP_HOST;
	const user = process.env.SMTP_USER;
	const password = process.env.SMTP_PASSWORD;
	if (!host || !user || !password) return 'skipped: no smtp credentials';
	try {
		const nodemailer = await import('nodemailer');
		const transport = nodemailer.default.createTransport({
			host,
			port: Number(process.env.SMTP_PORT ?? 465),
			secure: Number(process.env.SMTP_PORT ?? 465) === 465,
			auth: { user, pass: password },
		});
		await transport.sendMail({
			from,
			replyTo: fromAddress,
			to,
			subject: `المنتج متوفر الآن — ${productTitle}`,
			text,
			html,
		});
		return 'sent';
	} catch (error) {
		return `failed: ${error instanceof Error ? error.message : String(error)}`;
	}
}
