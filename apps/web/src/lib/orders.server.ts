import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** One line of an order, as the customer ordered it. */
export type OrderItem = {
	/** Store product + variant, used to price the line and decrement stock server-side. */
	productId?: string;
	variantId?: string;
	title: string;
	variantTitle?: string;
	quantity: number;
	/** Price in the store's base currency, in the smallest unit (fils). */
	priceInCents: number;
	/** Product image, for the order emails. */
	image?: string;
};

export type OrderCustomer = {
	name: string;
	phone: string;
	email?: string;
	address: string;
	city: string;
	note?: string;
	/** Gulf country name, e.g. البحرين / السعودية (added with the checkout rework). */
	country?: string;
	/** ISO code (BH, SA, …) used for server-side shipping pricing. */
	countryCode?: string;
	/** Governorate / region inside the country. */
	region?: string;
	/** توصيل محلي inside Bahrain, سمسا اكسبرس abroad. */
	shippingMethod?: string;
	shippingCost?: number;
	/** Order total in BHD (decimal), for the dashboard list. */
	total?: number;
	gift?: string;
	giftPhone?: string;
	giftCountry?: string;
	giftRegion?: string;
	giftAddress?: string;
};

export type OrderStatus =
	| 'pending'
	| 'paid'
	| 'failed'
	| 'processing'
	| 'shipped'
	| 'completed'
	| 'cancelled'
	| 'returned';

export type Order = {
	number: number;
	createdAt: string;
	customer: OrderCustomer;
	items: OrderItem[];
	subtotalCents: number;
	shippingCents: number;
	totalCents: number;
	currency: string;
	status: OrderStatus;
	/** Courier tracking number, filled in from the dashboard. */
	trackingNumber?: string;
	/** Carrier used for this order, e.g. سمسا اكسبرس / توصيل محلي. */
	carrier?: string;
	/** When the dashboard last opened/reviewed this order. */
	reviewedAt?: string;
	/** When the current status was set (used for delay detection). */
	statusChangedAt?: string;
	/** Full movement log: every status change with its timestamp. */
	history?: { status: OrderStatus; at: string; note?: string }[];
	tapChargeId: string | null;
	/** Tap hosted-page URL for the active charge (reused if the buyer retries). */
	tapRedirectUrl?: string | null;
	/** Set once the paid order's stock has been decremented. */
	stockDecremented?: boolean;
	lang: 'ar' | 'en';
};

/**
 * Orders are written to the hosting account's home directory rather than the project,
 * because every deployment publishes a new version directory and anything inside it is
 * replaced.
 */
const DATA_DIR = process.env.ORDERS_DIR ?? path.join(os.homedir(), 'makhawir-orders');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

const readFrom = (file: string): Order[] => {
	try {
		const parsed: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
		return Array.isArray(parsed) ? (parsed as Order[]) : [];
	} catch {
		return [];
	}
};

/** Orders snapshot kept from the rolling daily backup (used to undo stock effects). */
export const readBackupOrders = (): Order[] => readFrom(`${ORDERS_FILE}.bak`);

const readAll = (): Order[] => {
	try {
		const parsed: unknown = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));

		return Array.isArray(parsed) ? (parsed as Order[]) : [];
	} catch {
		return [];
	}
};

const writeAll = (orders: Order[]): void => {
	fs.mkdirSync(DATA_DIR, { recursive: true });
	// Write to a temp file then rename (atomic on POSIX) and keep one rolling backup per day.
	const tmp = `${ORDERS_FILE}.${process.pid}.tmp`;
	fs.writeFileSync(tmp, JSON.stringify(orders, null, 1), 'utf8');
	if (fs.existsSync(ORDERS_FILE)) {
		const backup = `${ORDERS_FILE}.bak`;
		const day = new Date().toISOString().slice(0, 10);
		try {
			if (!fs.existsSync(backup) || fs.statSync(backup).mtime.toISOString().slice(0, 10) !== day) fs.copyFileSync(ORDERS_FILE, backup);
		} catch {
			/* backup is best effort */
		}
	}
	fs.renameSync(tmp, ORDERS_FILE);
};

/** Removes orders by number (used to clear seeded test orders). */
export const removeOrders = (numbers: number[]): number => {
	const orders = readAll();
	const keep = orders.filter(order => !numbers.includes(order.number));
	const removed = orders.length - keep.length;
	writeAll(keep);
	return removed;
};

/** Finds orders whose customer name starts with the given prefix. */
export const findOrdersByNamePrefix = (prefix: string): number[] =>
	readAll()
		.filter(order => String((order.customer as { name?: string } | undefined)?.name ?? '').startsWith(prefix))
		.map(order => order.number);

export const listOrders = (): Order[] => readAll().slice().reverse();

export const findOrder = (number: number): Order | null =>
	readAll().find(order => order.number === number) ?? null;

export const createOrder = (
	input: Omit<Order, 'number' | 'createdAt' | 'status' | 'tapChargeId' | 'history' | 'statusChangedAt'>,
): Order => {
	const orders = readAll();
	const number = orders.reduce((highest, order) => Math.max(highest, order.number), 0) + 1;
	const now = new Date().toISOString();
	const order: Order = {
		...input,
		number,
		createdAt: now,
		status: 'pending',
		statusChangedAt: now,
		history: [{ status: 'pending', at: now }],
		tapChargeId: null,
	};

	orders.push(order);
	writeAll(orders);

	return order;
};

export const updateOrder = (number: number, patch: Partial<Order>): Order | null => {
	const orders = readAll();
	const index = orders.findIndex(order => order.number === number);

	if (index === -1) {
		return null;
	}

	const previous = orders[index];
	const now = new Date().toISOString();
	const next: Order = { ...previous, ...patch };

	if (patch.status && patch.status !== previous.status) {
		next.statusChangedAt = now;
		next.history = [...(previous.history ?? [{ status: previous.status, at: previous.createdAt }]), { status: patch.status, at: now }];
	}

	orders[index] = next;
	writeAll(orders);

	return orders[index];
};
