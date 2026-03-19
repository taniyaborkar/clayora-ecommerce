import { Heart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useWishlistStore } from '@/store/wishlistStore'

export default function WishlistButton({ productId, className = '', size = 18 }) {
  const { isAuthenticated } = useAuthStore()
  const { isWishlisted, toggle } = useWishlistStore()
  const navigate = useNavigate()

  const wishlisted = isWishlisted(productId)

  const handleClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    toggle(productId)
  }

  return (
    <button
      onClick={handleClick}
      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`transition-colors ${className}`}
    >
      <Heart
        size={size}
        strokeWidth={1.75}
        className={wishlisted
          ? 'fill-terracotta text-terracotta'
          : 'text-warmgray hover:text-terracotta'
        }
      />
    </button>
  )
}
