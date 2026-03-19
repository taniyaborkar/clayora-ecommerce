import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

// Redirect unauthenticated users to /login
export function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}

// Redirect authenticated users away from auth pages
export function GuestRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }
  return children
}

// Redirect non-admin users away from /admin/*
export function AdminRoute({ children }) {
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  const isAdmin = ['EDITOR', 'SUPER_ADMIN'].includes(user?.role)
  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}

// Redirect non-SUPER_ADMIN users away from sensitive admin pages (user management, settings)
export function SuperAdminRoute({ children }) {
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (user?.role !== 'SUPER_ADMIN') {
    return <Navigate to="/admin" replace />
  }

  return children
}
