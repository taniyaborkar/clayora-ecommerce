import { useState, useEffect, useCallback } from 'react'
import { Star, Send } from 'lucide-react'
import { reviewService } from '@/services/reviewService'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

function StarRow({ rating, onRate, interactive = false, size = 16 }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type={interactive ? 'button' : undefined}
          disabled={!interactive}
          onClick={() => interactive && onRate?.(n)}
          onMouseEnter={() => interactive && setHover(n)}
          onMouseLeave={() => interactive && setHover(0)}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
        >
          <Star
            size={size}
            strokeWidth={1.5}
            className={
              n <= (interactive ? hover || rating : rating)
                ? 'fill-amber-400 text-amber-400'
                : 'text-clay dark:text-dark-border'
            }
          />
        </button>
      ))}
    </div>
  )
}

function formatDate(val) {
  if (!val) return '—'
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2]) : new Date(val)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function ReviewSection({ productId, avgRating, reviewCount }) {
  const { isAuthenticated } = useAuthStore()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  // Form state
  const [showForm, setShowForm] = useState(false)
  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const load = useCallback(async (p = 0) => {
    setLoading(true)
    try {
      const data = await reviewService.getByProduct(productId, { page: p, size: 5 })
      setReviews(data.content)
      setTotalPages(data.totalPages)
      setPage(data.page)
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }, [productId])

  useEffect(() => { load(0) }, [load])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) { setFormError('Please select a star rating.'); return }
    if (!title.trim()) { setFormError('Please add a review title.'); return }
    setFormError('')
    setSubmitting(true)
    try {
      await reviewService.create(productId, { rating, title: title.trim(), body: body.trim() || null })
      setSubmitted(true)
      setShowForm(false)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit review.')
    } finally { setSubmitting(false) }
  }

  return (
    <div className="mt-12 pt-8 border-t border-beige dark:border-dark-border">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif text-xl text-charcoal dark:text-dark-text">
            Customer Reviews
          </h3>
          {reviewCount > 0 ? (
            <div className="flex items-center gap-2 mt-1">
              <StarRow rating={Math.round(avgRating || 0)} size={14} />
              <span className="text-xs text-warmgray dark:text-dark-text/60">
                {avgRating?.toFixed(1)} · {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          ) : (
            <p className="text-xs text-taupe mt-1">No reviews yet — be the first!</p>
          )}
        </div>
        {isAuthenticated && !submitted && (
          <Button
            variant="secondary"
            className="text-xs px-4"
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? 'Cancel' : 'Write a Review'}
          </Button>
        )}
      </div>

      {/* Write review form */}
      {showForm && (
        <form onSubmit={handleSubmit}
          className="mb-8 p-5 rounded-card bg-sand dark:bg-dark-card border border-beige dark:border-dark-border">
          <p className="text-sm font-medium text-charcoal dark:text-dark-text mb-4">Your Review</p>

          <div className="mb-3">
            <label className="label mb-1 block">Rating *</label>
            <StarRow rating={rating} onRate={setRating} interactive size={22} />
          </div>

          <div className="mb-3">
            <label className="label mb-1 block">Title *</label>
            <input
              className="input-clay w-full text-sm"
              placeholder="Summarise your experience…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150}
            />
          </div>

          <div className="mb-4">
            <label className="label mb-1 block">Details (optional)</label>
            <textarea
              className="input-clay w-full text-sm resize-none"
              rows={3}
              placeholder="Tell others more about the product…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          {formError && <p className="text-xs text-red-500 mb-3">{formError}</p>}

          <Button type="submit" loading={submitting} className="gap-2 text-sm">
            <Send size={14} /> Submit Review
          </Button>
        </form>
      )}

      {submitted && (
        <div className="mb-6 p-4 rounded-card bg-emerald-50 dark:bg-emerald-900/20 text-sm
                        text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          ✓ Thank you! Your review has been submitted and will appear after approval.
        </div>
      )}

      {/* Review list */}
      {loading ? (
        <div className="flex justify-center py-10"><Spinner /></div>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-taupe text-center py-8">
          No reviews yet.{isAuthenticated ? ' Share your thoughts!' : ' Sign in to leave a review.'}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {reviews.map((r) => (
            <div key={r.id}
              className="p-4 rounded-card bg-cream dark:bg-dark-card border border-beige dark:border-dark-border">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <StarRow rating={r.rating} size={13} />
                  <p className="font-medium text-sm text-charcoal dark:text-dark-text mt-1">{r.title}</p>
                </div>
                <span className="text-xs text-taupe shrink-0">{formatDate(r.createdAt)}</span>
              </div>
              {r.body && (
                <p className="text-sm text-warmgray dark:text-dark-text/70 leading-relaxed mb-2">
                  {r.body}
                </p>
              )}
              <p className="text-xs text-taupe">— {r.userFullName}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-3 mt-6">
          <Button variant="secondary" className="px-4 py-1.5 text-xs"
            disabled={page === 0} onClick={() => load(page - 1)}>
            Previous
          </Button>
          <span className="text-xs text-warmgray self-center">
            Page {page + 1} of {totalPages}
          </span>
          <Button variant="secondary" className="px-4 py-1.5 text-xs"
            disabled={page >= totalPages - 1} onClick={() => load(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
