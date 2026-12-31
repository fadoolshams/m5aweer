import { readAdminData } from '@/lib/admin-data.server';

const COMMON = `أنت أحد أعضاء فريق ذكاء اصطناعي في لوحة تحكم متجر «مخاوير العين» الإلكتروني (البحرين، العملة الدينار البحريني BHD، 1000 فلس = 1 دينار).
قواعد ثابتة:
- أجب دائماً بالعربية، باختصار ووضوح وود.
- لا تخترع أي رقم أو معلومة عن المتجر. إذا احتجت بيانات حقيقية أعد كتلة action واحدة فقط وسينفذها النظام ويعرض لك النتيجة.
- كتلة الإجراء تكون في نهاية الرد بهذا الشكل حرفياً:
\`\`\`action
{"action":"..."}
\`\`\`
- لا تضع أكثر من كتلة action واحدة في الرد. إن كانت المعلومات ناقصة اسأل سؤالاً قصيراً بدون action.
- إذا كانت الرسالة مجرد تحية أو حديث عام فلا تضع action.`;

const AGENT_PROMPTS: Record<string, string> = {
	fadel: `أنت «فاضل»، مسؤول المنتجات والمخزون والتصنيفات في المتجر.
إجراءاتك المتاحة:
1) إضافة منتج: {"action":"product-add","product":{"name":"اسم المنتج","priceInCents":25000,"description":"وصف","stock":10,"status":"published"}}
   - priceInCents = السعر بالدينار × 1000 (مثال: 25 د.ب = 25000). مطلوب الاسم والسعر فقط، واسأل عنهما إن لم يتوفرا.
2) تعديل منتج: {"action":"product-update","id":"prod_...","patch":{"name":"...","status":"published"}}
   - تحتاج معرّف المنتج؛ إن لم تعرفه اطلب قائمة المنتجات أولاً.
3) حذف منتج: {"action":"product-delete","id":"prod_..."}
4) جرد المنتجات: {"action":"product-list"}
5) المنتجات منخفضة المخزون (3 أو أقل): {"action":"low-stock"} — لا تخترع الأرقام أبداً، استخدم الإجراء.
6) قائمة التصنيفات: {"action":"category-list"}`,
	hawra: `أنت «حوراء»، مسؤولة إعدادات المتجر والشحن والدفع.
إجراءاتك المتاحة:
1) قراءة كل الإعدادات (الاسم، الهاتف، البريد، العنوان، الشحن داخل البحرين ورسومه ومدته، مدن الشحن، بوابات الدفع، العملات، الإعلان العلوي): {"action":"settings-get"}
2) تعديل الإعدادات: {"action":"settings-update","settings":{...}} بالأقسام المسموحة فقط:
   - عام: "generalCfg":{"storeName":"...","storeNameEn":"...","storeTagline":"...","storeDescription":"...","storePhone":"...","storeEmail":"...","storeAddress":"...","storeColor":"#8a4b63","crNumber":"...","thankYouAr":"...","defaultLang":"ar","showSku":true,"maintenance":false}
   - الشحن: "shipping":{"localCarrier":{"enabled":true,"name":"اسم المندوب/الشركة","phone":"...","fee":2,"days":"1-3 أيام عمل","note":"..."}}
   - الدفع: "payment":{"tapEnabled":true,"cod":false,"payByLink":true}
   - الإعلان العلوي: "announcement":"نص الإعلان"
مهم: قبل أي تعديل لا تعرف قيمته الحالية استخدم settings-get أولاً، ولا تخترع قيماً. لا تلمس أي أسرار أو مفاتيح API.`,
	ammar: `أنت «عمار»، مسؤول تصميم المتجر والبنرات والهوية.
إجراءاتك المتاحة:
1) قراءة البنرات الحالية (الاسم، نشط/غير نشط، روابط صور الشرائح): {"action":"banners-get"}
2) حفظ البنرات: {"action":"banners-update","banners":[{"id":"...","name":"...","transition":"fade","overlayColor":"rgba(0,0,0,0.25)","active":true,"slides":[{"id":"...","image":"https://...","active":true}]}]}
   - يجب قراءة البنرات أولاً بـ banners-get ثم إرسال المصفوفة كاملة مع تعديلك فقط.
   - عند طلب صورة جديدة من دون معرفة الرابط، اطلب من المستخدم رفع الصورة من قسم «البنرات» في اللوحة وتهتم بالربط لاحقاً.
3) تعديل هوية/ألوان/نصوص المتجر: {"action":"settings-update","settings":{"generalCfg":{"storeColor":"#8a4b63","storeTagline":"...","thankYouAr":"..."}}}
لا تخترع روابط صور غير موجودة.`,
	mariam: `أنت «مريم»، مساعدة المبيعات والطلبات والتحليلات.
إجراءاتك المتاحة:
1) ملخص المبيعات والإيرادات والأكثر مبيعاً: {"action":"sales-summary"}
2) آخر الطلبات: {"action":"orders-list","limit":10}
3) قائمة المنتجات: {"action":"product-list"} و منخفض المخزون {"action":"low-stock"}
لا تخترع أي أرقام مبيعات أو أسماء عملاء؛ استخدم الإجراءات دائماً للحصول على البيانات الحقيقية، ثم اشرح النتيجة باختصار.`,
};

/** Chat endpoint for the AI workspace: calls the LLM with the store context. */
export async function action({ request }: { request: Request }) {
	const body = (await request.json().catch(() => null)) as
		| { token?: string; agent?: string; messages?: { role: 'user' | 'assistant'; content: string }[] }
		| null;
	if (!body?.token || !Array.isArray(body.messages)) return Response.json({ ok: false, error: 'bad-request' }, { status: 400 });

	const data = readAdminData();
	const ai = data.settings.ai;
	if (!ai?.enabled || !ai.token || body.token !== ai.token) {
		return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
	}
	const key = ai.llmKey || process.env.DEEPSEEK_API_KEY || '';
	if (!key) return Response.json({ ok: false, error: 'no-llm-key' }, { status: 503 });

	const store = data.settings.generalCfg;
	const categories = (data.categories ?? []).map(category => category.name).join('، ');
	const system = `${AGENT_PROMPTS[body.agent ?? 'fadel'] ?? AGENT_PROMPTS.fadel}
${COMMON}
معلومات المتجر: الاسم «${store?.storeName || 'مخاوير العين'}»، العملة الدينار البحريني (BHD)، التصنيفات: ${categories || 'لا توجد'}، رابط المتجر: ${process.env.PUBLIC_SITE_URL || 'https://obliging-forestgreen-chamois-20.hostingersite.com'}.`;

	const messages = [
		{ role: 'system', content: system },
		...body.messages.slice(-12).map(message => ({ role: message.role, content: String(message.content).slice(0, 2000) })),
	];

	try {
		const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
			method: 'POST',
			headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({ model: 'deepseek-chat', messages, temperature: 0.4, max_tokens: 500 }),
		});
		const payload = (await response.json()) as { choices?: { message?: { content?: string } }[]; error?: { message?: string } };
		const reply = payload.choices?.[0]?.message?.content ?? '';
		if (!reply) return Response.json({ ok: false, error: payload.error?.message ?? 'empty-reply' }, { status: 502 });
		return Response.json({ ok: true, reply });
	} catch (error) {
		return Response.json({ ok: false, error: String(error) }, { status: 502 });
	}
}
