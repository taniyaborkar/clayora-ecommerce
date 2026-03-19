import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, User, Menu, X, Search, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useThemeStore } from '@/store/themeStore'
import ThemeToggle from '@/components/ui/ThemeToggle'

// Premium category list
const SHOP_CATEGORIES = [
  { name: 'Vases & Vessels', slug: 'vases-vessels' },
  { name: 'Planters & Botanical', slug: 'planters-botanical' },
  { name: 'Tableware & Dining', slug: 'tableware-dining' },
  { name: 'Lighting & Ambiance', slug: 'lighting-ambiance' },
  { name: 'Home Accents', slug: 'home-accents' },
  { name: 'Wall Art', slug: 'wall-art' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false)
  const [mobileShopOpen, setMobileShopOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0))
  const initTheme = useThemeStore((s) => s.init)

  const isHomePage = location.pathname === '/'

  useEffect(() => { initTheme() }, [initTheme])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
    setMenuOpen(false)
  }

  const navLink = ({ isActive }) =>
    clsx('text-sm font-sans font-medium tracking-wide transition-colors duration-300 relative',
      isHomePage && !scrolled
        ? (isActive ? 'text-cream after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-terracotta after:rounded-full' : 'text-cream/70 hover:text-cream')
        : (isActive ? 'text-terracotta' : 'text-charcoal dark:text-dark-text hover:text-terracotta')
    )

  return (
    <header className={clsx(
      'fixed top-0 inset-x-0 z-50 transition-all duration-300',
      scrolled
        ? 'bg-cream/95 dark:bg-dark-bg/95 backdrop-blur-md shadow-card'
        : isHomePage ? 'bg-transparent' : 'bg-transparent'
    )}>
      <div className="mx-auto max-w-[1280px] px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className={clsx(
          "font-serif text-2xl tracking-[0.15em] uppercase transition-colors",
          isHomePage && !scrolled ? 'text-cream' : 'text-charcoal dark:text-dark-text'
        )}>
          Clayora
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/" className={navLink}>Home</NavLink>

          {/* Shop Dropdown */}
          <div
            className="relative group"
            onMouseEnter={() => setShopDropdownOpen(true)}
            onMouseLeave={() => setShopDropdownOpen(false)}
          >
            <button
              className={clsx(
                'text-sm font-sans font-medium tracking-wide transition-colors duration-300 relative flex items-center gap-1',
                isHomePage && !scrolled
                  ? 'text-cream/70 hover:text-cream'
                  : 'text-charcoal dark:text-dark-text hover:text-terracotta',
                location.pathname === '/shop' && (isHomePage && !scrolled
                  ? 'text-cream after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-terracotta after:rounded-full'
                  : 'text-terracotta')
              )}
            >
              Shop
              <ChevronDown
                size={14}
                className={clsx(
                  'transition-transform duration-300',
                  shopDropdownOpen && 'rotate-180'
                )}
              />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {shopDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute left-0 top-full mt-2 w-56 bg-[#FAF8F5] dark:bg-[#2A2622] rounded-xl shadow-card-hover py-2 overflow-hidden"
                >
                  <Link
                    to="/shop"
                    className="block px-5 py-2.5 text-sm font-sans text-[#5F5A55] dark:text-dark-text hover:bg-[#F4F1EC] dark:hover:bg-[#3A3530] hover:text-[#2E2E2E] dark:hover:text-cream transition-all duration-200"
                  >
                    All Products
                  </Link>
                  <div className="h-px bg-[#E8E1D8] dark:bg-[#3A3530] my-1" />
                  {SHOP_CATEGORIES.map((category) => (
                    <Link
                      key={category.slug}
                      to={`/shop?category=${category.slug}`}
                      className="block px-5 py-2.5 text-sm font-sans text-[#5F5A55] dark:text-dark-text hover:bg-[#F4F1EC] dark:hover:bg-[#3A3530] hover:text-[#2E2E2E] dark:hover:text-cream transition-all duration-200"
                    >
                      {category.name}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/faq" className={navLink}>About</NavLink>
          <NavLink to="/faq" className={navLink}>Contact</NavLink>
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-5">
          <Link to="/shop" aria-label="Search"
            className={clsx("hover:text-terracotta transition-colors",
              isHomePage && !scrolled ? 'text-cream/80' : 'text-charcoal dark:text-dark-text'
            )}>
            <Search size={20} strokeWidth={1.75} />
          </Link>
          <ThemeToggle isDark={isHomePage && !scrolled} />
          {isAuthenticated ? (
            <div className="relative group">
              <button className={clsx(
                "flex items-center gap-1.5 text-sm font-sans font-medium hover:text-terracotta transition-colors",
                isHomePage && !scrolled ? 'text-cream' : 'text-charcoal dark:text-dark-text'
              )}>
                <User size={20} strokeWidth={1.75} />
                <span>{user?.fullName?.split(' ')[0]}</span>
              </button>
              <div className="absolute right-0 top-full mt-2 w-44 bg-cream dark:bg-dark-card
                              rounded-card shadow-card-hover py-1 opacity-0 invisible
                              group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <Link to="/account" className="block px-4 py-2.5 text-sm hover:bg-sand dark:hover:bg-dark-bg
                                               text-charcoal dark:text-dark-text">
                  My Account
                </Link>
                <Link to="/account/orders" className="block px-4 py-2.5 text-sm hover:bg-sand dark:hover:bg-dark-bg
                                                       text-charcoal dark:text-dark-text">
                  My Orders
                </Link>
                {['EDITOR', 'SUPER_ADMIN'].includes(user?.role) && (
                  <Link to="/admin" className="block px-4 py-2.5 text-sm hover:bg-sand dark:hover:bg-dark-bg
                                               text-terracotta font-medium">
                    Admin Panel
                  </Link>
                )}
                <button onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-sand dark:hover:bg-dark-bg
                             text-charcoal dark:text-dark-text border-t border-beige dark:border-dark-border mt-1">
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className={clsx(
              "text-sm font-sans font-medium hover:text-terracotta transition-colors",
              isHomePage && !scrolled ? 'text-cream' : 'text-charcoal dark:text-dark-text'
            )}>
              Sign in
            </Link>
          )}
          <Link to="/cart" aria-label="Cart"
            className={clsx("relative hover:text-terracotta transition-colors",
              isHomePage && !scrolled ? 'text-cream/80' : 'text-charcoal dark:text-dark-text'
            )}>
            <ShoppingCart size={20} strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full
                               bg-terracotta text-cream text-[9px] font-bold
                               flex items-center justify-center leading-none">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button className={clsx(
          "md:hidden transition-colors",
          isHomePage && !scrolled ? 'text-cream' : 'text-charcoal dark:text-dark-text'
        )}
          onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden bg-cream dark:bg-dark-bg border-t border-beige dark:border-dark-border overflow-hidden"
          >
            <nav className="flex flex-col px-6 py-4 gap-1">
              <NavLink to="/" onClick={() => setMenuOpen(false)}
                className="py-2.5 text-sm font-medium text-charcoal dark:text-dark-text">
                Home
              </NavLink>

              {/* Mobile Shop Accordion */}
              <div>
                <button
                  onClick={() => setMobileShopOpen(!mobileShopOpen)}
                  className="w-full flex items-center justify-between py-2.5 text-sm font-medium text-charcoal dark:text-dark-text"
                >
                  <span>Shop</span>
                  <ChevronDown
                    size={16}
                    className={clsx(
                      'transition-transform duration-300',
                      mobileShopOpen && 'rotate-180'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {mobileShopOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="pl-4 overflow-hidden"
                    >
                      <Link
                        to="/shop"
                        onClick={() => setMenuOpen(false)}
                        className="block py-2 text-sm text-warmgray dark:text-dark-text/70"
                      >
                        All Products
                      </Link>
                      {SHOP_CATEGORIES.map((category) => (
                        <Link
                          key={category.slug}
                          to={`/shop?category=${category.slug}`}
                          onClick={() => setMenuOpen(false)}
                          className="block py-2 text-sm text-warmgray dark:text-dark-text/70"
                        >
                          {category.name}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <NavLink to="/faq" onClick={() => setMenuOpen(false)}
                className="py-2.5 text-sm font-medium text-charcoal dark:text-dark-text">
                About
              </NavLink>
              <NavLink to="/faq" onClick={() => setMenuOpen(false)}
                className="py-2.5 text-sm font-medium text-charcoal dark:text-dark-text">
                Contact
              </NavLink>

              <div className="border-t border-beige dark:border-dark-border my-2" />
              {isAuthenticated ? (
                <>
                  <Link to="/account" onClick={() => setMenuOpen(false)}
                    className="py-2.5 text-sm font-medium text-charcoal dark:text-dark-text">
                    My Account
                  </Link>
                  <button onClick={handleLogout}
                    className="text-left py-2.5 text-sm font-medium text-charcoal dark:text-dark-text">
                    Sign out
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)}
                  className="py-2.5 text-sm font-medium text-terracotta">
                  Sign in
                </Link>
              )}
              <div className="border-t border-beige dark:border-dark-border my-2" />
              <div className="flex items-center justify-between py-1.5">
                <span className="text-sm text-warmgray dark:text-dark-text/70">Dark mode</span>
                <ThemeToggle />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
