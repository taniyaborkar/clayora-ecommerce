import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag, Users, DollarSign, BarChart2 } from 'lucide-react'
import { adminReportsService } from '@/services/adminReportsService'

function fmt(num) {
  return num != null ? Number(num).toLocaleString('en-IN') : '—'
}

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    adminReportsService.getSummary().then(setSummary).catch(() => {})
  }, [])

  const cards = [
    { icon: Package,     label: 'Total Products',  value: fmt(summary?.totalProducts), color: 'text-terracotta' },
    { icon: ShoppingBag, label: 'Total Orders',     value: fmt(summary?.totalOrders),   color: 'text-olive' },
    { icon: Users,       label: 'Registered Users', value: fmt(summary?.totalUsers),    color: 'text-clay' },
    { icon: DollarSign,  label: 'Total Revenue',    value: summary != null ? `₹${fmt(summary.totalRevenue)}` : '—', color: 'text-emerald-600' },
  ]

  return (
    <div>
      <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text mb-2">Dashboard</h1>
      <p className="text-sm text-warmgray dark:text-dark-text/60 mb-10">
        Welcome back — here's an overview of your store.
      </p>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {cards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
            <Icon size={22} className={`${color} mb-3`} strokeWidth={1.75} />
            <p className="font-serif text-2xl text-charcoal dark:text-dark-text mb-1">{value}</p>
            <p className="text-xs font-sans text-warmgray dark:text-dark-text/60">{label}</p>
          </div>
        ))}
      </div>

      {/* Reports shortcut */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card p-8 text-center">
        <BarChart2 size={32} className="text-terracotta mx-auto mb-3" strokeWidth={1.5} />
        <p className="font-serif text-lg text-charcoal dark:text-dark-text mb-1">
          Detailed analytics available
        </p>
        <p className="text-sm text-warmgray dark:text-dark-text/60 mb-4">
          Monthly revenue, top products, and order breakdowns.
        </p>
        <Link
          to="/admin/reports"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-pill text-sm font-medium
                     bg-terracotta text-cream hover:bg-terracotta/90 transition-colors"
        >
          <BarChart2 size={14} /> View Reports
        </Link>
      </div>
    </div>
  )
}
