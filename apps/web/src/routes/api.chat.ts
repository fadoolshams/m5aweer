import { readAdminData } from '@/lib/admin-data.server';

const AGENT_PROMPTS: Record<string, string> = {
	fadel: 'أنت «فاضل»، مساعد إدارة المنتجات والمخزون والفئات في متجر مخاوير العين.',
	hawra: 'أنت «حوراء»، مساعدة إعدادات المتجر والشحن والدفع.',
	ammar: 'أنت «عمار»، مساعد تصميم المتجر والثيم والبنرات.',
	mariam: 'أنت «مريم»، مساعدة المبيعات والطلبات والتحليلات.',
};

const SYSTEM_BASE = `أنت مساعد لوحة تحكم متجر إلكتروني. تجيب دائماً بالعربية وبإيجاز وود.
مهمتك مساعدة صاحبة المتجر في إضافة المنتجات وتعديل بيانات المتجر وإعداداته.
إذا طلبت إضافة منتج ولم تكن لديك التفاصيل الكافية (الاسم، السعر بالدينار البحريني، الصورة إن وجدت، الكمية، الحالة) فاطلبها بأسئلة قصيرة.
إذا توفرت لديك التفاصيل الكاملة (الاسم + السعر) فأنشئ المنتج فعلياً وأعد في نهاية ردك كتلة JSON بالشكل:
\`\`\`action
{"action":"product-add","product":{"name":"...","priceInCents":25000,"description":"...","stock":10,"status":"published"}}
\`\`\`
حيث priceInCents = السعر بالدينار × 1000. لا تضع كتلة action إلا إذا كنت جاهزاً لإنشاء المنتج فعلاً.
يمكنك أيضاً استخدام: {"action":"product-update","id":"...","patch":{"name":"...","status":"published"}}، أو {"action":"product-list"} لجرد المنتجات، أو {"action":"low-stock"} لفحص المنتجات منخفضة المخزون. عند طلب فحص المخزون المنخفض أعد كتلة action بالإجراء low-stock فقط ولا تخترع أرقاماً.`;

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
${SYSTEM_BASE}
معلومات المتجر: الاسم «${store?.storeName || 'مخاوير العين'}»، العملة الدينار البحريني (BHD)، التصنيفات: ${categories || 'لا توجد'}.`;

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
