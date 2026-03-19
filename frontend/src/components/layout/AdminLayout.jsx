import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, FolderOpen, ShoppingBag,
  Users, Tag, BarChart2, HelpCircle, BookOpen, Settings, ChevronLeft, Menu
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuthStore } from '@/store/authStore'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard',  to: '/admin' },
  { icon: Package,         label: 'Products',   to: '/admin/products' },
  { icon: FolderOpen,      label: 'Categories', to: '/admin/categories' },
  { icon: ShoppingBag,     label: 'Orders',     to: '/admin/orders' },
  { icon: Users,           label: 'Users',      to: '/admin/users' },
  { icon: Tag,             label: 'Coupons',    to: '/admin/coupons' },
  { icon: BarChart2,       label: 'Reports',    to: '/admin/reports' },
  { icon: BookOpen,        label: 'FAQ',        to: '/admin/faq' },
  { icon: HelpCircle,      label: 'Support',    to: '/admin/support' },
  { icon: Settings,        label: 'Settings',   to: '/admin/settings' },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  const linkClass = ({ isActive }) => clsx(
    'flex items-center gap-3 px-3 py-2.5 rounded-input text-sm font-sans font-medium transition-all duration-200',
    isActive
      ? 'bg-terracotta/10 text-terracotta'
      : 'text-warmgray dark:text-dark-text/70 hover:bg-sand dark:hover:bg-dark-bg hover:text-charcoal dark:hover:text-dark-text'
  )

  return (
    <div className="flex min-h-screen bg-sand dark:bg-dark-bg">

      {/* Sidebar */}
      <aside className={clsx(
        'flex flex-col bg-cream dark:bg-dark-card border-r border-beige dark:border-dark-border',
        'transition-[width] duration-300 ease-in-out shrink-0',
        collapsed ? 'w-16' : 'w-60'
      )}>
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-beige dark:border-dark-border">
          {!collapsed && (
            <Link to="/" className="font-serif text-lg tracking-widest text-charcoal dark:text-dark-text uppercase">
              Clayora
            </Link>
          )}
          <button onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded hover:bg-sand dark:hover:bg-dark-bg text-warmgray transition-colors ml-auto">
            {collapsed ? <Menu size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ icon: Icon, label, to }) => (
            <NavLink key={to} to={to} end={to === '/admin'} className={linkClass}>
              <Icon size={18} strokeWidth={1.75} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-beige dark:border-dark-border space-y-2">
            <p className="text-xs text-taupe truncate">{user?.email}</p>
            <button onClick={handleLogout}
              className="text-xs text-warmgray hover:text-terracotta transition-colors">
              Sign out
            </button>
          </div>
        )}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-cream dark:bg-dark-card border-b border-beige dark:border-dark-border
                           flex items-center justify-between px-6 shrink-0">
          <h1 className="font-serif text-lg text-charcoal dark:text-dark-text">Admin Panel</h1>
          <span className="text-xs font-sans text-warmgray dark:text-dark-text/60 capitalize">
            {user?.role?.replace('_', ' ').toLowerCase()}
          </span>
        </header>
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
