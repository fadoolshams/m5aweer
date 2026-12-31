import { useState } from 'react';
import { CURRENCIES } from '@/lib/currency';
import { useCurrency } from '@/hooks/use-currency';
import { useI18n } from '@/lib/i18n';

/**
 * The small side tab that switches the display currency. It sits on the edge of every page
 * so a visitor can see prices in their own currency without opening the header menu.
 */
export function CurrencyFloat() {
	const { currency, setCurrency } = useCurrency();
	const { t } = useI18n();
	const [open, setOpen] = useState(false);

	return (
		<div className={`currency-float${open ? ' is-open' : ''}`}>
			<button
				type="button"
				className="currency-float-tab"
				onClick={() => setOpen(value => !value)}
				aria-expanded={open}
				aria-label={`${currency.name} — ${t('changeCurrency', 'تغيير العملة')}`}
			>
				<span dir="ltr">{currency.code}</span>
			</button>
			{open ? (
				<ul className="currency-float-list" role="listbox" aria-label={t('currencies', 'العملات')}>
					{CURRENCIES.map(option => (
						<li key={option.code}>
							<button
								type="button"
								role="option"
								aria-selected={option.code === currency.code}
								className={option.code === currency.code ? 'is-active' : undefined}
								onClick={() => {
									setCurrency(option.code);
									setOpen(false);
								}}
							>
								<span dir="ltr">{option.code}</span>
								<small>{option.name}</small>
							</button>
						</li>
					))}
				</ul>
			) : null}
		</div>
	);
}
