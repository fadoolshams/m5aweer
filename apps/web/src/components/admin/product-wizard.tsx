import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, Check, ImagePlus, Languages, Package, Plus, Sparkles, Trash2, Upload, X, Layers, ChevronDown } from 'lucide-react';

export type WizardInitial = {
	id?: string;
	nameAr: string;
	nameEn: string;
	shortAr: string;
	shortEn: string;
	descAr: string;
	descEn: string;
	price: string;
	cost: string;
	sku: string;
	stock: string;
	weight: string;
	status: 'draft' | 'published';
	featured: boolean;
	images: string[];
	categoryIds: string[];
	videoUrl: string;
	hsCode: string;
	origin: string;
	manageStock: boolean;
	inStock: boolean;
	specs: { name: string; value: string }[];
	customFields: { name: string; value: string }[];
};

const STEPS = ['الصورة والمعلومات', 'خيارات المنتج', 'التنظيم', 'حقول مخصصة', 'مراجعة'] as const;

const EMPTY: WizardInitial = {
	nameAr: '',
	nameEn: '',
	shortAr: '',
	shortEn: '',
	descAr: '',
	descEn: '',
	price: '',
	cost: '',
	sku: '',
	stock: '',
	weight: '',
	status: 'draft',
	featured: false,
	images: [],
	categoryIds: [],
	videoUrl: '',
	hsCode: '',
	origin: '',
	manageStock: true,
	inStock: true,
	specs: [],
	customFields: [],
};

export type WizardAlert = { id: string; email: string; createdAt: string; notifiedAt?: string };

