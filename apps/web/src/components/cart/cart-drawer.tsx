import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/hooks/use-ecommerce-cart';
import { useI18n } from '@/lib/i18n';

const COPY = {
	ar: {
		title: 'سلة التسوق الخاصة بي',
		mayLike: 'قد يعجبك أيضاً',
		total: 'المجموع',
		goToCheckout: 'المتابعة إلى الدفع',
		empty: 'سلتك فاضية.',
		remove: 'حذف',
		inStock: 'متوفر',
		success: 'نجاح',
		successText: 'تمت إضافة المنتج إلى سلة التسوق بنجاح.',
	},
	en: {
		title: 'My shopping cart',
		mayLike: 'You may also like',
		total: 'Total',
		goToCheckout: 'Continue to payment',
		empty: 'Your cart is empty.',
		remove: 'Remove',
		inStock: 'In stock',
		success: 'Success',
		successText: 'Product added to your cart successfully.',
	},
};

type SuggestedProduct = { id: string; title: string; image?: string | null; priceInCents?: number };

const OPEN_EVENT = 'cart:added';

export function CartDrawer() {
	const cart = useCart();
	const { lang } = useI18n();
	const t = COPY[lang === 'en' ? 'en' : 'ar'];
	const [open, setOpen] = useState(false);
	const [suggested, setSuggested] = useState<SuggestedProduct[]>([]);
	const [toast, setToast] = useState(false);

	useEffect(() => {
		const onAdded = () => {
			setOpen(true);
			setToast(true);
			window.setTimeout(() => setToast(false), 3000);
		};
		window.addEventListener(OPEN_EVENT, onAdded);
		return () => window.removeEventListener(OPEN_EVENT, onAdded);
	}, []);

	useEffect(() => {
		if (!open || suggested.length > 0) return;
		let cancelled = false;
		fetch('/api/availability')
			.then(response => (response.ok ? response.json() : null))
			.then(data => {
				if (cancelled || !data) return;
				const rows: unknown = Array.isArray(data) ? data : (data as { products?: unknown }).products;
				if (!Array.isArray(rows)) return;
				const picks = rows
					.filter((row: { available?: boolean }) => row && row.available !== false)
					.slice(0, 4) as SuggestedProduct[];
				setSuggested(picks);
			})
			.catch(() => undefined);
		return () => {
			cancelled = true;
		};
	}, [open, suggested.length]);

	useEffect(() => {
		if (!open) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false);
		};
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	}, [open]);

	if (!open) return null;

	const amount = (cents: number) => `BHD ${(cents / 1000).toFixed(3)}`;

	return (
		<div className="cart-drawer-root" role="dialog" aria-modal="true" aria-label={t.title}>
			<button type="button" className="cart-drawer-overlay" aria-label={t.title} onClick={() => setOpen(false)} />
			<aside className="cart-drawer">
				{toast ? (
					<div className="cart-drawer-toast" role="status">
						<span className="cart-drawer-toast-ico" aria-hidden><ShoppingBag size={20} strokeWidth={1.4} /></span>
						<span className="cart-drawer-toast-text">
							<b>{t.success}</b>
							<span>{t.successText}</span>
						</span>
					</div>
				) : null}
				<header className="cart-drawer-head">
					<button type="button" className="cart-drawer-x" onClick={() => setOpen(false)} aria-label="close">
						<X size={22} strokeWidth={1.5} />
					</button>
					<h2>
						{t.title} ({cart.itemCount})
					</h2>
				</header>

				<div className="cart-drawer-body">
					{cart.lines.length === 0 ? (
						<p className="cart-drawer-empty">{t.empty}</p>
					) : (
						cart.lines.map(line => (
							<div key={line.variantId} className="cart-drawer-item">
								<div className="cart-drawer-thumb">
									{line.image ? <img src={line.image} alt="" width={92} height={92} /> : <ShoppingBag size={26} strokeWidth={1.2} />}
								</div>
								<div className="cart-drawer-info">
									<div className="cart-drawer-name">{line.title}</div>
									<div className="cart-drawer-unit" dir="ltr">
										{amount(line.priceInCents)}
									</div>
									<div className="cart-drawer-qty" dir="ltr">
										<button type="button" onClick={() => cart.setQuantity(line.variantId, line.quantity + 1)} aria-label="+">
											<Plus size={15} />
										</button>
										<span>{line.quantity}</span>
										<button
											type="button"
											onClick={() => cart.setQuantity(line.variantId, line.quantity - 1)}
											aria-label="-"
										>
											<Minus size={15} />
										</button>
									</div>
								</div>
								<div className="cart-drawer-side">
									<button
										type="button"
										className="cart-drawer-remove"
										onClick={() => cart.removeLine(line.variantId)}
										aria-label={t.remove}
									>
										<Trash2 size={17} strokeWidth={1.4} />
									</button>
									<div className="cart-drawer-line-total" dir="ltr">
										{amount(line.priceInCents * line.quantity)}
									</div>
								</div>
							</div>
						))
					)}

					{suggested.length > 0 ? (
						<div className="cart-drawer-reco">
							<div className="cart-drawer-reco-head">
								<span aria-hidden>‹ ›</span>
								<h3>{t.mayLike}</h3>
							</div>
							<div className="cart-drawer-reco-grid">
								{suggested.map(product => (
									<a key={product.id} className="cart-drawer-card" href="/shop">
										<span className="cart-drawer-badge">مميز ★</span>
										{product.image ? <img src={product.image} alt="" width={220} height={220} /> : null}
										<span className="cart-drawer-eye" aria-hidden>
											👁
										</span>
										<span className="cart-drawer-card-title">{product.title}</span>
										{typeof product.priceInCents === 'number' ? (
											<span className="cart-drawer-card-price" dir="ltr">
												{amount(product.priceInCents)}
											</span>
										) : null}
									</a>
								))}
							</div>
						</div>
					) : null}
				</div>

				<footer className="cart-drawer-foot">
					<div className="cart-drawer-total">
						<span dir="ltr">{amount(cart.totalInCents)}</span>
						<span>{t.total}</span>
					</div>
					<a className="cart-drawer-checkout" href="/checkout-pay">
						<span aria-hidden>←</span>
						{t.goToCheckout}
					</a>
				</footer>
			</aside>
		</div>
	);
}

/** Opens the cart drawer; called from the add-to-cart handlers. */
export const openCartDrawer = () => {
	if (typeof window !== 'undefined') {
		window.dispatchEvent(new Event(OPEN_EVENT));
	}
};
