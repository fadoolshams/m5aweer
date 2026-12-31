import { readAdminData } from '@/lib/admin-data.server';

/**
 * Instagram DM auto-reply bot (official Meta Graph API webhook).
 *
 * GET  /api/ig-webhook  → Meta verification challenge (hub.verify_token must match settings.igBot.verifyToken)
 * POST /api/ig-webhook  → message events; verifies X-Hub-Signature-256 when appSecret is set, then replies once
 *                          per message using rules or the LLM (DeepSeek) with the shop's knowledge text.
 */
const GRAPH = 'https://graph.facebook.com/v21.0';
const seenMessages = new Map<string, number>();
const lastReplyAt = new Map<string, number>();

const prune = () => {
	const now = Date.now();
	for (const [id, at] of seenMessages) if (now - at > 10 * 60 * 1000) seenMessages.delete(id);
	for (const [id, at] of lastReplyAt) if (now - at > 60 * 1000) lastReplyAt.delete(id);
};

const isGreeting = (text: string) =>
	/^(هلا|هلا والله|مرحبا|مرحبتين|السلام عليكم|سلام|هاي|هاايات|أهلاً|اهلا|hi|hello|hey)\b/i.test(text.trim());

const sha256Hex = async (data: string, secret: string): Promise<string> => {
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
	return Array.from(new Uint8Array(signature))
		.map(byte => byte.toString(16).padStart(2, '0'))
		.join('');
};

export const loader = async ({ request }: { request: Request }) => {
	const url = new URL(request.url);
	const mode = url.searchParams.get('hub.mode');
	const token = url.searchParams.get('hub.verify_token');
	const challenge = url.searchParams.get('hub.challenge') ?? '';
	const bot = readAdminData().settings.igBot;
	if (mode === 'subscribe' && token && bot?.verifyToken && token === bot.verifyToken) {
		return new Response(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
	}
	return new Response('forbidden', { status: 403 });
};

type IgEvent = {
	sender?: { id?: string };
	recipient?: { id?: string };
	message?: { mid?: string; text?: string; is_echo?: boolean };
};

const buildReply = async (text: string, incoming: IgEvent[]): Promise<string> => {
	const settings = readAdminData().settings;
	const bot = settings.igBot;
	if (isGreeting(text) && bot.greeting) return bot.greeting;

	if (bot.aiEnabled) {
		const key = settings.ai?.llmKey || process.env.DEEPSEEK_API_KEY || '';
		if (key) {
			const history = incoming
				.reverse()
				.slice(-6)
				.map(event => ({ role: 'user' as const, content: String(event.message?.text ?? '').slice(0, 300) }));
			const system = `أنت مساعد خدمة العملاء في متجر «مخاوير العين» (ALAEEN M5AWEER) على انستقرام.
ردّي دائماً بالعربية ولهجة بحرينية/خليجية مهذبة وقصيرة (سطرين كحد أقصى) مع إيموجي خفيف.
اعتمدي فقط على المعلومات التالية ولا تخترعي أسعاراً أو مقاسات غير مذكورة:
${bot.knowledge}
إذا ما تعرفين الجواب اسألي الزبونة عن التفاصيل أو قولي إن الفريق بيرد عليها قريباً.
إذا طلبت الزبونة الشراء، وجهيها لرابط المتجر: https://obliging-forestgreen-chamois-20.hostingersite.com/shop`;
			try {
				const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
					method: 'POST',
					headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
					body: JSON.stringify({
						model: 'deepseek-chat',
						messages: [{ role: 'system', content: system }, ...history],
						temperature: 0.5,
						max_tokens: 220,
					}),
				});
				const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
				const reply = payload.choices?.[0]?.message?.content?.trim();
				if (reply) return reply.slice(0, 900);
			} catch {
				/* fall through to fallback text */
			}
		}
	}

	return bot.fallback || 'شكراً لرسالتج، بيرد عليج فريق مخاوير العين قريباً 🤍';
};

const sendInstagramMessage = async (igUserId: string, token: string, recipientId: string, text: string) => {
	const response = await fetch(`${GRAPH}/${encodeURIComponent(igUserId)}/messages?access_token=${encodeURIComponent(token)}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ recipient: { id: recipientId }, message: { text } }),
	});
	return response.status;
};

export const action = async ({ request }: { request: Request }) => {
	const bot = readAdminData().settings.igBot;
	const raw = await request.text();

	// Fail closed: never accept an unsigned webhook. Without the app secret the bot stays inert.
	if (!bot?.appSecret) {
		return Response.json({ ok: false, error: 'not-configured' }, { status: 403 });
	}
	{
		const signature = request.headers.get('x-hub-signature-256') ?? '';
		const expected = `sha256=${await sha256Hex(raw, bot.appSecret)}`;
		if (signature.length !== expected.length || signature !== expected) {
			return Response.json({ ok: false, error: 'bad-signature' }, { status: 401 });
		}
	}

	if (!bot?.enabled || !bot.igUserId || !bot.pageToken) {
		return Response.json({ ok: true, skipped: 'bot-disabled' });
	}

	let payload: { entry?: { messaging?: IgEvent[] }[] };
	try {
		payload = JSON.parse(raw) as typeof payload;
	} catch {
		return Response.json({ ok: true, ignored: 'bad-json' });
	}

	prune();
	const results: { to: string; status: number | string; reply?: string }[] = [];

	for (const entry of payload.entry ?? []) {
		const events = (entry.messaging ?? []).filter(event => event.message?.text && !event.message.is_echo);
		for (const event of events) {
			const senderId = event.sender?.id;
			const mid = event.message?.mid ?? `${senderId}:${event.message?.text}`;
			if (!senderId || senderId === bot.igUserId) continue;
			if (seenMessages.has(mid)) continue;
			seenMessages.set(mid, Date.now());

			// Basic flood guard: at most one reply per sender every 1.5 seconds.
			const last = lastReplyAt.get(senderId) ?? 0;
			if (Date.now() - last < 1500) continue;
			lastReplyAt.set(senderId, Date.now());

			const text = String(event.message?.text ?? '').slice(0, 1000);
			const reply = await buildReply(text, events.filter(item => item.sender?.id === senderId));
			try {
				const status = await sendInstagramMessage(bot.igUserId, bot.pageToken, senderId, reply);
				results.push({ to: senderId, status, reply });
			} catch (error) {
				results.push({ to: senderId, status: String(error) });
			}
		}
	}

	return Response.json({ ok: true, replied: results.length, results });
};
