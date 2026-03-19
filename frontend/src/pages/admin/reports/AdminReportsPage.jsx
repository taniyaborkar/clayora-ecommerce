import { useState, useEffect } from 'react'
import { ShoppingBag, DollarSign, Users, Package, Clock } from 'lucide-react'
import { adminReportsService } from '@/services/adminReportsService'
import Spinner from '@/components/ui/Spinner'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5">
      <Icon size={22} className={`${color} mb-3`} strokeWidth={1.75} />
      <p className="font-serif text-2xl text-charcoal dark:text-dark-text mb-0.5">{value}</p>
      <p className="text-xs font-sans text-warmgray dark:text-dark-text/60">{label}</p>
      {sub && <p className="text-xs text-taupe mt-1">{sub}</p>}
    </div>
  )
}

function fmt(num) {
  return Number(num ?? 0).toLocaleString('en-IN')
}

export default function AdminReportsPage() {
  const [summary,  setSummary]  = useState(null)
  const [revenue,  setRevenue]  = useState([])
  const [topProds, setTopProds] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([
      adminReportsService.getSummary(),
      adminReportsService.getMonthlyRevenue(6),
      adminReportsService.getTopProducts(5),
    ]).then(([s, r, t]) => {
      setSummary(s)
      setRevenue(r)
      setTopProds(t)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Reports</h1>
        <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
          Store performance overview.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={ShoppingBag} label="Total Orders"   color="text-terracotta"
                  value={fmt(summary?.totalOrders)} />
        <StatCard icon={Clock}       label="Pending Orders" color="text-amber-500"
                  value={fmt(summary?.pendingOrders)} />
        <StatCard icon={DollarSign}  label="Total Revenue"  color="text-emerald-600"
                  value={`₹${fmt(summary?.totalRevenue)}`} />
        <StatCard icon={Users}       label="Registered Users" color="text-clay"
                  value={fmt(summary?.totalUsers)} />
        <StatCard icon={Package}     label="Total Products" color="text-warmgray"
                  value={fmt(summary?.totalProducts)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Monthly revenue */}
        <section className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text px-5 pt-5 pb-3">
            Monthly Revenue (last 6 months)
          </h2>
          {revenue.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-taupe italic">No revenue data yet.</p>
          ) : (
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-y border-beige dark:border-dark-border text-left">
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60">Month</th>
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Revenue
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {revenue.map((r) => (
                  <tr key={r.month}>
                    <td className="px-5 py-3 text-charcoal dark:text-dark-text">{r.month}</td>
                    <td className="px-5 py-3 font-medium text-charcoal dark:text-dark-text text-right">
                      ₹{fmt(r.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Top products */}
        <section className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text px-5 pt-5 pb-3">
            Top Products by Sales
          </h2>
          {topProds.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-taupe italic">No product sales yet.</p>
          ) : (
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-y border-beige dark:border-dark-border text-left">
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60">Product</th>
                  <th className="px-5 py-2.5 font-medium text-warmgray dark:text-dark-text/60 text-right">
                    Units Sold
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige dark:divide-dark-border">
                {topProds.map((p, i) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-taupe w-4 shrink-0">{i + 1}</span>
                        {p.thumbnailUrl && (
                          <img src={p.thumbnailUrl} alt="" className="w-7 h-7 rounded object-cover shrink-0" />
                        )}
                        <span className="text-charcoal dark:text-dark-text">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-semibold text-charcoal dark:text-dark-text text-right">
                      {fmt(p.totalSales)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  )
}