export default function ProductWizard({
	initial,
	categories,
	alerts = [],
	onClose,
	onSaved,
}: {
	initial?: Partial<WizardInitial>;
	categories: { id: string; name: string }[];
	alerts?: WizardAlert[];
	onClose: () => void;
	onSaved: () => void;
}) {
	const [form, setForm] = useState<WizardInitial>({ ...EMPTY, ...initial });
	const [step, setStep] = useState(0);
	const [lang, setLang] = useState<'ar' | 'en'>('ar');
	const [toast, setToast] = useState('');
	const [busy, setBusy] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [catQuery, setCatQuery] = useState('');
	const [specDraft, setSpecDraft] = useState({ name: '', value: '' });
	const fileRef = useRef<HTMLInputElement>(null);
	const editing = Boolean(form.id);

	useEffect(() => {
		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previous;
		};
	}, []);

	const hijri = (date: string) => {
		try {
			return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));
		} catch {
			return date.slice(0, 10);
		}
	};

	const patch = (value: Partial<WizardInitial>) => setForm(current => ({ ...current, ...value }));

	const flashToast = (message: string) => {
		setToast(message);
		window.setTimeout(() => setToast(''), 3200);
	};

	const uploadFiles = async (files: FileList | null) => {
		if (!files || files.length === 0) return;
		setUploading(true);
		const next = [...form.images];
		for (const file of Array.from(files)) {
			if (next.length >= 10) break;
			try {
				const body = new FormData();
				body.append('file', file);
				const response = await fetch('/api/upload', { method: 'POST', body });
				const result = (await response.json()) as { ok?: boolean; url?: string };
				if (result.ok && result.url) next.push(result.url);
			} catch {
				/* skip failed file */
			}
		}
		patch({ images: next });
		setUploading(false);
	};

	const next = () => {
		if (step === 0) {
			if (lang === 'en' && !form.nameEn.trim()) {
				flashToast('خطأ في التحقق: الاسم بالإنجليزية مطلوب');
				return;
			}
			if (!form.nameAr.trim() && !form.nameEn.trim()) {
				flashToast('خطأ في التحقق: اسم المنتج مطلوب');
				return;
			}
		}
		if (step === 1 && !form.price.trim()) {
			flashToast('خطأ في التحقق: السعر مطلوب');
			return;
		}
		setStep(current => Math.min(STEPS.length - 1, current + 1));
	};

	const save = async () => {
		if (!form.nameAr.trim() && !form.nameEn.trim()) {
			flashToast('خطأ في التحقق: الاسم مطلوب');
			setStep(0);
			return;
		}
		const price = Number(form.price) || 0;
		const stock = Number(form.stock) || 0;
		setBusy(true);
		try {
			if (editing) {
				await fetch('/api/admin', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						action: 'store-update',
						productId: form.id,
						patch: {
							name: form.nameAr || form.nameEn,
							description: form.descAr || form.descEn,
							status: form.status,
						},
						variant: { priceInCents: Math.round(price * 1000), stock, sku: form.sku || undefined, manageInventory: form.manageStock },
						images: form.images,
					}),
				});
				await fetch('/api/admin', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						action: 'product-meta',
						productId: form.id,
						meta: {
							priceFils: Math.round(price * 1000),
							costFils: Math.round((Number(form.cost) || 0) * 1000),
							weightKg: Number(form.weight) || 0,
							featured: form.featured,
							draft: form.status === 'draft',
							images: form.images,
							categoryId: form.categoryIds[0],
							categoryIds: form.categoryIds,
							nameEn: form.nameEn,
							description: form.descAr || form.descEn,
							sku: form.sku,
							videoUrl: form.videoUrl,
							hsCode: form.hsCode,
							origin: form.origin,
							specs: form.specs,
							customFields: form.customFields,
						},
					}),
				});
				await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'category-assign-many', productId: form.id, categoryIds: form.categoryIds }) });
			} else {
				const response = await fetch('/api/admin', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						action: 'store-create',
						newProduct: {
							name: form.nameAr || form.nameEn,
							priceInCents: Math.round(price * 1000),
							description: form.descAr || form.descEn,
							sku: form.sku || undefined,
							stock,
							weightKg: Number(form.weight) || undefined,
							status: form.status,
							images: form.images,
						},
					}),
				});
				const result = (await response.json()) as { ok?: boolean; id?: string; error?: string };
				if (!result.ok || !result.id) {
					flashToast(`تعذّر حفظ المنتج${result.error ? `: ${result.error.slice(0, 80)}` : ''}`);
					setBusy(false);
					return;
				}
				await fetch('/api/admin', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						action: 'product-meta',
						productId: result.id,
						meta: {
							priceFils: Math.round(price * 1000),
							costFils: Math.round((Number(form.cost) || 0) * 1000),
							weightKg: Number(form.weight) || 0,
							featured: form.featured,
							draft: form.status === 'draft',
							images: form.images,
							categoryId: form.categoryIds[0],
							categoryIds: form.categoryIds,
							nameEn: form.nameEn,
							description: form.descAr || form.descEn,
							sku: form.sku,
							videoUrl: form.videoUrl,
							hsCode: form.hsCode,
							origin: form.origin,
							specs: form.specs,
							customFields: form.customFields,
						},
					}),
				});
				await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'category-assign-many', productId: result.id, categoryIds: form.categoryIds }) });
			}
			onSaved();
		} catch {
			flashToast('تعذّر الاتصال بالخدمة');
		}
		setBusy(false);
	};

	const categoriesShown = categories.filter(item => !catQuery.trim() || item.name.includes(catQuery.trim()));

	return (
		<div className="pwx-back">
			<div className="pwx" dir="rtl" role="dialog" aria-modal="true">
				{toast ? (
					<div className="pwx-toast" role="alert">
						<b>خطأ في التحقق</b>
						<span>{toast.replace('خطأ في التحقق: ', '')}</span>
					</div>
				) : null}
				<header className="pwx-head">
					<span className="pwx-head-ico" aria-hidden><Package size={20} /></span>
					<div className="pwx-head-text">
						<h2>{editing ? 'تعديل المنتج' : 'إنشاء منتج جديد'}</h2>
						<p>{editing ? 'عدّل تفاصيل منتجك ثم احفظ.' : 'اتبع الخطوات لإضافة منتجاتك'}</p>
					</div>
					<button
						type="button"
						className="pwx-back-arrow"
						aria-label="رجوع"
						onClick={() => (step > 0 ? setStep(current => current - 1) : onClose())}
					>
						<ArrowRight size={16} />
						<span>رجوع</span>
					</button>
					<button type="button" className="pwx-close" aria-label="إغلاق" onClick={onClose}>✕</button>
				</header>

				<div className="pwx-lang">
					<button type="button" className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>العربية</button>
					<button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
				</div>

				<div className="pwx-progress">
					<span dir="ltr">{step + 1} / {STEPS.length}</span>
					<i><b style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></i>
				</div>
				<div className="pwx-stepcard">
					<span className="pwx-step-ico"><Check size={18} /></span>
					<div className="pwx-step-text"><small>الخطوة الحالية</small><b>{STEPS[step]}</b></div>
					<span className="pwx-step-count"><small>مكتمل</small><b dir="ltr">{step} / {STEPS.length}</b></span>
				</div>
				<nav className="pwx-pills" aria-label="خطوات المنتج">
					{STEPS.map((label, index) => (
						<button key={label} type="button" className={index === step ? 'on' : ''} onClick={() => setStep(index)}>
							<span className="pwx-pill-num">{index + 1}</span>
							{label}
						</button>
					))}
				</nav>

				<div className="pwx-body">
					{step === 0 ? (
						<>
							<h3 className="pwx-sec">عام</h3>
							<p className="pwx-label">نوع المنتج <span className="req">*</span></p>
							{(['simple', 'variable', 'bundle', 'digital'] as const).map(type => (
								<button
									key={type}
									type="button"
									className={type === 'simple' ? 'pwx-type on' : 'pwx-type'}
									onClick={() => (type === 'simple' ? undefined : flashToast(`نوع «${type === 'variable' ? 'منتج متعدد الخيارات' : type === 'bundle' ? 'حزمة منتجات' : 'منتج رقمي'}» غير متاح حالياً — استخدم منتج بسيط`))}
								>
									<span className="pwx-type-ico">{type === 'simple' ? <Package size={18} /> : type === 'variable' ? <Layers size={18} /> : <ImagePlus size={18} />}</span>
									<span className="pwx-type-text">
										<b>{type === 'simple' ? 'منتج بسيط' : type === 'variable' ? 'منتج متعدد الخيارات' : type === 'bundle' ? 'حزمة منتجات' : 'منتج رقمي'}</b>
										<small>{type === 'simple' ? 'منتج واحد بدون خيارات' : type === 'variable' ? 'منتج مع خيارات (اللون، المقاس...)' : type === 'bundle' ? 'مجموعة منتجات بسعر واحد' : 'ملفات قابلة للتحميل'}</small>
									</span>
									{type === 'simple' ? <span className="pwx-check"><Check size={13} /></span> : null}
								</button>
							))}

							<button
								type="button"
								className="pwx-translate"
								onClick={() => patch(lang === 'ar' ? { nameEn: form.nameAr, shortEn: form.shortAr, descEn: form.descAr } : { nameAr: form.nameEn, shortAr: form.shortEn, descAr: form.descEn })}
							>
								<Languages size={15} /> ترجمة من الإنجليزية
							</button>

							<label className="pwx-field">
								<span>اسم المنتج <span className="req">*</span></span>
								<input
									type="text"
									dir={lang === 'en' ? 'ltr' : 'rtl'}
									placeholder={lang === 'en' ? 'Enter product name in English' : 'أدخل اسم المنتج بالعربية'}
									className={lang === 'en' && !form.nameEn.trim() ? 'pwx-in err' : 'pwx-in'}
									value={lang === 'en' ? form.nameEn : form.nameAr}
									onChange={event => patch(lang === 'en' ? { nameEn: event.target.value } : { nameAr: event.target.value })}
								/>
								{lang === 'en' && !form.nameEn.trim() ? <small className="pwx-perr">الاسم بالإنجليزية مطلوب</small> : null}
							</label>

							<label className="pwx-field">
								<span>وصف مختصر</span>
								<div className="pwx-short">
									<button type="button" className="pwx-ai" aria-label="اقتراح بالذكاء الاصطناعي" onClick={() => flashToast('اقتراح الوصف بالذكاء الاصطناعي غير متاح حالياً')}>
										<Sparkles size={15} />
									</button>
									<input
										type="text"
										maxLength={255}
										dir={lang === 'en' ? 'ltr' : 'rtl'}
										placeholder={lang === 'en' ? 'Enter short product description in English' : 'أدخل وصف مختصر بالعربية'}
										className="pwx-in"
										value={lang === 'en' ? form.shortEn : form.shortAr}
										onChange={event => patch(lang === 'en' ? { shortEn: event.target.value } : { shortAr: event.target.value })}
									/>
								</div>
								<div className="pwx-counthint">
									<small>{(lang === 'en' ? form.shortEn : form.shortAr).length} / 255 حرفاً</small>
									<small>اكتب ملخصاً قصيراً، وضع التفاصيل الأطول في الوصف الكامل.</small>
								</div>
							</label>

							<div className="pwx-imgs">
								<div className="pwx-imgs-head">
									<span className="pwx-imgs-ico"><ImagePlus size={18} /></span>
									<div><b>صور المنتج</b><small>ارفع وعرض صور المنتج</small></div>
									<span className="pwx-imgs-count">{form.images.length} / 10</span>
								</div>
								<div className="pwx-drop" onClick={() => fileRef.current?.click()}>
									<Upload size={22} />
									<b>{uploading ? 'جارٍ الرفع…' : 'اسحب وأفلت أو انقر للرفع'}</b>
									<small>WEBP أو JPEG أو PNG (أقصى 5 ميجابايت)</small>
									<span className="pwx-upload-btn" onClick={event => { event.stopPropagation(); fileRef.current?.click(); }}><Upload size={15} /> رفع صور</span>
									<span className="pwx-cam" onClick={event => { event.stopPropagation(); fileRef.current?.click(); }}>التقاط صورة</span>
									<input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={event => void uploadFiles(event.target.files)} />
								</div>
								{form.images.length > 0 ? (
									<div className="pwx-thumbs">
										{form.images.map((url, index) => (
											<div key={`${url}-${index}`} className="pwx-thumb">
												<img src={url} alt="" />
												<button type="button" aria-label="حذف الصورة" onClick={() => patch({ images: form.images.filter((_, i) => i !== index) })}><X size={13} /></button>
											</div>
										))}
									</div>
								) : null}
							</div>

							<div className="pwx-field">
								<span>الوصف</span>
								<div className="pwx-editor">
									<div className="pwx-toolbar" aria-hidden>
										<b>+</b><span>Default Size</span><span>Normal Aa</span><Sparkles size={14} />
									</div>
									<textarea
										rows={7}
										dir={lang === 'en' ? 'ltr' : 'rtl'}
										className="pwx-text"
										placeholder="اكتب وصف المنتج..."
										value={lang === 'en' ? form.descEn : form.descAr}
										onChange={event => patch(lang === 'en' ? { descEn: event.target.value } : { descAr: event.target.value })}
									/>
									<div className="pwx-richcount">
										<span>RICH TEXT</span>
										<span>{(lang === 'en' ? form.descEn : form.descAr).trim().split(/\s+/).filter(Boolean).length} words - {(lang === 'en' ? form.descEn : form.descAr).length} characters</span>
									</div>
								</div>
							</div>

							{editing ? (
								<section className="pwx-card pwx-alerts">
									<div className="pwx-card-head">
										<span className="pwx-alerts-ico"><Bell size={18} /></span>
										<h3>طلبات التنبيه عند التوفر</h3>
										<span className="pwx-alerts-count">{alerts.length}</span>
									</div>
									{alerts.length === 0 ? (
										<p className="pwx-empty">لا توجد طلبات تنبيه لهذا المنتج بعد.</p>
									) : (
										<div className="pwx-alert-list">
											{alerts.map(alert => (
												<div key={alert.id} className="pwx-alert">
													<span className="pwx-alert-mail" aria-hidden>✉</span>
													<div className="pwx-alert-info">
														<b dir="ltr">{alert.email}</b>
														<small>{hijri(alert.createdAt)}</small>
													</div>
													<span className={alert.notifiedAt ? 'pwx-alert-badge sent' : 'pwx-alert-badge'}>{alert.notifiedAt ? 'تم إعلامهم' : 'لم يتم الإعلام'}</span>
												</div>
											))}
										</div>
									)}
								</section>
							) : null}
						</>
					) : null}

					{step === 2 ? (
						<>
							<div className="pwx-card">
								<div className="pwx-card-head">
									<span className="pwx-card-ico"><Layers size={18} /></span>
									<h3>التصنيفات <span className="req">*</span></h3>
									<button type="button" className="pwx-addbtn" onClick={() => flashToast('إضافة تصنيف جديد تتم من قسم التصنيفات')}>+</button>
								</div>
								<div className="pwx-search">
									<input type="text" placeholder="ابحث عن التصنيفات..." value={catQuery} onChange={event => setCatQuery(event.target.value)} />
								</div>
								<div className="pwx-cats">
									{categoriesShown.map(category => {
										const active = form.categoryIds.includes(category.id);
										return (
											<button
												key={category.id}
												type="button"
												className={active ? 'on' : ''}
												onClick={() => patch({ categoryIds: active ? form.categoryIds.filter(id => id !== category.id) : [...form.categoryIds, category.id] })}
											>
												{category.name}
											</button>
										);
									})}
								</div>
							</div>

							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Package size={18} /></span><h3>العلامة التجارية</h3></div>
								<button type="button" className="pwx-addbtn" onClick={() => flashToast('إضافة علامة تجارية جديدة غير متاحة حالياً')}>+</button>
								<div className="pwx-select"><span>بدون علامة تجارية</span><ChevronDown size={16} /></div>
							</div>

							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Upload size={18} /></span><h3>النشر</h3></div>
								<p className="pwx-label">الحالة</p>
								<div className="pwx-status">
									<button type="button" className={form.status === 'draft' ? 'on' : ''} onClick={() => patch({ status: 'draft' })}>مسودة</button>
									<button type="button" className={form.status === 'published' ? 'on' : ''} onClick={() => patch({ status: 'published' })}>منشور</button>
								</div>
								<div className="pwx-toggle">
									<span>مميز</span>
									<button type="button" role="switch" aria-checked={form.featured} className={form.featured ? 'sw on' : 'sw'} onClick={() => patch({ featured: !form.featured })}><i /></button>
								</div>
							</div>

							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Sparkles size={18} /></span><h3>فيديو المنتج</h3></div>
								<label className="pwx-field"><span>رابط الفيديو</span>
									<input type="text" dir="ltr" className="pwx-in" placeholder="https://..." value={form.videoUrl} onChange={event => patch({ videoUrl: event.target.value })} />
									<small>ألصق رابط فيديو مستضاف على منصة خارجية.</small>
								</label>
							</div>

							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Package size={18} /></span><h3>دليل المقاسات</h3></div>
								<div className="pwx-select"><span>بدون دليل مقاسات</span><ChevronDown size={16} /></div>
								<small>اختر دليل مقاسات لعرضه في صفحة المنتج.</small>
							</div>

							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Languages size={18} /></span><h3>معلومات الشحن والجمارك</h3></div>
								<label className="pwx-field"><span>رمز النظام المنسق (HS Code)</span>
									<input type="text" dir="ltr" className="pwx-in" placeholder="مثال: 6109.10.00" value={form.hsCode} onChange={event => patch({ hsCode: event.target.value })} />
								</label>
								<label className="pwx-field"><span>بلد المنشأ</span>
									<input type="text" className="pwx-in" placeholder="مثال: البحرين" value={form.origin} onChange={event => patch({ origin: event.target.value })} />
								</label>
							</div>
						</>
					) : null}

					{step === 1 ? (
						<>
							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Layers size={18} /></span><h3>خيارات المنتج</h3></div>
								<p className="pwx-empty">منتج بسيط: منتج واحد بدون خيارات (اللون، المقاس...). لإضافة خيارات متعددة نحتاج منتجاً متغيراً.</p>
							</div>
							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Package size={18} /></span><h3>التسعير والمخزون</h3></div>
								<div className="pwx-row2">
									<label className="pwx-field"><span>رقم المنتج التعريفي</span>
										<input type="text" dir="ltr" className="pwx-in" placeholder="SKU" value={form.sku} onChange={event => patch({ sku: event.target.value })} />
									</label>
									<label className="pwx-field"><span>سعر البيع <span className="req">*</span></span>
										<input type="text" inputMode="decimal" dir="ltr" className={form.price ? 'pwx-in' : 'pwx-in err'} placeholder="0.00" value={form.price} onChange={event => patch({ price: event.target.value })} />
									</label>
									<label className="pwx-field"><span>سعر الشراء (التكلفة)</span>
										<input type="text" inputMode="decimal" dir="ltr" className="pwx-in" placeholder="0.00" value={form.cost} onChange={event => patch({ cost: event.target.value })} />
									</label>
								</div>
								{(() => {
									const sale = Number(form.price) || 0;
									const buy = Number(form.cost) || 0;
									const profit = sale - buy;
									const margin = sale > 0 ? Math.round((profit / sale) * 1000) / 10 : 0;
									if (form.cost.trim() === '') return null;
									return (
										<div className="pwx-profit">
											<span>الربح: <b dir="ltr">{profit.toFixed(3)}</b> د.ب</span>
											<span>الفائدة: <b dir="ltr">{margin}%</b></span>
										</div>
									);
								})()}
								<small>يجب كتابة أرقام إنجليزية فقط 123</small>
								<label className="pwx-field"><span>الوزن (كجم)</span>
									<input type="text" inputMode="decimal" dir="ltr" className="pwx-in" placeholder="KG 0.00" value={form.weight} onChange={event => patch({ weight: event.target.value })} />
								</label>
								<p className="pwx-label">الأبعاد (سم)</p>
								<div className="pwx-row3">
									<label className="pwx-field"><span>الطول</span><input type="text" inputMode="numeric" dir="ltr" className="pwx-in" placeholder="0 cm" /></label>
									<label className="pwx-field"><span>العرض</span><input type="text" inputMode="numeric" dir="ltr" className="pwx-in" placeholder="0 cm" /></label>
									<label className="pwx-field"><span>الارتفاع</span><input type="text" inputMode="numeric" dir="ltr" className="pwx-in" placeholder="0 cm" /></label>
								</div>
								<div className="pwx-toggle">
									<span>معفى من الضريبة</span>
									<button type="button" role="switch" aria-checked={false} className="sw" onClick={() => flashToast('إعفاء الضريبة غير متاح حالياً')}><i /></button>
								</div>
								<div className="pwx-toggle">
									<span>تطبيق خصم</span>
									<button type="button" role="switch" aria-checked={false} className="sw" onClick={() => flashToast('الخصم يدار من الكوبونات أو العروض')}><i /></button>
								</div>
								<p className="pwx-label">إدارة المخزون</p>
								<div className="pwx-toggle">
									<span>إدارة المخزون</span>
									<button type="button" role="switch" aria-checked={form.manageStock} className={form.manageStock ? 'sw on' : 'sw'} onClick={() => patch({ manageStock: !form.manageStock })}><i /></button>
								</div>
								{form.manageStock ? (
									<label className="pwx-field"><span>الكمية</span>
										<input type="text" inputMode="numeric" dir="ltr" className="pwx-in" placeholder="0" value={form.stock} onChange={event => patch({ stock: event.target.value })} />
									</label>
								) : null}
							</div>
						</>
					) : null}

					{step === 3 ? (
						<>
							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Sparkles size={18} /></span><h3>المواصفات الفنية</h3></div>
								{form.specs.length === 0 ? <p className="pwx-empty">لا توجد مواصفات بعد — أضف خصائص مثل الأبعاد والوزن واللون وغيرها.</p> : (
									<ul className="pwx-list">
										{form.specs.map((spec, index) => (
											<li key={index}>
												<span>{spec.name}</span>
												<b>{spec.value}</b>
												<button type="button" aria-label="حذف" onClick={() => patch({ specs: form.specs.filter((_, i) => i !== index) })}><Trash2 size={14} /></button>
											</li>
										))}
									</ul>
								)}
								<div className="pwx-row2">
									<input type="text" className="pwx-in" placeholder="اسم الخاصية (مثال: الخامة)" value={specDraft.name} onChange={event => setSpecDraft({ ...specDraft, name: event.target.value })} />
									<input type="text" className="pwx-in" placeholder="القيمة" value={specDraft.value} onChange={event => setSpecDraft({ ...specDraft, value: event.target.value })} />
								</div>
								<button
									type="button"
									className="pwx-addbtn2"
									onClick={() => {
										if (!specDraft.name.trim() || !specDraft.value.trim()) return;
										patch({ specs: [...form.specs, { name: specDraft.name.trim(), value: specDraft.value.trim() }] });
										setSpecDraft({ name: '', value: '' });
									}}
								>
									<Plus size={15} /> إضافة خاصية
								</button>
							</div>

							<div className="pwx-card">
								<div className="pwx-card-head"><span className="pwx-card-ico"><Layers size={18} /></span><h3>حقول مخصصة</h3></div>
								<p className="pwx-empty">خصص خيارات المنتج. أضف رسوماً اختيارية لمبيعات الالتقاط أو خيارات القائمة.</p>
								<button type="button" className="pwx-addbtn2" onClick={() => flashToast('إضافة مجموعة مخصصة غير متاحة حالياً')}><Plus size={15} /> إضافة مجموعة مخصصة</button>
								<p className="pwx-empty"><b>لا توجد حقول مخصصة بعد</b><br /><span>أضف مجموعة بحقول خاصة بمنتجك (مثل: خامة، طول) أو أدرج قائماً جاهزاً من الأعلى.</span></p>
							</div>
						</>
					) : null}

					{step === 4 ? (
						<>
							<div className="pwx-review">
								<span className="pwx-review-ico"><Check size={20} /></span>
								<div><b>مراجعة المنتج</b><span>جاهز للنشر</span><p>راجع جميع التفاصيل قبل النشر. يمكنك تعديل أي قسم بالنقر على زر تعديل.</p></div>
							</div>

							{[
								{
									title: 'الصور والمعلومات',
									icon: <ImagePlus size={18} />,
									rows: [
										['الصور', form.images.length ? `${form.images.length} صورة` : 'لا يوجد'],
										['نوع المنتج', 'بسيط'],
										['SKU', form.sku || '-'],
										['الاسم (EN)', form.nameEn || '-'],
										['الاسم (AR)', form.nameAr || '-'],
										['الوصف المختصر', form.shortAr || form.shortEn || '-'],
									],
									go: 0,
								},
								{
									title: 'التنظيم والنشر',
									icon: <Layers size={18} />,
									rows: [
										['التصنيفات', form.categoryIds.map(id => categories.find(c => c.id === id)?.name ?? '').filter(Boolean).join('، ') || '-'],
										['الحالة', form.status === 'draft' ? 'مسودة' : 'منشور'],
										['منتج مميز', form.featured ? 'نعم' : 'لا'],
									],
									go: 2,
								},
								{
									title: 'التسعير',
									icon: <Package size={18} />,
									rows: [
										['السعر', form.price || '-'],
										['سعر الشراء', form.cost || '-'],
										['الكمية', form.manageStock ? form.stock || '0' : '-'],
										['الوزن', form.weight ? `${form.weight} كجم` : '-'],
									],
									go: 1,
								},
								{
									title: 'المواصفات والحقول',
									icon: <Sparkles size={18} />,
									rows: [
										['المواصفات', form.specs.length ? `${form.specs.length} خاصية` : 'لا يوجد'],
										['رابط الفيديو', form.videoUrl || '-'],
									],
									go: 3,
								},
							].map(section => (
								<div key={section.title} className="pwx-card">
									<div className="pwx-card-head">
										<span className="pwx-card-ico">{section.icon}</span>
										<div className="pwx-rev-title"><h3>{section.title}</h3><small>{section.rows.length} عناصر</small></div>
										<button type="button" className="pwx-edit" onClick={() => setStep(section.go)}>تعديل</button>
									</div>
									{section.rows.map(([key, value]) => (
										<div key={key} className="pwx-rev-row"><span>{key}</span><b>{value}</b></div>
									))}
								</div>
							))}
						</>
					) : null}
					<div className="pwx-inline-nav">
						<button type="button" className="pwx-prev" disabled={step === 0} onClick={() => setStep(current => Math.max(0, current - 1))}>
							السابق
						</button>
						{step < STEPS.length - 1 ? (
							<button type="button" className="pwx-next" onClick={next}>التالي ←</button>
						) : (
							<button type="button" className="pwx-next" disabled={busy} onClick={() => void save()}>
								{busy ? 'جارٍ الحفظ…' : 'حفظ وخروج'}
							</button>
						)}
					</div>
				</div>

				<footer className="pwx-foot">
					<button type="button" className="pwx-prev" disabled={step === 0} onClick={() => setStep(current => Math.max(0, current - 1))}>
						السابق <ArrowRight size={15} />
					</button>
					{step < STEPS.length - 1 ? (
						<button type="button" className="pwx-next" onClick={next}>التالي</button>
					) : (
						<button type="button" className="pwx-next" disabled={busy} onClick={() => void save()}>
							{busy ? 'جارٍ الحفظ…' : 'حفظ وخروج'}
						</button>
					)}
				</footer>
			</div>
		</div>
	);
}
