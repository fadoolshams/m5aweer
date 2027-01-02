import { useEffect, useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ProductListItem } from '@/api/ecommerce-api';
import { ProductCard } from '@/components/product-card';
import { useCurrency } from '@/hooks/use-currency';
import { fill, useI18n } from '@/lib/i18n';
import { categoryNameKeys } from '@/constants/brand';
import {
	CATEGORY_NAMES,
	PRICE_PRESETS,
	SORT_OPTIONS,
	categoryCount,
	filterProducts,
	type CatalogFilters,
	type CatalogSort,
} from '@/lib/catalog';

/** i18n keys for the sort labels; `lib/catalog` keeps the Arabic labels for API payloads. */
const SORT_LABEL_KEYS: Record<CatalogSort, string> = {
	newest: 'sortNewest',
	oldest: 'sortOldest',
	'name-asc': 'sortNameAsc',
	'name-desc': 'sortNameDesc',
	'price-asc': 'sortPriceAsc',
	'price-desc': 'sortPriceDesc',
	featured: 'sortFeatured',
};

export type ShopCategory = {
	id?: string;
	name: string;
	parentId?: string | null;
	productIds?: string[];
};

type CategoryNode = { name: string; children: string[] };

type CatalogProps = {
	products: ProductListItem[];
	error: boolean;
	initial: CatalogFilters;
	categoryMap?: Record<string, string[]>;
	categories?: ShopCategory[];
};

type FiltersPanelProps = {
	allProducts: ProductListItem[];
	categoryMap?: Record<string, string[]>;
	categoryTree: CategoryNode[];
	category: string;
	sort: CatalogSort;
	minInput: string;
	maxInput: string;
	currencyCode: string;
	decimals: number;
	formatBhdMajor: (amount: number) => string;
	onCategory: (category: string) => void;
	onSort: (sort: CatalogSort) => void;
	onMinInput: (value: string) => void;
	onMaxInput: (value: string) => void;
	onPreset: (min: number | undefined, max: number | undefined) => void;
	onApply: () => void;
	activePreset: number | null;
};

function FiltersPanel({
	allProducts,
	categoryMap,
	categoryTree,
	category,
	sort,
	minInput,
	maxInput,
	currencyCode,
	decimals,
	formatBhdMajor,
	onCategory,
	onSort,
	onMinInput,
	onMaxInput,
	onPreset,
	onApply,
	activePreset,
}: FiltersPanelProps) {
	const { t } = useI18n();

	return (
		<div className="filter-group">
			<div>
				<h3 className="filter-title">{t('categories', 'فئات')}</h3>
				<button
					type="button"
					className={`filter-cat${category === 'all' ? ' active' : ''}`}
					onClick={() => onCategory('all')}
				>
					<span>{t('allCategories', 'جميع الفئات')}</span>
					<span className="count">({allProducts.length})</span>
				</button>
				{categoryTree.map(node => {
					const expanded = category === node.name || node.children.includes(category);
					return (
						<div key={node.name} className="filter-cat-group">
							<button
								type="button"
								className={`filter-cat${category === node.name ? ' active' : ''}`}
								onClick={() => onCategory(node.name)}
							>
								<span>{t(categoryNameKeys[node.name] ?? node.name, node.name)}</span>
								<span className="count">({categoryCount(allProducts, node.name, categoryMap)})</span>
							</button>
							{expanded && node.children.length > 0 && (
								<div className="filter-subcats">
									{node.children.map(child => (
										<button
											key={child}
											type="button"
											className={`filter-cat filter-subcat${category === child ? ' active' : ''}`}
											onClick={() => onCategory(child)}
										>
											<span>{child}</span>
											<span className="count">({categoryCount(allProducts, child, categoryMap)})</span>
										</button>
									))}
								</div>
							)}
						</div>
					);
				})}
			</div>

			<div>
				<h3 className="filter-title">{t('priceFilter', 'فلتر السعر')}</h3>
				<div className="price-inputs">
					<input
						type="number"
						inputMode="decimal"
						min={0}
						placeholder={`${t('priceFrom', 'من')} ${currencyCode}`}
						aria-label={t('minPrice', 'أقل سعر')}
						value={minInput}
						onChange={event => onMinInput(event.target.value)}
					/>
					<input
						type="number"
						inputMode="decimal"
						min={0}
						placeholder={`${t('priceTo', 'إلى')} ${currencyCode}`}
						aria-label={t('maxPrice', 'أعلى سعر')}
						value={maxInput}
						onChange={event => onMaxInput(event.target.value)}
					/>
				</div>
				<div className="price-presets">
					{PRICE_PRESETS.map((preset, index) => (
						<button
							key={preset.label}
							type="button"
							className={activePreset === index ? 'active' : ''}
							onClick={() => onPreset(preset.min, preset.max)}
						>
							{preset.min == null && preset.max != null
								? `${t('lessThan', 'أقل من')} ${formatBhdMajor(preset.max)}`
								: preset.min != null && preset.max == null
									? `${formatBhdMajor(preset.min)}+`
									: `${formatBhdMajor(preset.min ?? 0)}–${formatBhdMajor(preset.max ?? 0)}`}
						</button>
					))}
				</div>
				<button type="button" className="filter-apply" onClick={onApply}>
					{t('applyFilters', 'تطبيق الفلاتر')}
				</button>
				<span className="sr-only">
					{fill(t('pricesNote', 'الأسعار تُعرض بـ {currency} حتى {decimals} منازل عشرية'), { currency: currencyCode, decimals })}
				</span>
			</div>

			<div>
				<h3 className="filter-title">{t('sortBy', 'ترتيب حسب')}</h3>
				{SORT_OPTIONS.map(option => (
					<button
						key={option.value}
						type="button"
						className={`sort-btn${sort === option.value ? ' active' : ''}`}
						onClick={() => onSort(option.value)}
					>
						{t(SORT_LABEL_KEYS[option.value] ?? option.value, option.label)}
					</button>
				))}
			</div>
		</div>
	);
}

