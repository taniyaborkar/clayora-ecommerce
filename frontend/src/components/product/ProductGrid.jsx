import ProductCard from './ProductCard'
import Spinner from '@/components/ui/Spinner'

export default function ProductGrid({ products, loading, error }) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-warmgray dark:text-dark-text/60 text-sm">{error}</p>
      </div>
    )
  }

  if (!products?.length) {
    return (
      <div className="text-center py-20">
        <p className="font-serif text-2xl text-clay mb-2">No products found</p>
        <p className="text-sm text-warmgray dark:text-dark-text/60">Try adjusting your filters.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
