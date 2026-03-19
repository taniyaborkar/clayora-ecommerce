import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute, GuestRoute, AdminRoute, SuperAdminRoute } from './ProtectedRoute'
import MainLayout from '@/components/layout/MainLayout'
import AdminLayout from '@/components/layout/AdminLayout'
import Spinner from '@/components/ui/Spinner'

// ── Page imports ───────────────────────────────────────────
// Auth
const LoginPage          = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage       = lazy(() => import('@/pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const ResetPasswordPage  = lazy(() => import('@/pages/auth/ResetPasswordPage'))

// Storefront
const HomePage           = lazy(() => import('@/pages/HomePage'))
const ProductListingPage = lazy(() => import('@/pages/shop/ProductListingPage'))
const ProductDetailPage  = lazy(() => import('@/pages/shop/ProductDetailPage'))

// Cart / Checkout
const CartPage               = lazy(() => import('@/pages/CartPage'))
const CheckoutPage           = lazy(() => import('@/pages/CheckoutPage'))
const OrderConfirmationPage  = lazy(() => import('@/pages/OrderConfirmationPage'))

// Account
const AccountProfilePage       = lazy(() => import('@/pages/account/AccountProfilePage'))
const AccountOrdersPage        = lazy(() => import('@/pages/account/AccountOrdersPage'))
const AccountTicketsPage       = lazy(() => import('@/pages/account/AccountTicketsPage'))
const AccountTicketDetailPage  = lazy(() => import('@/pages/account/AccountTicketDetailPage'))

// Admin
const AdminDashboardPage    = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminProductsPage     = lazy(() => import('@/pages/admin/products/AdminProductsPage'))
const AdminProductFormPage  = lazy(() => import('@/pages/admin/products/AdminProductFormPage'))
const AdminCategoriesPage   = lazy(() => import('@/pages/admin/categories/AdminCategoriesPage'))
const AdminCategoryFormPage = lazy(() => import('@/pages/admin/categories/AdminCategoryFormPage'))
const AdminOrdersPage       = lazy(() => import('@/pages/admin/orders/AdminOrdersPage'))
const AdminOrderDetailPage  = lazy(() => import('@/pages/admin/orders/AdminOrderDetailPage'))
const AdminCouponsPage      = lazy(() => import('@/pages/admin/coupons/AdminCouponsPage'))
const AdminCouponFormPage   = lazy(() => import('@/pages/admin/coupons/AdminCouponFormPage'))
const AdminUsersPage        = lazy(() => import('@/pages/admin/users/AdminUsersPage'))
const AdminReportsPage      = lazy(() => import('@/pages/admin/reports/AdminReportsPage'))
const AdminFaqPage          = lazy(() => import('@/pages/admin/faq/AdminFaqPage'))
const AdminFaqFormPage      = lazy(() => import('@/pages/admin/faq/AdminFaqFormPage'))
const AdminSupportPage      = lazy(() => import('@/pages/admin/support/AdminSupportPage'))
const AdminTicketDetailPage = lazy(() => import('@/pages/admin/support/AdminTicketDetailPage'))

// Public misc
const FaqPage = lazy(() => import('@/pages/FaqPage'))

// 404
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

// ── Loader ─────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
}

function S(Component) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  )
}

// ── Router ─────────────────────────────────────────────────
export const router = createBrowserRouter([

  // ── Storefront (Navbar + Footer layout) ─────────────────
  {
    element: <MainLayout />,
    children: [
      { path: '/',               element: S(HomePage) },
      { path: '/shop',           element: S(ProductListingPage) },
      { path: '/products/:slug', element: S(ProductDetailPage) },
      { path: '/cart',                        element: <ProtectedRoute>{S(CartPage)}</ProtectedRoute> },
      { path: '/checkout',                    element: <ProtectedRoute>{S(CheckoutPage)}</ProtectedRoute> },
      { path: '/order-confirmation/:orderId', element: <ProtectedRoute>{S(OrderConfirmationPage)}</ProtectedRoute> },
      { path: '/faq',                         element: S(FaqPage) },
    ],
  },

  // ── Auth (own AuthLayout per page, guests only) ──────────
  { path: '/login',           element: <GuestRoute>{S(LoginPage)}</GuestRoute> },
  { path: '/register',        element: <GuestRoute>{S(RegisterPage)}</GuestRoute> },
  { path: '/forgot-password', element: <GuestRoute>{S(ForgotPasswordPage)}</GuestRoute> },
  { path: '/reset-password',  element: <GuestRoute>{S(ResetPasswordPage)}</GuestRoute> },

  // ── Admin (sidebar layout, role-guarded) ─────────────────
  {
    path: '/admin',
    element: <AdminRoute><AdminLayout /></AdminRoute>,
    children: [
      { index: true,               element: S(AdminDashboardPage) },
      { path: 'products',          element: S(AdminProductsPage) },
      { path: 'products/new',      element: S(AdminProductFormPage) },
      { path: 'products/:id/edit', element: S(AdminProductFormPage) },
      { path: 'categories',          element: S(AdminCategoriesPage) },
      { path: 'categories/new',      element: S(AdminCategoryFormPage) },
      { path: 'categories/:id/edit', element: S(AdminCategoryFormPage) },
      { path: 'orders',              element: S(AdminOrdersPage) },
      { path: 'orders/:id',          element: S(AdminOrderDetailPage) },
      { path: 'coupons',             element: S(AdminCouponsPage) },
      { path: 'coupons/new',         element: S(AdminCouponFormPage) },
      { path: 'coupons/:id/edit',    element: S(AdminCouponFormPage) },
      { path: 'users',               element: <SuperAdminRoute>{S(AdminUsersPage)}</SuperAdminRoute> },
      { path: 'reports',             element: S(AdminReportsPage) },
      { path: 'faq',                 element: S(AdminFaqPage) },
      { path: 'faq/new',             element: S(AdminFaqFormPage) },
      { path: 'faq/:id/edit',        element: S(AdminFaqFormPage) },
      { path: 'support',             element: S(AdminSupportPage) },
      { path: 'support/:id',         element: S(AdminTicketDetailPage) },
    ],
  },

  // ── Account (authenticated users only) ───────────────────
  {
    path: '/account',
    element: <ProtectedRoute><MainLayout /></ProtectedRoute>,
    children: [
      { index: true,    element: S(AccountProfilePage) },
      { path: 'orders',             element: S(AccountOrdersPage) },
      { path: 'tickets',            element: S(AccountTicketsPage) },
      { path: 'tickets/:ticketId',  element: S(AccountTicketDetailPage) },
    ],
  },

  // ── 404 ──────────────────────────────────────────────────
  { path: '*', element: S(NotFoundPage) },
])
