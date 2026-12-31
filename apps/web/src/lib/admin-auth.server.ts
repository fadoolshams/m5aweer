import crypto from 'node:crypto';

/** Admin session cookie: HMAC of the admin password, never the password itself. */
export const ADMIN_COOKIE = 'mk_admin';

const adminPassword = (): string => process.env.ADMIN_PASSWORD ?? '';

const tokenFor = (password: string): string =>
	crypto.createHash('sha256').update(`mk_admin_v1:${password}`).digest('hex');

export const issueAdminCookie = (): string | null => {
	const password = adminPassword();
	if (!password) return null;
	return `${ADMIN_COOKIE}=${tokenFor(password)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;
};

export const clearAdminCookie = (): string => `${ADMIN_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

export const checkAdminPassword = (candidate: string): boolean => {
	const password = adminPassword();
	if (!password || typeof candidate !== 'string') return false;
	const a = Buffer.from(candidate);
	const b = Buffer.from(password);
	return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export const isAuthed = (request: Request): boolean => {
	const password = adminPassword();
	if (!password) return false;
	const cookie = request.headers.get('Cookie') ?? '';
	const match = new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE}=([^;]+)`).exec(cookie);
	const received = match?.[1] ?? '';
	const expected = tokenFor(password);
	const a = Buffer.from(received);
	const b = Buffer.from(expected);
	return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// ---- login brute-force protection (per IP, in memory) ----
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

const ipOf = (request: Request): string => request.headers.get('x-real-ip')?.trim() || 'unknown';

export const loginThrottled = (request: Request): boolean => {
	const now = Date.now();
	const key = ipOf(request);
	const entry = attempts.get(key);
	if (!entry || entry.resetAt < now) return false;
	return entry.count >= MAX_ATTEMPTS;
};

export const recordLoginFailure = (request: Request): void => {
	const now = Date.now();
	const key = ipOf(request);
	const entry = attempts.get(key);
	if (!entry || entry.resetAt < now) attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
	else entry.count += 1;
	if (attempts.size > 500) {
		for (const [k, v] of attempts) if (v.resetAt < now) attempts.delete(k);
	}
};

export const clearLoginFailures = (request: Request): void => {
	attempts.delete(ipOf(request));
};
