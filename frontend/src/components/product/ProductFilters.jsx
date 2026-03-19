import { useSearchParams } from 'react-router-dom'
import { clsx } from 'clsx'
import { useCategories } from '@/hooks/useCategories'

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest' },
  { value: 'price_asc',  label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'popular',    label: 'Most Popular' },
]

export default function ProductFilters({ totalElements }) {
  const [params, setParams] = useSearchParams()
  const { categories } = useCategories()

  const set = (key, val) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (val) next.set(key, val); else next.delete(key)
      next.delete('page')
      return next
    })
  }

  const active = (key, val) => params.get(key) === String(val)

  return (
    <div className="flex flex-col gap-6">

      {/* Result count */}
      {totalElements !== undefined && (
        <p className="text-sm text-warmgray dark:text-dark-text/60">
          {totalElements} {totalElements === 1 ? 'product' : 'products'}
        </p>
      )}

      {/* Categories */}
      <div>
        <h3 className="font-serif text-sm text-charcoal dark:text-dark-text mb-3 uppercase tracking-widest">
          Category
        </h3>
        <ul className="space-y-1.5">
          <li>
            <button
              onClick={() => set('categoryId', '')}
              className={clsx('text-sm transition-colors',
                !params.get('categoryId')
                  ? 'text-terracotta font-medium'
                  : 'text-warmgray hover:text-charcoal dark:hover:text-dark-text'
              )}>
              All
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => set('categoryId', c.id)}
                className={clsx('text-sm transition-colors',
                  active('categoryId', c.id)
                    ? 'text-terracotta font-medium'
                    : 'text-warmgray hover:text-charcoal dark:hover:text-dark-text'
                )}>
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Sort */}
      <div>
        <h3 className="font-serif text-sm text-charcoal dark:text-dark-text mb-3 uppercase tracking-widest">
          Sort By
        </h3>
        <ul className="space-y-1.5">
          {SORT_OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                onClick={() => set('sort', opt.value)}
                className={clsx('text-sm transition-colors',
                  (params.get('sort') || 'newest') === opt.value
                    ? 'text-terracotta font-medium'
                    : 'text-warmgray hover:text-charcoal dark:hover:text-dark-text'
                )}>
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price range */}
      <div>
        <h3 className="font-serif text-sm text-charcoal dark:text-dark-text mb-3 uppercase tracking-widest">
          Price
        </h3>
        <div className="flex gap-2 items-center">
          <input
            type="number" placeholder="Min" min="0"
            defaultValue={params.get('minPrice') || ''}
            onBlur={(e) => set('minPrice', e.target.value)}
            className="input-clay w-full py-2 text-sm"
          />
          <span className="text-taupe">–</span>
          <input
            type="number" placeholder="Max" min="0"
            defaultValue={params.get('maxPrice') || ''}
            onBlur={(e) => set('maxPrice', e.target.value)}
            className="input-clay w-full py-2 text-sm"
          />
        </div>
      </div>
    </div>
  )
}
