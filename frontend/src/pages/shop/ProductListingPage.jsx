import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useProducts } from '@/hooks/useProducts'
import ProductGrid from '@/components/product/ProductGrid'
import ProductFilters from '@/components/product/ProductFilters'
import Button from '@/components/ui/Button'
import { useSeoMeta } from '@/hooks/useSeoMeta'

export default function ProductListingPage() {
  useSeoMeta('Shop', 'Browse all premium ceramic artistry digital downloads.')
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFilters, setMobileFilters] = useState(false)
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')

  const queryParams = Object.fromEntries(searchParams.entries())
  const { data, loading, error } = useProducts(queryParams)

  // Sync URL → params reactively
  useEffect(() => {
    setSearchInput(searchParams.get('search') || '')
  }, [searchParams])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (searchInput.trim()) next.set('search', searchInput.trim())
      else next.delete('search')
      next.delete('page')
      return next
    })
  }

  const goToPage = (page) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('page', page)
      return next
    })
  }

  const currentPage = parseInt(searchParams.get('page') || '0')

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12">

      {/* Page title */}
      <div className="mb-10">
        <p className="text-xs font-sans tracking-[0.3em] uppercase text-terracotta mb-2">
          Digital Downloads
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal dark:text-dark-text">
          The Collection
        </h1>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-10 max-w-lg">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products…"
            className="input-clay pl-10 py-2.5 text-sm"
          />
          {searchInput && (
            <button type="button" onClick={() => {
              setSearchInput('')
              setSearchParams((prev) => { const n = new URLSearchParams(prev); n.delete('search'); return n })
            }} className="absolute right-3 top-1/2 -translate-y-1/2 text-taupe hover:text-charcoal">
              <X size={15} />
            </button>
          )}
        </div>
        <Button type="submit" variant="secondary" className="px-5 py-2.5 text-sm">Search</Button>
      </form>

      <div className="flex gap-10">
        {/* Sidebar filters — desktop */}
        <aside className="hidden lg:block w-52 shrink-0">
          <ProductFilters totalElements={data?.totalElements} />
        </aside>

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          {/* Mobile filter toggle */}
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <p className="text-sm text-warmgray">{data?.totalElements ?? 0} products</p>
            <Button variant="ghost" onClick={() => setMobileFilters(true)} className="gap-2">
              <SlidersHorizontal size={15} /> Filters
            </Button>
          </div>

          <ProductGrid
            products={data?.content}
            loading={loading}
            error={error}
          />

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12">
              <Button
                variant="secondary"
                disabled={data.first}
                onClick={() => goToPage(currentPage - 1)}
                className="px-5 py-2 text-sm"
              >
                Previous
              </Button>
              <span className="text-sm font-sans text-warmgray dark:text-dark-text/60 px-4">
                Page {currentPage + 1} of {data.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={data.last}
                onClick={() => goToPage(currentPage + 1)}
                className="px-5 py-2 text-sm"
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-charcoal/40" onClick={() => setMobileFilters(false)} />
          <div className="relative ml-auto w-72 bg-cream dark:bg-dark-card h-full p-6 overflow-y-auto shadow-card-hover">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-lg text-charcoal dark:text-dark-text">Filters</h2>
              <button onClick={() => setMobileFilters(false)}>
                <X size={20} className="text-warmgray" />
              </button>
            </div>
            <ProductFilters totalElements={data?.totalElements} />
          </div>
        </div>
      )}
    </div>
  )
}
