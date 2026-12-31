import { useState, type FormEvent } from 'react';
import type { Product } from '@/api/ecommerce-api';
import { useProductReviews } from '@/hooks/use-product-reviews';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { fill, useI18n } from '@/lib/i18n';

export function ProductReviews({ product }: { product: Product }) {
	const reviews = useProductReviews({ productId: product.id, reviewsAnalytics: product.reviews_analytics });
	const { t } = useI18n();
	const [message, setMessage] = useState('');

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		setMessage('');

		try {
			const result = await reviews.submit({
				email: String(data.get('email')),
				rating: Number(data.get('rating')),
				reviewerName: String(data.get('name')),
				comment: String(data.get('comment')),
			});

			setMessage(
				result === 'pending'
					? t('reviewPending', 'شكرًا لكِ، يظهر تقييمك بعد مراجعته.')
					: result === 'already_reviewed'
						? t('reviewAlready', 'تم إرسال تقييم لهذا المنتج من هذا البريد سابقًا.')
						: t('reviewPublished', 'شكرًا لكِ، تم نشر تقييمك.'),
			);
		} catch {
			setMessage(t('reviewFailed', 'تعذّر إرسال التقييم. يرجى المحاولة مجددًا.'));
		}
	}

	return (
		<>
			{reviews.isEnabled && (
				<section className="reviews-section">
					<div className="section-head">
						<h2>{t('reviewsTitle', 'التقييمات')}</h2>
						<div className="rule" />
					</div>

					<div className="review-prompt">
						<span>
							{reviews.summary && reviews.summary.total > 0
								? `${reviews.summary.average} ${t('outOfFive', 'من 5')} · ${reviews.summary.total} ${t('reviewsCount', 'تقييمات')}`
								: t('reviewPrompt', 'شاركي تجربتك مع المتسوقات')}
						</span>
						<button type="button" onClick={() => reviews.setIsFormOpen(true)}>
							{t('writeReview', 'أضيفي تقييمك')}
						</button>
					</div>

					{reviews.reviews.length === 0 ? (
						<p className="review-empty">{t('firstReview', 'كوني أول من يشارك رأيه في هذا المخور.')}</p>
					) : (
						reviews.reviews.map(review => (
							<article key={review.id} className="review">
								<div className="review-head">
									<b>{review.reviewer_name || t('shopper', 'متسوقة')}</b>
									<span className="review-stars">{'★'.repeat(Math.max(1, Math.min(5, review.rating)))}</span>
								</div>
								{review.comment && <p>{review.comment}</p>}
							</article>
						))
					)}

					{message && (
						<p role="status" style={{ marginTop: 18, fontSize: 13, color: 'var(--muted)' }}>
							{message}
						</p>
					)}
				</section>
			)}

			<Dialog open={reviews.isFormOpen} onOpenChange={reviews.setIsFormOpen}>
				<DialogContent dir="rtl" className="review-dialog">
					<DialogTitle>{fill(t('reviewFor', 'تقييم {title}'), { title: product.title })}</DialogTitle>
					<DialogDescription>{t('reviewDialogText', 'شاركي تجربتك. بريدك الإلكتروني لا يُعرض للزوار.')}</DialogDescription>
					<form
						onSubmit={submit}
						key={`${reviews.prefill.email}-${reviews.prefill.rating}`}
						className="review-form"
					>
						<label>
							{t('ratingLabel', 'التقييم')}
							<select name="rating" required defaultValue={reviews.prefill.rating || 5}>
								{[5, 4, 3, 2, 1].map(n => (
									<option value={n} key={n}>
										{fill(t('ratingOutOfFive', '{value} من 5'), { value: n })}
									</option>
								))}
							</select>
						</label>
						<label>
							{t('nameLabel', 'الاسم')}
							<input name="name" maxLength={255} defaultValue={reviews.prefill.reviewerName} />
						</label>
						<label>
							{t('emailLabel', 'البريد الإلكتروني')}
							<input type="email" name="email" required defaultValue={reviews.prefill.email} />
						</label>
						<label>
							{t('commentLabel', 'رأيك في المخور')}
							<textarea name="comment" maxLength={1000} />
						</label>
						<button type="submit" className="add-btn" disabled={reviews.isSubmitting}>
							{reviews.isSubmitting ? t('submitting', 'جارٍ الإرسال…') : t('submitReview', 'إرسال التقييم')}
						</button>
					</form>
				</DialogContent>
			</Dialog>
		</>
	);
}