export function Catalog({ products, error, initial, categoryMap, categories }: CatalogProps) {
	const [query, setQuery] = useState(initial.query ?? '');
	const [category, setCategory] = useState(initial.category ?? 'all');
	const [sort, setSort] = useState<CatalogSort>(initial.sort ?? 'newest');
	const [minInput, setMinInput] = useState(initial.min != null ? String(initial.min) : '');
	const [maxInput, setMaxInput] = useState(initial.max != null ? String(initial.max) : '');
	const [appliedMin, setAppliedMin] = useState<number | undefined>(initial.min);
	const [appliedMax, setAppliedMax] = useState<number | undefined>(initial.max);
	const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
	const { currency, formatBhdMajor, fromBhdMajor, toBhdMajor } = useCurrency();
	const { t } = useI18n();

	const currencyCode = currency.code;
	const decimals = currency.decimals;

	useEffect(() => {
		setMinInput(appliedMin != null ? String(Number(fromBhdMajor(appliedMin).toFixed(currency.decimals))) : '');
		setMaxInput(appliedMax != null ? String(Number(fromBhdMajor(appliedMax).toFixed(currency.decimals))) : '');
	}, [currency.code, currency.decimals, appliedMin, appliedMax, fromBhdMajor]);

	const shown = useMemo(
		() => filterProducts(products, { query, category, categoryMap, sort, min: appliedMin, max: appliedMax }),
		[products, query, category, categoryMap, sort, appliedMin, appliedMax],
	);

	const activePreset = PRICE_PRESETS.findIndex(
		preset => preset.min === appliedMin && preset.max === appliedMax,
	);

	const syncUrl = (next: { query: string; category: string; sort: CatalogSort; min?: number; max?: number }) => {
		const params = new URLSearchParams();

		if (next.query.trim()) params.set('q', next.query.trim());
		if (next.category !== 'all') params.set('category', next.category);
		if (next.sort !== 'newest') params.set('sort', next.sort);
		if (next.min != null) params.set('min', String(next.min));
		if (next.max != null) params.set('max', String(next.max));

		const search = params.toString();
		window.history.replaceState(window.history.state, '', `/shop${search ? `?${search}` : ''}`);
	};

	const applyPrice = () => {
		const min = minInput.trim() === '' ? undefined : toBhdMajor(Number(minInput));
		const max = maxInput.trim() === '' ? undefined : toBhdMajor(Number(maxInput));
		const nextMin = min != null && Number.isFinite(min) && min >= 0 ? min : undefined;
		const nextMax = max != null && Number.isFinite(max) && max >= 0 ? max : undefined;

		setAppliedMin(nextMin);
		setAppliedMax(nextMax);
		syncUrl({ query, category, sort, min: nextMin, max: nextMax });
		setIsMobileFiltersOpen(false);
	};

	const chooseCategory = (nextCategory: string) => {
		setCategory(nextCategory);
		syncUrl({ query, category: nextCategory, sort, min: appliedMin, max: appliedMax });
	};

	const chooseSort = (nextSort: CatalogSort) => {
		setSort(nextSort);
		syncUrl({ query, category, sort: nextSort, min: appliedMin, max: appliedMax });
	};

	const choosePreset = (min: number | undefined, max: number | undefined) => {
		setMinInput(min != null ? String(Number(fromBhdMajor(min).toFixed(currency.decimals))) : '');
		setMaxInput(max != null ? String(Number(fromBhdMajor(max).toFixed(currency.decimals))) : '');
		setAppliedMin(min);
		setAppliedMax(max);
		syncUrl({ query, category, sort, min, max });
	};

	const clearQuery = () => {
		setQuery('');
		syncUrl({ query: '', category, sort, min: appliedMin, max: appliedMax });
	};

	const clearAll = () => {
		setQuery('');
		setCategory('all');
		setSort('newest');
		setMinInput('');
		setMaxInput('');
		setAppliedMin(undefined);
		setAppliedMax(undefined);
		window.history.replaceState(window.history.state, '', '/shop');
	};

	const hasActiveFilters = Boolean(query || category !== 'all' || appliedMin != null || appliedMax != null);

	const categoryTree = useMemo<CategoryNode[]>(() => {
		const source: ShopCategory[] = categories && categories.length
			? categories
			: CATEGORY_NAMES.map(name => ({ name, parentId: null }));
		const byId = new Map<string, ShopCategory>();
		for (const entry of source) if (entry.id) byId.set(entry.id, entry);
		const tops: CategoryNode[] = [];
		const seen = new Map<string, CategoryNode>();
		for (const entry of source) {
			if (entry.parentId && byId.has(entry.parentId)) continue;
			let node = seen.get(entry.name);
			if (!node) {
				node = { name: entry.name, children: [] };
				seen.set(entry.name, node);
				tops.push(node);
			}
		}
		for (const entry of source) {
			if (!entry.parentId) continue;
			const parent = byId.get(entry.parentId);
			if (!parent) continue;
			const node = seen.get(parent.name);
			if (!node) continue;
			if (!node.children.includes(entry.name)) node.children.push(entry.name);
		}
		return tops;
	}, [categories]);

	const panelProps: FiltersPanelProps = {
		allProducts: products,
		categoryMap,
		categoryTree,
		category,
		sort,
		minInput,
		maxInput,
		currencyCode,
		decimals,
		formatBhdMajor,
		onCategory: chooseCategory,
		onSort: chooseSort,
		onMinInput: setMinInput,
		onMaxInput: setMaxInput,
		onPreset: choosePreset,
		onApply: applyPrice,
		activePreset,
	};

	return (
		<div className="shop-wrap">
			<div className="shop-title">
				<h1>{t('shop', 'المتجر')}</h1>
				<div className="rule" />
				<div className="shop-count">
					<span>{shown.length} {t('productsCount', 'منتجات')}</span>
				</div>
			</div>

			<button
				type="button"
				className="mobile-filter-toggle"
				aria-expanded={isMobileFiltersOpen}
				onClick={() => setIsMobileFiltersOpen(open => !open)}
			>
				<Filter size={16} />
				{t('filtersShort', 'فلاتر')}
			</button>

			{isMobileFiltersOpen && (
				<div className="mobile-filters">
					<FiltersPanel {...panelProps} />
				</div>
			)}

			<div className="shop-layout">
				<aside className="shop-sidebar" aria-label={t('shopFilters', 'فلاتر المتجر')}>
					<FiltersPanel {...panelProps} />
				</aside>

				<div className="shop-main">
					{(() => {
						const activeNode = categoryTree.find(node => node.name === category || node.children.includes(category));
						if (!activeNode || activeNode.children.length === 0) return null;
						return (
							<div className="shop-subcats" role="group" aria-label={activeNode.name}>
								<button
									type="button"
									className={`shop-subcat${category === activeNode.name ? ' active' : ''}`}
									onClick={() => chooseCategory(activeNode.name)}
								>
									الكل ({categoryCount(products, activeNode.name, categoryMap)})
								</button>
								{activeNode.children.map(child => (
									<button
										key={child}
										type="button"
										className={`shop-subcat${category === child ? ' active' : ''}`}
										onClick={() => chooseCategory(child)}
									>
										{child} ({categoryCount(products, child, categoryMap)})
									</button>
								))}
							</div>
						);
					})()}

					<div className="shop-toolbar">
						{query ? (
							<span className="shop-query-chip">
								<Search size={14} />
								{fill(t('searchResultsFor', 'نتائج البحث عن «{query}»'), { query })}
								<button type="button" aria-label={t('clearSearch', 'مسح البحث')} onClick={clearQuery}>
									<X size={14} />
								</button>
							</span>
						) : (
							<span>
								{category === 'all' ? t('allMakhaweer', 'جميع المخاوير') : t(categoryNameKeys[category] ?? category, category)}
							</span>
						)}
						{hasActiveFilters && (
							<button type="button" className="clear-filters" onClick={clearAll}>
								{t('clearFilters', 'مسح الفلاتر')}
							</button>
						)}
					</div>

					{error ? (
						<div className="empty-state">
							<h3>{t('catalogErrorTitle', 'تعذّر تحميل التشكيلة الآن')}</h3>
							<p>{t('catalogErrorText', 'يرجى إعادة المحاولة بعد قليل.')}</p>
						</div>
					) : shown.length === 0 ? (
						<div className="empty-state">
							<SlidersHorizontal size={32} strokeWidth={1.2} />
							<h3>{t('noResults', 'لم يتم العثور على نتائج')}</h3>
							<p>{t('noResultsText', 'حاولي تغيير الفلاتر أو البحث بكلمة أخرى، أو تصفّحي جميع المخاوير.')}</p>
							<button type="button" className="button dark" onClick={clearAll}>
								{t('showAllProducts', 'عرض جميع المنتجات')}
							</button>
						</div>
					) : (
						<div className="product-grid cols-4">
							{shown.map(product => (
								<ProductCard key={product.id} product={product} />
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
