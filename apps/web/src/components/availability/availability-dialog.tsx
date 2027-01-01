import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
	CircleCheck,
	CircleX,
	ImageUp,
	MessageCircle,
	RefreshCw,
	ScanSearch,
	X,
} from 'lucide-react';
import {
	MATCH_THRESHOLD,
	compareImageSignatures,
	type AvailabilityProduct,
} from '@/lib/availability';
import { signatureFromObjectUrl, signatureFromRemoteUrl } from '@/lib/image-signature';
import { fill, useI18n } from '@/lib/i18n';
import { contact } from '@/constants/brand';

const MAX_FILE_BYTES = 8 * 1024 * 1024;

type AvailabilityDialogProps = {
	open: boolean;
	onClose: () => void;
};

type AvailabilityResult =
	| { kind: 'available' | 'out-of-stock'; product: AvailabilityProduct }
	| { kind: 'not-found' };

type Phase = 'form' | 'checking' | 'done' | 'error';

export function AvailabilityDialog({ open, onClose }: AvailabilityDialogProps) {
	const { t } = useI18n();
	const [file, setFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [fileError, setFileError] = useState('');
	const [phase, setPhase] = useState<Phase>('form');
	const [result, setResult] = useState<AvailabilityResult | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [notifyEmail, setNotifyEmail] = useState('');
	const [notifyDone, setNotifyDone] = useState(false);
	const [notifyBusy, setNotifyBusy] = useState(false);

	const fileInputRef = useRef<HTMLInputElement>(null);
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	useEffect(() => {
		return () => {
			if (previewUrl) {
				URL.revokeObjectURL(previewUrl);
			}
		};
	}, [previewUrl]);

	const resetForm = useCallback(() => {
		setFile(null);
		setPreviewUrl(null);
		setFileError('');
		setPhase('form');
		setResult(null);
		setIsDragging(false);
	}, []);

	const handleClose = useCallback(() => {
		resetForm();
		onCloseRef.current();
	}, [resetForm]);

	useEffect(() => {
		if (!open) {
			return;
		}

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				handleClose();
			}
		};

		document.addEventListener('keydown', onKeyDown);
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		closeButtonRef.current?.focus();

		return () => {
			document.removeEventListener('keydown', onKeyDown);
			document.body.style.overflow = previousOverflow;
		};
	}, [open, handleClose]);

	const pickFile = (next: File | null | undefined) => {
		if (!next) {
			return;
		}

		if (!next.type.startsWith('image/')) {
			setFileError(t('availFileType', 'يرجى اختيار صورة بصيغة PNG أو JPG أو WEBP.'));
			return;
		}

		if (next.size > MAX_FILE_BYTES) {
			setFileError(t('availFileSize', 'حجم الصورة كبير جدًا. الحد الأقصى 8 ميجابايت.'));
			return;
		}

		setFileError('');
		setPhase('form');
		setResult(null);
		setFile(next);
		setPreviewUrl(URL.createObjectURL(next));
	};

	const removeFile = () => {
		setFile(null);
		setPreviewUrl(null);
		setFileError('');
		setPhase('form');
		setResult(null);
	};

	const runCheck = async () => {
		if (phase === 'checking') {
			return;
		}

		if (!file || !previewUrl) {
			setFileError(t('availPickFirst', 'ارفعي صورة المنتج أولًا.'));
			return;
		}

		setPhase('checking');
		setResult(null);

		try {
			const uploaded = await signatureFromObjectUrl(previewUrl);
			const response = await fetch('/api/availability', { headers: { Accept: 'application/json' } });

			if (!response.ok) {
				throw new Error(`catalog-${response.status}`);
			}

			const data = (await response.json()) as { products?: AvailabilityProduct[] };
			const products = Array.isArray(data.products) ? data.products : [];

			const candidates = await Promise.all(
				products.map(async product => {
					const signatures = await Promise.all(
						product.images.map(url => signatureFromRemoteUrl(url).catch(() => null)),
					);
					let best = -1;

					for (const signature of signatures) {
						if (signature) {
							best = Math.max(best, compareImageSignatures(uploaded, signature));
						}
					}

					return { product, score: best };
				}),
			);

			const best = candidates
				.filter(candidate => candidate.score >= 0)
				.sort((a, b) => b.score - a.score)[0];

			if (!best || best.score < MATCH_THRESHOLD) {
				setResult({ kind: 'not-found' });
			} else if (!best.product.available) {
				setResult({ kind: 'out-of-stock', product: best.product });
			} else {
				setResult({ kind: 'available', product: best.product });
			}

			setPhase('done');
		} catch {
			setPhase('error');
		}
	};

	if (!open) {
		return null;
	}

	const product = result && 'product' in result ? result.product : null;
	const isAvailable = result?.kind === 'available';
	const statusClass = isAvailable ? 'ok' : result?.kind === 'not-found' ? 'warn' : 'no';

	const whatsappHref = (() => {
		const title = product?.title ?? '';
		const message = title
			? fill(t('availWhatsappProduct', 'مرحبًا، أود الاستفسار عن توفر «{title}» في مخاوير العين.'), { title })
			: t('availWhatsappGeneric', 'مرحبًا، أود الاستفسار عن توفر تصميم في مخاوير العين.');

		return `${contact.whatsapp}?text=${encodeURIComponent(message)}`;
	})();

	return (
		<div
			className="avail-overlay"
			role="presentation"
			onMouseDown={event => {
				if (event.target === event.currentTarget) {
					handleClose();
				}
			}}
		>
			<div className="avail-modal" role="dialog" aria-modal="true" aria-labelledby="availability-title">
				<div className="avail-head">
					<div>
						<span className="avail-eyebrow">{t('customerService', 'خدمة الزبائن')}</span>
						<h2 id="availability-title">{t('availability', 'تحقق من توفر المنتج')}</h2>
					</div>
					<button
						ref={closeButtonRef}
						type="button"
						className="icon-btn"
						aria-label={t('availClose', 'إغلاق نافذة التحقق من التوفر')}
						onClick={handleClose}
					>
						<X size={20} strokeWidth={1.5} />
					</button>
				</div>

				<div className="avail-body">
					{phase === 'done' && result ? (
						<div className="avail-result" role="status" aria-live="polite">
							<div className={`avail-status-icon ${statusClass}`}>
								{isAvailable ? (
									<CircleCheck size={32} strokeWidth={1.5} />
								) : (
									<CircleX size={32} strokeWidth={1.5} />
								)}
							</div>

							{result.kind === 'available' && (
								<>
									<h3>{t('availAvailableTitle', 'التصميم متوفر الآن')}</h3>
									<p>{t('availAvailableText', 'وجدنا هذا التصميم في تشكيلة مخاوير العين، وهو متوفر للطلب الآن.')}</p>
								</>
							)}

							{result.kind === 'out-of-stock' && (
								<>
									<h3>{t('unavailableTag', 'غير متوفر حاليًا')}</h3>
									<p>
										{t('availOutText', 'التصميم موجود ضمن تشكيلتنا لكنه نفد من المخزون حاليًا. تواصلي معنا عبر واتساب لمعرفة موعد توفره أو لاقتراح تصميم مشابه.')}
									</p>
								</>
							)}

							{result.kind === 'not-found' && (
								<>
									<h3>{t('availNotFoundTitle', 'لم نعثر على التصميم في تشكيلتنا')}</h3>
									<p>
										{t('availNotFoundText', 'قد يكون التصميم غير متوفر حاليًا أو أن الصورة غير واضحة. جرّبي صورة أوضح، أو أرسلي الصورة لنا عبر واتساب وسنساعدك في البحث.')}
									</p>
								</>
							)}

							{product && (
								<div className="avail-product">
									{product.image && (
										<img src={product.image} alt={product.title} width={76} height={92} />
									)}
									<div className="avail-product-info">
										<h4>{product.title}</h4>
										{product.price && (
											<span className="price" dir="ltr">
												{product.price}
											</span>
										)}
										<span className={`avail-tag ${product.available ? 'ok' : 'no'}`}>
											{product.available ? t('inStock', 'متوفر في المخزون') : t('unavailableTag', 'غير متوفر حاليًا')}
										</span>
									</div>
								</div>
							)}

							<div className="avail-actions">
								{result.kind === 'available' && product && (
									<Link
										to={`/product/${product.urlHandle}`}
										className="button gold"
										onClick={handleClose}
									>
										{t('availViewProduct', 'عرض المنتج والطلب')}
									</Link>
								)}

								{result.kind === 'not-found' && (
									<a
										className="button dark"
										href={whatsappHref}
										target="_blank"
										rel="noopener noreferrer"
									>
										<MessageCircle size={16} />
										{t('availSendImage', 'أرسلي الصورة عبر واتساب')}
									</a>
								)}

								{result.kind === 'out-of-stock' && (
									<a
										className="button dark"
										href={whatsappHref}
										target="_blank"
										rel="noopener noreferrer"
									>
										<MessageCircle size={16} />
										{t('availSendImage', 'أرسلي الصورة عبر واتساب')}
									</a>
								)}

								{result.kind === 'out-of-stock' && (
									<div className="avail-notify">
										{notifyDone ? (
											<p role="status" className="avail-notify-done">تم تسجيلك ✓ سنرسل لك إشعار على البريد عند توفر المنتج.</p>
										) : (
											<form
												className="avail-notify-form"
												onSubmit={async event => {
													event.preventDefault();
													if (!notifyEmail.trim() || !product) return;
													setNotifyBusy(true);
													try {
														const response = await fetch('/api/stock-notify', {
															method: 'POST',
															headers: { 'Content-Type': 'application/json' },
															body: JSON.stringify({
																productId: product.id,
																productTitle: product.title,
																handle: product.urlHandle ?? '',
																email: notifyEmail.trim(),
															}),
														});
														setNotifyDone(response.ok);
													} finally {
														setNotifyBusy(false);
													}
												}}
											>
												<b>هل تريد إعلامك عند التوفر؟</b>
												<div className="avail-notify-row">
													<input
														type="email"
														required
														dir="ltr"
														placeholder="example@email.com"
														aria-label="البريد الإلكتروني"
														value={notifyEmail}
														onChange={event => setNotifyEmail(event.target.value)}
													/>
													<button type="submit" className="button gold" disabled={notifyBusy}>
														{notifyBusy ? 'جارٍ التسجيل…' : 'أعلمني عند التوفر'}
													</button>
												</div>
											</form>
										)}
										<Link to="/shop" className="button outline" onClick={handleClose}>
											{t('browseShop', 'تصفّحي المتجر')}
										</Link>
									</div>
								)}
							</div>

							<button type="button" className="avail-secondary" onClick={removeFile}>
								{result.kind === 'available' ? t('availCheckAnother', 'تحقق من صورة أخرى') : t('availTryAnother', 'تجربة صورة أخرى')}
							</button>
						</div>
					) : (
						<>
							<p className="avail-intro">
								{t('availIntro', 'ارفعي صورة القطعة التي أعجبتك، وسنطابق الصورة مع تشكيلة مخاوير العين ونخبرك مباشرة إن كانت متوفرة للطلب.')}
							</p>

							<div className="avail-field">
								<span className="avail-label">
									<ImageUp size={15} strokeWidth={1.6} />
									{t('availProductImage', 'صورة المنتج')}
								</span>

								{previewUrl ? (
									<div
										className={`avail-drop has-preview${isDragging ? ' is-dragging' : ''}`}
										onDragOver={event => {
											event.preventDefault();
											setIsDragging(true);
										}}
										onDragLeave={() => setIsDragging(false)}
										onDrop={event => {
											event.preventDefault();
											setIsDragging(false);
											pickFile(event.dataTransfer.files?.[0]);
										}}
									>
										<div className="avail-preview">
											<img src={previewUrl} alt={t('availPreviewAlt', 'معاينة صورة المنتج المرفوعة')} />
											<div className="avail-preview-actions">
												<button
													type="button"
													className="avail-chip-btn"
													onClick={() => fileInputRef.current?.click()}
												>
													<RefreshCw size={12} />
													{t('availChangeImage', 'تغيير الصورة')}
													</button>
													<button type="button" className="avail-chip-btn" onClick={removeFile}>
													<X size={13} />
													{t('removeItem', 'إزالة')}
													</button>
											</div>
										</div>
									</div>
								) : (
									<label
										htmlFor="availability-file-input"
										className={`avail-drop${isDragging ? ' is-dragging' : ''}`}
										onDragOver={event => {
											event.preventDefault();
											setIsDragging(true);
										}}
										onDragLeave={() => setIsDragging(false)}
										onDrop={event => {
											event.preventDefault();
											setIsDragging(false);
											pickFile(event.dataTransfer.files?.[0]);
										}}
									>
										<ImageUp size={26} strokeWidth={1.4} />
										<strong>{t('availDropTitle', 'اضغطي لرفع صورة المنتج')}</strong>
										<span>{t('availDropHint', 'أو اسحبي الصورة وأفلتيها هنا · PNG أو JPG أو WEBP · حتى 8 ميجابايت')}</span>
									</label>
								)}

								<input
									ref={fileInputRef}
									id="availability-file-input"
									className="sr-only"
									type="file"
									accept="image/png,image/jpeg,image/webp,image/*"
									aria-label={t('availUploadAria', 'رفع صورة المنتج')}
									onChange={event => {
										pickFile(event.target.files?.[0]);
										event.target.value = '';
									}}
								/>

								{fileError && (
									<p className="avail-error" role="alert">
										{fileError}
									</p>
								)}
							</div>

							{phase === 'error' && (
								<>
									<p className="avail-error" role="alert">
										{t('availErrorText', 'تعذّر إكمال التحقق الآن. تأكدي من اتصالك بالإنترنت ثم حاولي مرة أخرى.')}
									</p>
									<a
										className="button dark avail-wa-fallback"
										href={whatsappHref}
										target="_blank"
										rel="noopener noreferrer"
									>
										<MessageCircle size={16} />
										{t('availSendImage', 'أرسلي الصورة عبر واتساب')}
									</a>
								</>
							)}

							<button
								type="button"
								className="avail-submit"
								disabled={phase === 'checking'}
								onClick={runCheck}
							>
								{phase === 'checking' ? (
									<>
										<span className="avail-spinner" aria-hidden />
										{t('availChecking', 'جارٍ فحص الصورة والتوفر...')}
									</>
								) : (
									<>
										<ScanSearch size={18} strokeWidth={1.6} />
										{t('checkAvailability', 'تحقق من التوفر')}
									</>
								)}
							</button>

							<p className="avail-note">
								{t('availNote', 'نطابق صورة المنتج مع تشكيلة مخاوير العين ونتحقق من توفرها للطلب. لا تُحفظ صورتك لدى المتجر.')}
							</p>
						</>
					)}
				</div>
			</div>
		</div>
	);
}
